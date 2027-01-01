/**
 * Loads content/ into the database. Safe to run again: unchanged items are
 * skipped. Items, categories and sources that were edited or removed in the admin
 * panel stay as they are there; --force overwrites them with the files.
 * --reindex rebuilds the search rows, needed after changing how they are made.
 */
import "dotenv/config";
import { loadContent } from "../src/content/load";
import { reindexCategory, saveItem, saveLinks } from "../src/content/save";
import { db } from "../src/lib/db";

const force = process.argv.includes("--force");
const { content, problems } = loadContent();
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const removed = new Set(force ? [] : (await db.removed.findMany()).map((r) => r.key));
const kept = { category: new Set(force ? [] : (await db.category.findMany()).map((c) => c.id)), source: new Set(force ? [] : (await db.source.findMany()).map((s) => s.id)) };
if (force) await db.removed.deleteMany();

for (const [position, c] of content.categories.entries()) {
  if (removed.has(`category:${c.id}`) || kept.category.has(c.id)) continue;
  const row = { nameEn: c.name.en, nameTr: c.name.tr, descriptionEn: c.description.en, descriptionTr: c.description.tr, icon: c.icon, position };
  await db.category.upsert({ where: { id: c.id }, create: { id: c.id, ...row }, update: row });
  for (const [p, s] of c.subs.entries()) {
    const sub = { categoryId: c.id, nameEn: s.name.en, nameTr: s.name.tr, position: p };
    await db.subcategory.upsert({ where: { id: s.id }, create: { id: s.id, ...sub }, update: sub });
  }
}
for (const { id, supports, ...s } of content.sources) {
  if (removed.has(`source:${id}`) || kept.source.has(id)) continue;
  const row = { ...s, published: s.published ?? null, supportsEn: supports.en, supportsTr: supports.tr };
  await db.source.upsert({ where: { id }, create: { id, ...row }, update: row });
}
for (const [position, { id, name, about, ...o }] of content.organizations.entries()) {
  const row = { ...o, name: name.en, nameTr: name.tr, aboutEn: about.en, aboutTr: about.tr, position };
  await db.organization.upsert({ where: { id }, create: { id, ...row }, update: row });
}
await db.$transaction([
  db.abbreviationSense.deleteMany(),
  db.abbreviationSense.createMany({
    data: content.abbreviations.map((a) => ({
      abbr: a.abbr, expansionEn: a.means.en, expansionTr: a.means.tr, sectorEn: a.sector.en, sectorTr: a.sector.tr, termSlug: a.term ?? null,
    })),
  }),
]);

const edited = new Set(force ? [] : (await db.knowledgeItem.findMany({ where: { editedInAdmin: true }, select: { slug: true } })).map((r) => r.slug));
// Comparisons come last: they need both compared items to exist.
const items = content.items.filter((i) => !edited.has(i.slug) && !removed.has(`item:${i.slug}`)).sort((a, b) => +(a.kind === "COMPARISON") - +(b.kind === "COMPARISON"));
const changed = [];
for (const i of items) {
  if (await db.$transaction((tx) => saveItem(tx, i, { admin: false, note: "content files" }))) changed.push(i);
}
for (const i of changed) await db.$transaction((tx) => saveLinks(tx, i));
if (force || process.argv.includes("--reindex")) for (const { id } of await db.category.findMany({ select: { id: true } })) await db.$transaction((tx) => reindexCategory(tx, id), { timeout: 120_000 });
console.log(`${changed.length} saved, ${items.length - changed.length} unchanged, ${edited.size} kept from the admin panel`);

const known = new Set(content.items.map((i) => i.slug));
const extra = (await db.knowledgeItem.findMany({ select: { slug: true, editedInAdmin: true } })).filter((r) => !r.editedInAdmin && !known.has(r.slug));
if (extra.length) console.log(`In the database but not in content/ (left alone): ${extra.map((r) => r.slug).join(", ")}`);
await db.$disconnect();
