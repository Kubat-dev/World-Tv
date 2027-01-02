/**
 * Writes preview/index.html: the public site in one file that opens with a
 * double click, without a server. Needs a loaded database, like the site itself.
 */
import "dotenv/config";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import tailwind from "@tailwindcss/postcss";
import { build, type Plugin } from "esbuild";
import postcss from "postcss";
import { db } from "../src/lib/db";

const at = (p: string) => resolve(import.meta.dirname, "..", p);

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

/** Swaps server-only modules for browser ones and marks interactive components. */
const swap: Plugin = {
  name: "preview",
  setup(b) {
    const replace: [RegExp, string][] = [[/(^|\/)lib\/db$|^\.\/db$/, "db.ts"], [/(^|\/)lib\/items$/, "items.ts"], [/(^|\/)lib\/search$/, "search.ts"], [/^next\/(link|navigation)$/, "next.tsx"]];
    b.onResolve({ filter: /generated\/prisma\/client$/ }, () => ({ path: "prisma", namespace: "empty" }));
    b.onLoad({ filter: /.*/, namespace: "empty" }, () => ({ contents: "export const Prisma = {};" }));
    b.onResolve({ filter: /lib\/|^\.\/db$|^next\// }, ({ path, importer }) => {
      if (importer.includes("node_modules")) return;
      // The stand-ins themselves build on the real module of the same name.
      if (importer.startsWith(at("src/preview")) && !path.startsWith("./") && path.startsWith("..")) return;
      const to = replace.find(([name]) => name.test(path))?.[1];
      return to ? { path: at(`src/preview/${to}`) } : undefined;
    });
    // Typed values stay with the tab here, not in an address that can be sent to someone.
    b.onLoad({ filter: /src\/lib\/i18n\.ts$/ }, ({ path }) => ({
      contents: readFileSync(path, "utf8").replace("Inputs are kept in the page address.", "Inputs stay when you reload.").replace("Girdiler sayfa adresinde saklanır.", "Sayfa yenilenince girdiler kalır."), loader: "ts",
    }));
    b.onLoad({ filter: /src\/.*\.tsx$/ }, ({ path }) => {
      const code = readFileSync(path, "utf8"), isLink = path.endsWith("preview/next.tsx");
      if (!isLink && !code.startsWith('"use client"')) return;
      const names = isLink ? ["Link"] : [...code.matchAll(/^export (?:default )?function ([A-Z]\w*)/gm)].map((m) => m[1]);
      return { contents: `${code}\n${names.map((n) => `(${n} as any).client = true;`).join("\n")}`, loader: "tsx" };
    });
  },
};
const js = (await build({
  entryPoints: [at("src/preview/main.tsx")], bundle: true, minify: true, write: false, format: "iife", target: "es2022", jsx: "automatic", tsconfig: at("tsconfig.json"), plugins: [swap], logLevel: "warning",
  inject: [at("src/preview/location.ts")],
  define: { "process.env.NODE_ENV": '"production"', "location.search": "previewRoute.search", "location.pathname": "previewRoute.pathname", "history.replaceState": "previewRoute.replace" },
})).outputFiles[0]!.text.replaceAll("</script", "<\\/script");

const css = (await postcss([tailwind({ optimize: { minify: true } })]).process(readFileSync(at("src/app/globals.css")), { from: at("src/app/globals.css") })).css;
const RANGES = { latin: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD", "latin-ext": "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113" };
const fonts = Object.entries(RANGES).map(([set, range]) => `@font-face{font-family:"IBM Plex Sans Variable";font-display:swap;font-weight:100 700;src:url(data:font/woff2;base64,${readFileSync(at(`node_modules/@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-${set}-wght-normal.woff2`)).toString("base64")}) format("woff2");unicode-range:${range}}`).join("");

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
