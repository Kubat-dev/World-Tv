/**
 * Writes preview/index.html: the public site in one file that opens with a
 * double click, without a server. Needs a loaded database, like the site itself.
 */
import "dotenv/config";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { db } from "../src/lib/db";
import { at, bundle, fontFaces, styles } from "./browser-bundle";

const PUBLISHED = { publishState: "PUBLISHED" } as const, item = PUBLISHED, where = { item };
const order = { slug: "asc" } as const, itemId = { itemId: "asc" } as const;
const tables = {
  category: await db.category.findMany({ orderBy: { position: "asc" } }), subcategory: await db.subcategory.findMany({ orderBy: { id: "asc" } }),
  // Counts and who edited what stay out: they are not part of the content.
  knowledgeItem: (await db.knowledgeItem.findMany({ where: PUBLISHED, orderBy: order })).map(({ editedInAdmin: _e, ...i }) => ({ ...i, views: 0 })),
  termDetail: await db.termDetail.findMany({ where, orderBy: itemId }), equipmentDetail: await db.equipmentDetail.findMany({ where, orderBy: itemId }), kpiDetail: await db.kpiDetail.findMany({ where, orderBy: itemId }),
  processDetail: await db.processDetail.findMany({ where, orderBy: itemId }), methodDetail: await db.methodDetail.findMany({ where, orderBy: itemId }), courseDetail: await db.courseDetail.findMany({ where, orderBy: itemId }),
  comparisonDetail: await db.comparisonDetail.findMany({ where: { item, left: PUBLISHED, right: PUBLISHED }, orderBy: itemId }),
  // In the order they were written, which is the order the site lists them in.
  relation: (await db.relation.findMany({ where: { from: PUBLISHED, to: PUBLISHED } })).map(({ id: _, ...r }) => r),
  source: await db.source.findMany({ orderBy: { id: "asc" } }), citation: await db.citation.findMany({ where }), organization: await db.organization.findMany({ orderBy: { position: "asc" } }),
  abbreviationSense: await db.abbreviationSense.findMany({ orderBy: [{ abbr: "asc" }, { expansionEn: "asc" }] }), searchDoc: await db.searchDoc.findMany({ where, orderBy: itemId }),
};
if (!tables.knowledgeItem.length) throw new Error("The database is empty. Run: npm run db:seed");
// Random ids become short numbers.
const ids = new Map(tables.knowledgeItem.map((i, n) => [i.id, `i${n}`]));
const data = JSON.stringify(tables, (key, v) => (["id", "itemId", "fromId", "toId", "leftId", "rightId"].includes(key) && ids.get(v)) || v).replaceAll("<", "\\u003c");

const js = (await bundle("preview", ["db", "items", "search"])).replaceAll("</script", "<\\/script");
const css = await styles(), fonts = fontFaces((file) => `data:font/woff2;base64,${readFileSync(file).toString("base64")}`);

const html = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Supply Chain Knowledge Hub</title>
<meta name="claude:search" content="A bilingual Turkish and English reference site for supply chain, logistics, warehousing and retail operations. People search terms, open detail pages, calculate KPIs, follow process flows, compare equipment, explore a knowledge graph and take short courses. Navy side menu, white cards, teal accents; also known as a glossary, knowledge base or logistics encyclopedia.">
<script>{const r=document.documentElement;if(!r.dataset.theme){let t;try{t=localStorage.getItem("theme")}catch{}r.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}}</script>
<style>${fonts}${css}</style></head><body><div id="app"><p style="padding:2rem">Yükleniyor… / Loading…</p></div>
<script type="application/json" id="data">${data}</script>
<script>${js}</script></body></html>
`;
mkdirSync(at("preview"), { recursive: true });
writeFileSync(at("preview/index.html"), html);
console.log(`preview/index.html: ${tables.knowledgeItem.length} entries, ${(Buffer.byteLength(html) / 1e6).toFixed(1)} MB`);
await db.$disconnect();
