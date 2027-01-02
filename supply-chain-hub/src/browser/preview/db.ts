/**
 * Stands in for the database in the single-file preview. Answers the small part
 * of the Prisma query language that the public pages use, from rows in memory.
 */
import { RelationType } from "../../generated/prisma/enums";

/** PostgreSQL sorts an enum in the order it was declared. */
const TYPES = Object.values(RelationType) as string[];
type Row = Record<string, any>;
type Rel = { table: string; from: string; to: string; many?: true };
const DATA: Record<string, Row[]> = JSON.parse(document.getElementById("data")!.textContent!);
for (const i of DATA.knowledgeItem!) i.createdAt = new Date(i.createdAt), i.updatedAt = new Date(i.updatedAt), i.verifiedAt &&= new Date(i.verifiedAt);

const detail = (table: string): Rel => ({ table, from: "id", to: "itemId" }), item: Rel = { table: "knowledgeItem", from: "itemId", to: "id" };
const RELS: Record<string, Record<string, Rel>> = {
  category: { subcategories: { table: "subcategory", from: "id", to: "categoryId", many: true }, items: { table: "knowledgeItem", from: "id", to: "categoryId", many: true } },
  subcategory: {},
  knowledgeItem: {
    category: { table: "category", from: "categoryId", to: "id" }, subcategory: { table: "subcategory", from: "subcategoryId", to: "id" },
    term: detail("termDetail"), equipment: detail("equipmentDetail"), kpi: detail("kpiDetail"), process: detail("processDetail"), method: detail("methodDetail"), comparison: detail("comparisonDetail"), course: detail("courseDetail"),
    citations: { table: "citation", from: "id", to: "itemId", many: true }, outgoing: { table: "relation", from: "id", to: "fromId", many: true }, incoming: { table: "relation", from: "id", to: "toId", many: true },
  },
  relation: { from: { table: "knowledgeItem", from: "fromId", to: "id" }, to: { table: "knowledgeItem", from: "toId", to: "id" } },
  citation: { item, source: { table: "source", from: "sourceId", to: "id" } },
  source: { citations: { table: "citation", from: "id", to: "sourceId", many: true } },
  comparisonDetail: { item, left: { table: "knowledgeItem", from: "leftId", to: "id" }, right: { table: "knowledgeItem", from: "rightId", to: "id" } },
  equipmentDetail: { item }, courseDetail: { item },
};

const indexes = new Map<string, Map<unknown, Row[]>>();
function by(table: string, column: string, value: unknown): Row[] {
  const key = `${table}.${column}`;
  let index = indexes.get(key);
  if (!index) {
    indexes.set(key, (index = new Map()));
    for (const r of DATA[table]!) index.set(r[column], [...(index.get(r[column]) ?? []), r]);
  }
  return index.get(value) ?? [];
}
const follow = (row: Row, r: Rel) => by(r.table, r.to, row[r.from]);

const low = (v: unknown) => (typeof v === "string" ? v.toLowerCase() : v);
function matches(table: string, row: Row, where: Row = {}): boolean {
  return Object.entries(where).every(([key, want]) => {
    if (want === undefined) return true;
    if (key === "OR") return want.some((w: Row) => matches(table, row, w));
    if (key === "AND") return [want].flat().every((w: Row) => matches(table, row, w));
    const rel = RELS[table]?.[key];
    if (rel) {
      const other = follow(row, rel)[0];
      if (want === null) return !other;
      if ("isNot" in want) return want.isNot === null ? !!other : unsupported("isNot");
      return !!other && matches(rel.table, other, want);
    }
    const have = row[key];
    if (want === null || typeof want !== "object") return have === want;
    const fold = want.mode === "insensitive" ? low : (v: unknown) => v;
    return Object.entries(want).every(([op, v]: [string, any]) => {
      switch (op) {
        case "mode": return true;
        case "equals": return fold(have) === fold(v);
        case "in": return v.includes(have);
        case "notIn": return !v.includes(have);
        case "not": return have !== v;
        case "has": return have.includes(v);
        case "startsWith": return String(fold(have)).startsWith(String(fold(v)));
        default: return unsupported(op);
      }
    });
  });
}
const unsupported = (what: string): never => { throw new Error(`The preview database does not support "${what}"`); };

function sort(table: string, rows: Row[], orderBy: Row | Row[] | undefined): Row[] {
  const keys = [orderBy ?? []].flat().map((o) => {
    const [key, how] = Object.entries(o)[0]!, rel = RELS[table]?.[key];
    if (rel && "_count" in how) return { dir: how._count, get: (r: Row) => follow(r, rel).length };
    if (rel) { const [k, dir] = Object.entries(how)[0]!; return { dir, get: (r: Row) => follow(r, rel)[0]?.[k] }; }
    return { dir: how.sort ?? how, get: (r: Row) => (table === "relation" && key === "type" ? TYPES.indexOf(r.type) : r[key]) };
  });
  return [...rows].sort((a, b) => {
    for (const { dir, get } of keys) {
      const x = get(a), y = get(b);
      if (x == null || y == null) { if (x == null && y == null) continue; return x == null ? 1 : -1; }
      const d = typeof x === "string" ? (x < y ? -1 : x > y ? 1 : 0) : x - y;
      if (d) return dir === "desc" ? -d : d;
    }
    return 0;
  });
}

interface Query { where?: Row; orderBy?: Row | Row[]; take?: number; skip?: number; select?: Row; include?: Row }
function shape(table: string, row: Row, { select, include }: Query): Row {
  const out: Row = select ? {} : { ...row };
  for (const [key, want] of Object.entries(select ?? include ?? {})) {
    if (!want) continue;
    const rel = RELS[table]?.[key], args: Query = want === true ? {} : want;
    if (key === "_count") out._count = Object.fromEntries(Object.entries(want.select).map(([k, w]: [string, any]) => { const r = RELS[table]![k]!; return [k, follow(row, r).filter((x) => matches(r.table, x, w === true ? {} : w.where)).length]; }));
    else if (!rel) out[key] = row[key];
    else if (rel.many) out[key] = query(rel.table, follow(row, rel), args);
    else { const other = follow(row, rel)[0]; out[key] = other ? shape(rel.table, other, args) : null; }
  }
  return out;
}
function query(table: string, rows: Row[], q: Query = {}): Row[] {
  const found = sort(table, rows.filter((r) => matches(table, r, q.where)), q.orderBy), from = q.skip ?? 0;
  return found.slice(from, q.take === undefined ? undefined : from + q.take).map((r) => shape(table, r, q));
}

const model = (table: string) => {
  const rows = DATA[table] ?? [];
  const first = async (q: Query) => query(table, rows, { ...q, take: 1 })[0] ?? null;
  return {
    findMany: async (q?: Query) => query(table, rows, q), findFirst: first, findUnique: first,
    count: async (q: Query = {}) => rows.filter((r) => matches(table, r, q.where)).length,
    groupBy: async ({ by: keys, where }: { by: string[]; where?: Row }) => {
      const groups = new Map<string, Row>();
      for (const r of rows.filter((x) => matches(table, x, where))) {
        const id = JSON.stringify(keys.map((k) => r[k])), g = groups.get(id) ?? { ...Object.fromEntries(keys.map((k) => [k, r[k]])), _count: 0 };
        g._count++; groups.set(id, g);
      }
      return [...groups.values()];
    },
    // Visit and search counts have nowhere to go without a server.
    updateMany: async () => ({ count: 0 }), upsert: async () => ({}),
  };
};
const models: Record<string, ReturnType<typeof model>> = {};
export const db: any = new Proxy({}, { get: (_, name: string) => (models[name] ??= model(name)) });
export { by, DATA };
