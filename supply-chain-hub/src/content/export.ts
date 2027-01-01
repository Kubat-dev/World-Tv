/** Writes the database back to content files, so admin edits can be reviewed and committed. */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { stringify } from "yaml";
import { db } from "../lib/db";
import { type Item, item as itemSchema, type Kind } from "./schema";

const FOLDERS: Record<Kind, string> = { TERM: "terms", KPI: "kpis", PROCESS: "processes", METHOD: "methods", COMPARISON: "comparisons", COURSE: "courses" };

/** `{en, tr}` becomes `English || Türkçe`; defaults and empty values are left out. */
function plain(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(plain);
  if (!v || typeof v !== "object") return v;
  const o = v as Record<string, unknown>, keys = Object.keys(o);
  if (keys.length === 2 && typeof o.en === "string" && typeof o.tr === "string") return o.en.includes("||") || o.tr.includes("||") ? o : `${o.en} || ${o.tr}`;
  return Object.fromEntries(Object.entries(o).filter(([, x]) => x !== undefined && x !== null && !(typeof x === "object" && !Object.keys(x).length)).map(([k, x]) => [k, plain(x)]));
}

export async function exportContent(root: string): Promise<number> {
  const write = (path: string, data: unknown) => writeFileSync(join(root, path), stringify(plain(data), { lineWidth: 0, aliasDuplicateObjects: false }));
  for (const folder of Object.values(FOLDERS)) mkdirSync(join(root, folder), { recursive: true });
  const [categories, sources, organizations, senses, rows] = await Promise.all([
    db.category.findMany({ orderBy: { position: "asc" }, include: { subcategories: { orderBy: { position: "asc" } } } }), db.source.findMany({ orderBy: { id: "asc" } }),
    db.organization.findMany({ orderBy: { position: "asc" } }), db.abbreviationSense.findMany({ orderBy: [{ abbr: "asc" }, { expansionEn: "asc" }] }),
    db.$queryRaw<{ snapshot: unknown }[]>`SELECT v.snapshot FROM "KnowledgeItem" i JOIN "ItemVersion" v ON v."itemId" = i.id AND v.version = i.version ORDER BY i.slug`,
  ]);
  const name = (r: { nameEn: string; nameTr: string }) => ({ en: r.nameEn, tr: r.nameTr });
  write("categories.yaml", categories.map((c) => ({ id: c.id, name: name(c), description: { en: c.descriptionEn, tr: c.descriptionTr }, icon: c.icon, subs: c.subcategories.map((s) => ({ id: s.id, name: name(s) })) })));
  write("sources.yaml", sources.map(({ supportsEn, supportsTr, ...s }) => ({ ...s, supports: { en: supportsEn, tr: supportsTr } })));
  write("organizations.yaml", organizations.map((o) => ({ id: o.id, name: { en: o.name, tr: o.nameTr }, url: o.url, about: { en: o.aboutEn, tr: o.aboutTr }, frameworks: o.frameworks })));
  write("abbreviations.yaml", senses.map((s) => ({ abbr: s.abbr, means: { en: s.expansionEn, tr: s.expansionTr }, sector: { en: s.sectorEn, tr: s.sectorTr }, term: s.termSlug })));
  const files = new Map<string, Item[]>();
  for (const { snapshot } of rows) {
    const i = itemSchema.parse(snapshot), path = `${FOLDERS[i.kind]}/${i.category}.yaml`;
    files.set(path, [...(files.get(path) ?? []), i]);
  }
  for (const [path, items] of files) write(path, { items: items.map(({ kind: _, detail, published, ...i }) => ({ ...i, ...(published ? {} : { published }), ...detail })) });
  return rows.length;
}
