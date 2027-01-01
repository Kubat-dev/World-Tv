/**
 * Loads content/ into the database. Safe to run again: unchanged items are
 * skipped and items edited in the admin panel are kept (--force overwrites them).
 */
import "dotenv/config";
import { loadContent } from "../src/content/load";
import { saveItem, saveLinks } from "../src/content/save";
import { db } from "../src/lib/db";

const force = process.argv.includes("--force");
const { content, problems } = loadContent();
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

for (const [position, c] of content.categories.entries()) {
  const row = { nameEn: c.name.en, nameTr: c.name.tr, descriptionEn: c.description.en, descriptionTr: c.description.tr, icon: c.icon, position };
  await db.category.upsert({ where: { id: c.id }, create: { id: c.id, ...row }, update: row });
  for (const [p, s] of c.subs.entries()) {
    const sub = { categoryId: c.id, nameEn: s.name.en, nameTr: s.name.tr, position: p };
    await db.subcategory.upsert({ where: { id: s.id }, create: { id: s.id, ...sub }, update: sub });
  }
}
for (const { id, supports, ...s } of content.sources) {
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
const items = content.items.filter((i) => !edited.has(i.slug)).sort((a, b) => +(a.kind === "COMPARISON") - +(b.kind === "COMPARISON"));
const changed = [];
for (const i of items) {
  if (await db.$transaction((tx) => saveItem(tx, i, { admin: false, note: "content files" }))) changed.push(i);
}
for (const i of changed) await db.$transaction((tx) => saveLinks(tx, i));
console.log(`${changed.length} saved, ${items.length - changed.length} unchanged, ${edited.size} kept from the admin panel`);

const known = new Set(content.items.map((i) => i.slug));
const extra = (await db.knowledgeItem.findMany({ select: { slug: true, editedInAdmin: true } })).filter((r) => !r.editedInAdmin && !known.has(r.slug));
if (extra.length) console.log(`In the database but not in content/ (left alone): ${extra.map((r) => r.slug).join(", ")}`);
await db.$disconnect();
