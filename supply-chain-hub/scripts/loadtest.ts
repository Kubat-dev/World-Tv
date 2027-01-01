/**
 * Fills a throwaway database with 10,000 synthetic terms and times the queries
 * behind every page. Usage: DATABASE_URL=.../something_load npm run db:loadtest
 */
import "dotenv/config";
import { randomUUID } from "node:crypto";
import { fold } from "../src/lib/text";
import { db } from "../src/lib/db";
import { daily, getCategories, getIndirect, getLinks, graph, listItems, totals } from "../src/lib/items";
import { search } from "../src/lib/search";

const SIZE = 10_000;
if (!new URL(process.env.DATABASE_URL!).pathname.endsWith("_load")) throw new Error("The load test only runs on a database whose name ends in _load");

const have = await db.knowledgeItem.count({ where: { kind: "TERM" } });
if (have < SIZE) {
  const real = await db.knowledgeItem.findMany({ where: { kind: "TERM" }, include: { term: true, search: true } });
  const words = [...new Set(real.flatMap((r) => r.nameEn.split(" ")))];
  let seed = 7;
  const pick = <T>(list: T[]): T => list[(seed = (seed * 48271) % 2147483647) % list.length]!;
  const rows = Array.from({ length: SIZE - have }, (_, n) => {
    const r = pick(real), nameEn = `${pick(words)} ${pick(words)} ${pick(words)} ${n}`, id = randomUUID();
    const { term, search: doc, ...item } = r;
    return { item: { ...item, id, slug: `synthetic-${n}`, nameEn, nameTr: `${r.nameTr} ${n}`, abbreviation: null }, term: { ...term!, itemId: id }, doc: { ...doc!, itemId: id, abbr: "", names: `|${fold(nameEn)}|${fold(r.nameTr)} ${n}|` } };
  });
  for (let i = 0; i < rows.length; i += 1000) {
    const part = rows.slice(i, i + 1000);
    await db.knowledgeItem.createMany({ data: part.map((p) => p.item) });
    await db.termDetail.createMany({ data: part.map((p) => JSON.parse(JSON.stringify(p.term))) });
    await db.searchDoc.createMany({ data: part.map((p) => p.doc) });
  }
  const ids = [...real.map((r) => r.id), ...rows.map((r) => r.item.id)];
  for (let i = 0; i < rows.length; i += 1000) await db.relation.createMany({ skipDuplicates: true, data: rows.slice(i, i + 1000).flatMap((r) => Array.from({ length: 6 }, () => ({ fromId: r.item.id, toId: pick(ids), type: "RELATED_TO" as const }))) });
  await db.$executeRaw`VACUUM ANALYZE`;
}
const { id } = await db.knowledgeItem.findUniqueOrThrow({ where: { slug: "reach-truck" } });
const cases: Record<string, () => Promise<unknown>> = {
  "search: RT": () => search("RT"), "search: warehouse": () => search("warehouse"), "search: dar koridor istifleme aracı": () => search("dar koridor istifleme aracı"), "search: typo": () => search("reech truk"),
  "search: nothing found": () => search("zqxwvk"), "list, first page": () => listItems({ kind: "TERM" }), "list, page 400": () => listItems({ kind: "TERM", page: 400 }), "list, filtered": () => listItems({ kind: "TERM", category: "mhe", industry: "retail" }),
  "list, by letter": () => listItems({ kind: "TERM", letter: "W" }), "detail links": () => getLinks(id), "indirect links": () => getIndirect(id, "PROCESS"), "graph, depth 2": () => graph("reach-truck", 2), totals, categories: () => getCategories(), daily: () => daily("2027-01-01", ["retail"]),
};
console.log(`${await db.knowledgeItem.count()} entries, ${await db.relation.count()} links`);
let slow = 0;
for (const [name, run] of Object.entries(cases)) {
  const times: number[] = [];
  for (let i = 0; i < 20; i++) { const t = performance.now(); await run(); times.push(performance.now() - t); }
  times.sort((a, b) => a - b);
  if (times[18]! > 300) slow++;
  console.log(`${name.padEnd(40)} median ${times[10]!.toFixed(0).padStart(4)} ms   p95 ${times[18]!.toFixed(0).padStart(4)} ms`);
}
await db.$disconnect();
if (slow) { console.error(`${slow} queries over 300 ms at p95`); process.exit(1); }
