/** Everything the admin pages read. Callers check the session first. */
import type { ItemKind, PublishState, Verification } from "@/generated/prisma/enums";
import { db } from "./db";
import { choicesFrom } from "./admin-choices";
import type { Locale } from "./text";

/** Choices of the item form that come from the database or need translated labels. */
export async function itemChoices(locale: Locale, kind: string) {
  const [categories, sources] = await Promise.all([db.category.findMany({ orderBy: { position: "asc" }, include: { subcategories: { orderBy: { position: "asc" } } } }), db.source.findMany({ orderBy: { title: "asc" } })]);
  return choicesFrom(locale, kind, categories, sources);
}

const PAGE = 50;
export interface AdminFilter { q?: string; kind?: ItemKind; status?: Verification; state?: PublishState; page?: number }
export async function adminItems({ q, kind, status, state, page: asked = 1 }: AdminFilter) {
  const like = { contains: q, mode: "insensitive" as const };
  const where = { kind, verification: status, publishState: state, ...(q && { OR: [{ nameEn: like }, { nameTr: like }, { slug: like }, { abbreviation: like }] }) };
  const total = await db.knowledgeItem.count({ where }), pages = Math.max(1, Math.ceil(total / PAGE)), page = Math.min(pages, Math.max(1, Math.floor(asked) || 1));
  const rows = await db.knowledgeItem.findMany({
    where, orderBy: [{ updatedAt: "desc" }, { nameEn: "asc" }], skip: (page - 1) * PAGE, take: PAGE,
    select: { id: true, slug: true, kind: true, nameEn: true, nameTr: true, verification: true, publishState: true, updatedAt: true },
  });
  return { rows, total, page, pages };
}
export const adminItem = (slug: string) => db.knowledgeItem.findUnique({ where: { slug }, select: { kind: true, nameEn: true, verification: true, version: true, versions: { orderBy: { version: "desc" }, take: 51 } } });
export const adminCategories = () => db.category.findMany({ orderBy: { position: "asc" }, include: { _count: { select: { items: true } } } });
export const adminCategory = (id: string) => db.category.findUnique({ where: { id }, include: { subcategories: { orderBy: { position: "asc" } }, _count: { select: { items: true } } } });
export const adminSources = () => db.source.findMany({ orderBy: { title: "asc" }, include: { _count: { select: { citations: true } } } });
export const adminSource = (id: string) => db.source.findUnique({ where: { id }, include: { _count: { select: { citations: true } } } });
