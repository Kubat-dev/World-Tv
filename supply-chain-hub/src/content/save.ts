/** The only way content enters the database: used by both the seed and the admin panel. */
import type { Tx } from "../lib/db";
import { fold } from "../lib/text";
import { type Item, item as itemSchema, RELATIONS, type RelationKey, verificationOf } from "./schema";

export class ContentError extends Error {}

/** Everything the reader can search for, accent-folded. */
function searchDoc(i: Item, category: string) {
  const flat = (v: unknown): string =>
    typeof v === "string" ? v : Array.isArray(v) ? v.map(flat).join(" ") : v && typeof v === "object" ? Object.values(v).map(flat).join(" ") : "";
  const body = i.kind === "TERM" ? [i.detail.operation, i.detail.purpose] : i.kind === "PROCESS" ? i.detail.steps.map((s) => s.name) : [];
  return {
    abbr: fold(i.abbr ?? ""),
    names: `|${fold(i.name.en)}|${fold(i.name.tr)}|`,
    keywords: `|${i.syn.map(fold).join("|")}|${fold(category)}|`,
    body: fold(flat([i.def, body, i.syn, category, i.name])),
  };
}

const sorted = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(sorted)
  : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, sorted(x)]))
  : v;
/** Key order differs between YAML and jsonb, so compare a canonical form. */
export const same = (a: unknown, b: unknown) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));

/**
 * Creates or updates one item with its detail row, search row and a version
 * snapshot. Links are separate (see saveLinks) because they may point at items
 * that are saved later. Returns false when nothing changed.
 */
export async function saveItem(tx: Tx, input: Item, options: { note?: string; admin?: boolean } = {}): Promise<boolean> {
  const i = itemSchema.parse(input);
  const existing = await tx.knowledgeItem.findUnique({
    where: { slug: i.slug },
    include: { versions: { orderBy: { version: "desc" }, take: 1 } },
  });
  if (existing && existing.kind !== i.kind) throw new ContentError(`${i.slug} is already a ${existing.kind}`);
  if (existing && same(existing.versions[0]?.snapshot, i)) return false;

  const category = await tx.category.findUnique({ where: { id: i.category }, include: { subcategories: true } });
  if (!category) throw new ContentError(`Unknown category ${i.category}`);
  const sub = category.subcategories.find((s) => s.id === i.sub);
  if (i.sub && !sub) throw new ContentError(`${i.sub} is not in category ${i.category}`);

  const verification = verificationOf(i);
  const row = {
    kind: i.kind, slug: i.slug, nameEn: i.name.en, nameTr: i.name.tr, abbreviation: i.abbr ?? null,
    categoryId: i.category, subcategoryId: i.sub ?? null, definitionEn: i.def.en, definitionTr: i.def.tr,
    synonyms: i.syn, industries: i.ind, publishState: i.published ? "PUBLISHED" as const : "DRAFT" as const,
    verification, verificationNote: i.verified?.note ?? null,
    verifiedAt: verification === "VERIFIED" ? new Date(i.verified!.date) : null,
    editedInAdmin: options.admin ?? existing?.editedInAdmin ?? false,
    version: (existing?.version ?? 0) + 1, updatedAt: new Date(),
  };
  const { id } = await tx.knowledgeItem.upsert({ where: { slug: i.slug }, create: row, update: row });
  const where = { itemId: id };

  switch (i.kind) {
    case "TERM": {
      // Absent parts are written as null so that clearing a field really clears it.
      const d = i.detail;
      const { Prisma } = await import("../generated/prisma/client");
      const or = <T>(v: T | undefined) => v ?? Prisma.DbNull;
      const data = { operation: or(d.operation), principle: or(d.principle), purpose: or(d.purpose), example: or(d.example), pros: or(d.pros), cons: or(d.cons), sentence: or(d.sentence) };
      await tx.termDetail.upsert({ where, create: { ...where, ...data }, update: data });
      if (i.equipment) await tx.equipmentDetail.upsert({ where, create: { ...where, ...i.equipment }, update: i.equipment });
      else await tx.equipmentDetail.deleteMany({ where });
      break;
    }
    case "KPI": await tx.kpiDetail.upsert({ where, create: { ...where, ...i.detail }, update: i.detail }); break;
    case "PROCESS": await tx.processDetail.upsert({ where, create: { ...where, ...i.detail }, update: i.detail }); break;
    case "METHOD": await tx.methodDetail.upsert({ where, create: { ...where, ...i.detail }, update: i.detail }); break;
    case "COURSE": await tx.courseDetail.upsert({ where, create: { ...where, ...i.detail }, update: i.detail }); break;
    case "COMPARISON": {
      const { left, right, ...rest } = i.detail;
      const ids = await resolve(tx, [left, right]);
      const data = { ...rest, leftId: ids.get(left)!, rightId: ids.get(right)! };
      await tx.comparisonDetail.upsert({ where, create: { ...where, ...data }, update: data });
    }
  }

  const doc = searchDoc(i, `${category.nameEn} ${category.nameTr} ${sub?.nameEn ?? ""} ${sub?.nameTr ?? ""}`);
  await tx.searchDoc.upsert({ where, create: { ...where, ...doc }, update: doc });
  await tx.itemVersion.create({ data: { ...where, version: row.version, snapshot: i as object, note: options.note ?? null } });
  return true;
}

async function resolve(tx: Tx, slugs: string[]): Promise<Map<string, string>> {
  const rows = await tx.knowledgeItem.findMany({ where: { slug: { in: slugs } }, select: { id: true, slug: true } });
  const ids = new Map(rows.map((r) => [r.slug, r.id]));
  const missing = slugs.filter((s) => !ids.has(s));
  if (missing.length) throw new ContentError(`Unknown item: ${missing.join(", ")}`);
  return ids;
}

/** Replaces the item's outgoing graph edges and its citations. */
export async function saveLinks(tx: Tx, i: Item): Promise<void> {
  const ids = await resolve(tx, [...new Set([i.slug, ...(Object.values(i.rel).flat() as string[])])]);
  const fromId = ids.get(i.slug)!;
  await tx.relation.deleteMany({ where: { fromId } });
  await tx.relation.createMany({
    data: (Object.entries(i.rel) as [RelationKey, string[]][]).flatMap(([key, targets]) =>
      [...new Set(targets)].map((t) => ({ fromId, toId: ids.get(t)!, type: RELATIONS[key] }))),
  });
  await tx.citation.deleteMany({ where: { itemId: fromId } });
  await tx.citation.createMany({ data: [...new Set(i.src)].map((sourceId) => ({ itemId: fromId, sourceId })) });
}
