"use server";
/** Everything the admin panel changes. Each action checks the session itself. */
import { redirect } from "next/navigation";
import { z } from "zod";
import { deleteItem, ContentError, markRemoved, reindexCategory, same, saveItem, saveLinks } from "@/content/save";
import { category as categorySchema, type Item, item as itemSchema, source as sourceSchema } from "@/content/schema";
import { isAdmin, signIn, signOut } from "./auth";
import { db } from "./db";
import type { Locale } from "./text";

export type Outcome = { ok: true; version?: number; unchanged?: boolean } | { ok: false; message?: string; issues?: { path: string; message: string }[] };
const LONG = { timeout: 60_000 };

async function guarded(work: () => Promise<Outcome>): Promise<Outcome> {
  if (!(await isAdmin())) return { ok: false, message: "session" };
  try {
    return await work();
  } catch (error) {
    if (error instanceof z.ZodError) return { ok: false, issues: error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) };
    if (error instanceof ContentError) return { ok: false, message: error.message };
    console.error(error);
    return { ok: false, message: "unexpected" };
  }
}

export async function login(_: unknown, form: FormData): Promise<string> {
  const outcome = await signIn(String(form.get("password") ?? ""));
  if (outcome === "ok") redirect(`/${form.get("locale") === "en" ? "en" : "tr"}/admin`);
  return outcome;
}
export async function logout(locale: Locale) { await signOut(); redirect(`/${locale === "en" ? "en" : "tr"}`); }

/** `base` is the version the form was opened with, or null for a new item. */
export async function saveItemAction(input: unknown, base: number | null, note: string): Promise<Outcome> {
  return guarded(async () => {
    const i: Item = itemSchema.parse(input);
    return db.$transaction(async (tx): Promise<Outcome> => {
      const row = await tx.knowledgeItem.findUnique({ where: { slug: i.slug }, include: { versions: { orderBy: { version: "desc" }, take: 1 } } });
      if (base === null && row) return { ok: false, issues: [{ path: "slug", message: "taken" }] };
      if (base !== null && !row) return { ok: false, message: "gone" };
      if (row && row.version !== base) return { ok: false, message: "conflict" };
      const before = row && itemSchema.parse(row.versions[0]!.snapshot);
      const words = (x: Item) => [x.name, x.def, x.detail, x.equipment ?? null];
      // A check covers the text as it was; changed text needs a new check or none.
      if (before?.verified && i.verified && same(before.verified, i.verified) && !same(words(before), words(i))) return { ok: false, issues: [{ path: "verified", message: "stale" }] };
      const changed = await saveItem(tx, i, { admin: true, note: note.trim().slice(0, 200) || undefined });
      await saveLinks(tx, i);
      await tx.removed.deleteMany({ where: { key: `item:${i.slug}` } });
      return { ok: true, version: (row?.version ?? 0) + (changed ? 1 : 0), unchanged: !changed };
    }, LONG);
  });
}
export async function deleteItemAction(slug: string): Promise<Outcome> {
  return guarded(async () => { await db.$transaction((tx) => deleteItem(tx, slug), LONG); return { ok: true }; });
}

export async function saveCategoryAction(input: unknown, isNew: boolean): Promise<Outcome> {
  return guarded(async () => {
    const c = categorySchema.parse(input);
    return db.$transaction(async (tx): Promise<Outcome> => {
      const row = await tx.category.findUnique({ where: { id: c.id }, include: { subcategories: { include: { _count: { select: { items: true } } } } } });
      if (isNew && row) return { ok: false, issues: [{ path: "id", message: "taken" }] };
      if (!isNew && !row) return { ok: false, message: "gone" };
      const ids = c.subs.map((s) => s.id);
      if (new Set(ids).size !== ids.length || (await tx.subcategory.count({ where: { id: { in: ids }, categoryId: { not: c.id } } }))) return { ok: false, issues: [{ path: "subs", message: "taken" }] };
      const dropped = row?.subcategories.filter((s) => !ids.includes(s.id)) ?? [];
      if (dropped.some((s) => s._count.items)) return { ok: false, issues: [{ path: "subs", message: "inUse" }] };
      const data = { nameEn: c.name.en, nameTr: c.name.tr, descriptionEn: c.description.en, descriptionTr: c.description.tr, icon: c.icon };
      const position = row?.position ?? ((await tx.category.aggregate({ _max: { position: true } }))._max.position ?? -1) + 1;
      await tx.category.upsert({ where: { id: c.id }, create: { id: c.id, position, ...data }, update: data });
      await tx.subcategory.deleteMany({ where: { id: { in: dropped.map((s) => s.id) } } });
      for (const [p, s] of c.subs.entries()) {
        const sub = { categoryId: c.id, nameEn: s.name.en, nameTr: s.name.tr, position: p };
        await tx.subcategory.upsert({ where: { id: s.id }, create: { id: s.id, ...sub }, update: sub });
      }
      await tx.removed.deleteMany({ where: { key: `category:${c.id}` } });
      const names = (x: { nameEn: string; nameTr: string }[]) => x.map((s) => s.nameEn + s.nameTr).sort();
      if (row && !same([row.nameEn, row.nameTr, names(row.subcategories)], [data.nameEn, data.nameTr, names(c.subs.map((s) => ({ nameEn: s.name.en, nameTr: s.name.tr })))])) await reindexCategory(tx, c.id);
      return { ok: true };
    }, LONG);
  });
}
export async function deleteCategoryAction(id: string): Promise<Outcome> {
  return guarded(() => db.$transaction(async (tx): Promise<Outcome> => {
    if (await tx.knowledgeItem.count({ where: { categoryId: id } })) return { ok: false, message: "inUse" };
    await tx.category.delete({ where: { id } });
    await markRemoved(tx, `category:${id}`);
    return { ok: true };
  }));
}

export async function saveSourceAction(input: unknown, isNew: boolean): Promise<Outcome> {
  return guarded(async () => {
    const { id, supports, ...s } = sourceSchema.parse(input);
    const exists = await db.source.count({ where: { id } });
    if (isNew && exists) return { ok: false, issues: [{ path: "id", message: "taken" }] };
    if (!isNew && !exists) return { ok: false, message: "gone" };
    const data = { ...s, published: s.published ?? null, supportsEn: supports.en, supportsTr: supports.tr };
    await db.$transaction([db.source.upsert({ where: { id }, create: { id, ...data }, update: data }), db.removed.deleteMany({ where: { key: `source:${id}` } })]);
    return { ok: true };
  });
}
export async function deleteSourceAction(id: string): Promise<Outcome> {
  return guarded(() => db.$transaction(async (tx): Promise<Outcome> => {
    if (await tx.citation.count({ where: { sourceId: id } })) return { ok: false, message: "inUse" };
    await tx.source.delete({ where: { id } });
    await markRemoved(tx, `source:${id}`);
    return { ok: true };
  }));
}
