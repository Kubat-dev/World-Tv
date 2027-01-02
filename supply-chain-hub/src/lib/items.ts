/** All reads used by the public pages. Only published entries leave this file. */
import { cache } from "react";
import { Prisma } from "../generated/prisma/client";
import type { ItemKind, RelationType, Verification } from "../generated/prisma/enums";
import { db } from "./db";

const PUBLISHED = { publishState: "PUBLISHED" } as const;
export const CARD = {
  slug: true, kind: true, nameEn: true, nameTr: true, abbreviation: true, definitionEn: true, definitionTr: true, categoryId: true, verification: true,
} satisfies Prisma.KnowledgeItemSelect;
export type Card = Prisma.KnowledgeItemGetPayload<{ select: typeof CARD }>;

export const getCategories = cache(async () => {
  const [categories, counts] = await Promise.all([
    db.category.findMany({ orderBy: { position: "asc" }, include: { subcategories: { orderBy: { position: "asc" } } } }),
    db.knowledgeItem.groupBy({ by: ["categoryId", "subcategoryId", "kind"], where: PUBLISHED, _count: true }),
  ]);
  const sum = (test: (c: (typeof counts)[number]) => boolean) => counts.filter(test).reduce((n, c) => n + c._count, 0);
  return categories.map((c) => ({
    ...c,
    count: sum((x) => x.categoryId === c.id),
    terms: sum((x) => x.categoryId === c.id && x.kind === "TERM"),
    subcategories: c.subcategories.map((s) => ({ ...s, count: sum((x) => x.subcategoryId === s.id) })),
  }));
});

export async function totals() {
  const [kinds, statuses, equipment] = await Promise.all([
    db.knowledgeItem.groupBy({ by: ["kind"], where: PUBLISHED, _count: true }),
    db.knowledgeItem.groupBy({ by: ["verification"], where: PUBLISHED, _count: true }),
    db.equipmentDetail.count({ where: { item: PUBLISHED } }),
  ]);
  return {
    kind: (k: ItemKind) => kinds.find((x) => x.kind === k)?._count ?? 0,
    status: (v: Verification) => statuses.find((x) => x.verification === v)?._count ?? 0,
    all: kinds.reduce((n, x) => n + x._count, 0), equipment,
  };
}

export interface ListOptions {
  kind?: ItemKind; category?: string; sub?: string; industry?: string; status?: string; group?: string; letter?: string;
  sort?: "name" | "new" | "views"; page?: number; size?: number;
}
export async function listItems(o: ListOptions) {
  const size = o.size ?? 30, page = Math.max(1, o.page ?? 1);
  const where: Prisma.KnowledgeItemWhereInput = {
    ...PUBLISHED,
    ...(o.kind && { kind: o.kind }), ...(o.category && { categoryId: o.category }), ...(o.sub && { subcategoryId: o.sub }),
    ...(o.industry && { industries: { has: o.industry } }),
    ...(["DRAFT", "SOURCE_PENDING", "VERIFIED"].includes(o.status ?? "") && { verification: o.status as Verification }),
    ...(o.group && { kpi: { group: o.group } }),
    ...(/^[a-z]$/i.test(o.letter ?? "") && { nameEn: { startsWith: o.letter!, mode: "insensitive" as const } }),
  };
  const orderBy: Prisma.KnowledgeItemOrderByWithRelationInput[] =
    o.sort === "new" ? [{ createdAt: "desc" }, { slug: "asc" }] : o.sort === "views" ? [{ views: "desc" }, { incoming: { _count: "desc" } }, { nameEn: "asc" }] : [{ nameEn: "asc" }];
  const [items, total] = await Promise.all([
    db.knowledgeItem.findMany({ where, orderBy, take: size, skip: (page - 1) * size, select: CARD }),
    db.knowledgeItem.count({ where }),
  ]);
  return { items, total, page, pages: Math.max(1, Math.ceil(total / size)) };
}

export const getItem = cache(async (kind: ItemKind, slug: string) =>
  db.knowledgeItem.findFirst({
    where: { slug, kind, ...PUBLISHED },
    include: {
      category: true, subcategory: true, citations: { include: { source: true } },
      term: true, equipment: true, kpi: true, process: true, method: true, course: true,
      comparison: { include: { left: { include: { term: true } }, right: { include: { term: true } } } },
    },
  }));
export type FullItem = NonNullable<Awaited<ReturnType<typeof getItem>>>;

export const getCards = async (slugs: string[]): Promise<Map<string, Card>> =>
  new Map((await db.knowledgeItem.findMany({ where: { slug: { in: slugs }, ...PUBLISHED }, select: CARD })).map((c) => [c.slug, c]));

export interface Link extends Card { type: RelationType; direction: "out" | "in"; group: string | null; expression: string | null; unit: string | null }
const LINK = { ...CARD, equipment: { select: { group: true } }, kpi: { select: { expression: true, unit: true } } } satisfies Prisma.KnowledgeItemSelect;
const toLink = ({ equipment, kpi, ...c }: Prisma.KnowledgeItemGetPayload<{ select: typeof LINK }>, type: RelationType, direction: "out" | "in"): Link =>
  ({ ...c, type, direction, group: equipment?.group ?? null, expression: kpi?.expression ?? null, unit: kpi?.unit ?? null });

/** Every published neighbour of an item, once, outgoing links first. */
export async function getLinks(id: string): Promise<Link[]> {
  const [out, incoming] = await Promise.all([
    db.relation.findMany({ where: { fromId: id, to: PUBLISHED }, select: { type: true, to: { select: LINK } } }),
    db.relation.findMany({ where: { toId: id, from: PUBLISHED }, select: { type: true, from: { select: LINK } }, orderBy: [{ from: { nameEn: "asc" } }, { type: "desc" }], take: 60 }),
  ]);
  const all = [...out.map((r) => toLink(r.to, r.type, "out")), ...incoming.map((r) => toLink(r.from, r.type, "in"))];
  const seen = new Set<string>();
  return all.filter((l) => !seen.has(l.slug) && seen.add(l.slug));
}

/** Processes, KPIs or equipment two links away, strongest connection first. Used when there is no direct link. */
export async function getIndirect(id: string, what: "PROCESS" | "KPI" | "EQUIPMENT", limit = 3): Promise<Link[]> {
  const rows = await db.$queryRaw<{ slug: string }[]>`
    WITH near AS (SELECT "toId" AS id FROM "Relation" WHERE "fromId" = ${id} UNION SELECT "fromId" FROM "Relation" WHERE "toId" = ${id}),
    far AS (
      SELECT r."toId" AS id, n.id AS via FROM near n JOIN "Relation" r ON r."fromId" = n.id
      UNION SELECT r."fromId", n.id FROM near n JOIN "Relation" r ON r."toId" = n.id)
    SELECT i.slug FROM far f JOIN "KnowledgeItem" i ON i.id = f.id
      JOIN near n ON n.id = f.via JOIN "KnowledgeItem" v ON v.id = f.via
    WHERE i.id <> ${id} AND i."publishState" = 'PUBLISHED' AND v.kind NOT IN ('COURSE')
      AND ${what === "EQUIPMENT" ? Prisma.sql`EXISTS (SELECT 1 FROM "EquipmentDetail" e WHERE e."itemId" = i.id)` : Prisma.sql`i.kind = ${what}::"ItemKind"`}
    GROUP BY i.slug ORDER BY count(*) DESC, i.slug LIMIT ${limit}`;
  const cards = await db.knowledgeItem.findMany({ where: { slug: { in: rows.map((r) => r.slug) } }, select: LINK });
  return rows.flatMap((r) => cards.filter((c) => c.slug === r.slug).map((c) => toLink(c, "RELATED_TO", "out")));
}

/* ---- Lists with more than a card per entry ---- */
/** Neighbours of an entry known only by its address. */
export async function getRelated(slug: string): Promise<Link[]> {
  const row = await db.knowledgeItem.findUnique({ where: { slug }, select: { id: true } });
  return row ? getLinks(row.id) : [];
}
/** KPIs that measure the given terms; used next to process steps. */
export const getMeasures = (slugs: string[]) => db.relation.findMany({
  where: { type: "MEASURED_BY", from: { slug: { in: slugs } }, to: { kind: "KPI", ...PUBLISHED } },
  select: { from: { select: { slug: true } }, to: { select: { slug: true, kind: true, nameEn: true } } },
});
export const getEquipment = () => db.equipmentDetail.findMany({ where: { item: PUBLISHED }, include: { item: { select: { ...CARD, term: { select: { purpose: true, pros: true, cons: true } } } } }, orderBy: { item: { nameEn: "asc" } } });
export const getCourses = () => db.courseDetail.findMany({ where: { item: PUBLISHED }, include: { item: { select: CARD } }, orderBy: { item: { nameEn: "asc" } } });
export const getOrganizations = () => db.organization.findMany({ orderBy: { position: "asc" } });
export const getSources = () => db.source.findMany({ orderBy: { publisher: "asc" }, include: { _count: { select: { citations: { where: { item: PUBLISHED } } } } } });
/** One side of a free comparison. */
export const getSide = (slug: string) => db.knowledgeItem.findFirst({ where: { slug, ...PUBLISHED }, include: { category: true, term: true, kpi: true } });
/** The written comparison of two entries, in either order. */
export const getComparisonOf = (a: string, b: string) => db.comparisonDetail.findFirst({
  where: { OR: [{ leftId: a, rightId: b }, { leftId: b, rightId: a }], item: PUBLISHED }, include: { item: { select: { slug: true, kind: true, nameEn: true } } },
});

/* ---- Daily knowledge ---- */
/** Calendar day in Istanbul as YYYY-MM-DD. */
export const dayKey = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(d);
const dayNumber = (key: string) => Math.floor(Date.parse(`${key}T00:00:00Z`) / 86_400_000);
/** A step that shares no factor with n visits every entry once before repeating. */
export function dayIndex(day: number, n: number): number {
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  let step = Math.max(1, Math.floor(n * 0.618));
  while (gcd(step, n) !== 1) step++;
  return (((day * step) % n) + n) % n;
}
async function ofDay(key: string, where: Prisma.KnowledgeItemWhereInput) {
  const n = await db.knowledgeItem.count({ where: { ...PUBLISHED, ...where } });
  if (!n) return null;
  return db.knowledgeItem.findFirst({ where: { ...PUBLISHED, ...where }, orderBy: { slug: "asc" }, skip: dayIndex(dayNumber(key), n), select: { ...CARD, term: { select: { example: true } } } });
}
export async function daily(key: string, industries: readonly string[]) {
  const sector = industries[dayIndex(dayNumber(key), industries.length)]!;
  const [term, kpi, concept, method, equipment, sectorItem] = await Promise.all([
    ofDay(key, { kind: "TERM", equipment: null, categoryId: { notIn: ["warehouse", "opex"] } }),
    ofDay(key, { kind: "KPI" }),
    ofDay(key, { kind: "TERM", equipment: null, categoryId: { in: ["warehouse", "opex"] } }),
    ofDay(key, { kind: "METHOD" }),
    ofDay(key, { equipment: { isNot: null } }),
    ofDay(key, { kind: "TERM", industries: { has: sector } }),
  ]);
  return { term, kpi, concept, method, equipment, sector, sectorItem };
}

export const popularSearches = () =>
  db.searchCount.findMany({ orderBy: [{ count: "desc" }, { lastSeen: "desc" }], take: 8, select: { label: true } }).then((r) => r.map((x) => x.label));

/* ---- Graph ---- */
export interface GraphData { nodes: (Card & { degree: number; equipment: boolean })[]; edges: { from: string; to: string; type: RelationType }[]; truncated: boolean }
export async function graph(focus: string, depth: number, max = 90): Promise<GraphData | null> {
  const start = await db.knowledgeItem.findFirst({ where: { slug: focus, ...PUBLISHED }, select: { id: true } });
  if (!start) return null;
  // Courses and comparisons touch many terms and would pull unrelated ones together, so they are end points only.
  const rows = await db.$queryRaw<{ id: string }[]>`
    WITH RECURSIVE walk AS (
      SELECT ${start.id}::text AS id, 0 AS d
      UNION SELECT e.b, w.d + 1 FROM walk w JOIN "KnowledgeItem" v ON v.id = w.id
        CROSS JOIN LATERAL (SELECT "toId" AS b FROM "Relation" WHERE "fromId" = w.id UNION ALL SELECT "fromId" FROM "Relation" WHERE "toId" = w.id) e
      WHERE w.d < ${depth} AND (w.d = 0 OR v.kind NOT IN ('COURSE', 'COMPARISON')))
    SELECT w.id FROM walk w JOIN "KnowledgeItem" i ON i.id = w.id WHERE i."publishState" = 'PUBLISHED'
    GROUP BY w.id ORDER BY min(w.d), count(*) DESC, w.id LIMIT ${max + 1}`;
  const ids = rows.slice(0, max).map((r) => r.id);
  const [nodes, edges] = await Promise.all([
    db.knowledgeItem.findMany({ where: { id: { in: ids } }, select: { ...CARD, id: true, equipment: { select: { group: true } } } }),
    db.relation.findMany({ where: { fromId: { in: ids }, toId: { in: ids } }, select: { type: true, from: { select: { slug: true } }, to: { select: { slug: true } } } }),
  ]);
  const links = edges.map((e) => ({ from: e.from.slug, to: e.to.slug, type: e.type }));
  const degree = new Map<string, number>();
  for (const e of links) for (const s of [e.from, e.to]) degree.set(s, (degree.get(s) ?? 0) + 1);
  return { nodes: nodes.map(({ id: _, equipment, ...n }) => ({ ...n, equipment: !!equipment, degree: degree.get(n.slug) ?? 0 })), edges: links, truncated: rows.length > max };
}
