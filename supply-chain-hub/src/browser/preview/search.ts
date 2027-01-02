/** Same ranking as src/lib/search.ts, with PostgreSQL's trigram and text search done in memory. */
import type { Hit, SearchOptions } from "../../lib/search";
import { fold } from "../../lib/text";
import { by, DATA, db } from "./db";

const stem = (word: string) => (word.length > 5 ? word.slice(0, Math.max(4, Math.floor(word.length * 0.75))) : word);
const trigrams = (word: string) => { const s = `  ${word} `; return Array.from({ length: s.length - 2 }, (_, i) => s.slice(i, i + 3)); };
const wordsOf = (s: string) => s.split(/[^\p{L}\d]+/u).filter(Boolean);
const docs = DATA.searchDoc!.map((d) => ({
  item: by("knowledgeItem", "id", d.itemId)[0] as unknown as Hit, abbr: d.abbr as string, names: d.names as string, keywords: d.keywords as string, body: d.body as string, words: new Set(wordsOf(d.body)),
  grams: { names: wordsOf(d.names).flatMap(trigrams), keywords: wordsOf(d.keywords).flatMap(trigrams) },
}));

/** PostgreSQL's word_similarity: the best resemblance between the query and any run of trigrams, 0 to 1. */
function similarity(q: Set<string>, grams: string[]): number {
  let best = 0;
  for (let i = 0; i < grams.length; i++) {
    if (!q.has(grams[i]!)) continue;
    const run = new Set<string>();
    let common = 0;
    for (let j = i; j < grams.length && run.size < q.size * 2; j++) {
      const g = grams[j]!;
      if (run.has(g)) continue;
      run.add(g);
      if (q.has(g)) best = Math.max(best, ++common / (q.size + run.size - common));
    }
  }
  return best;
}

export async function search(query: string, options: SearchOptions = {}) {
  const q = fold(query).slice(0, 100);
  if (!q) return { hits: [] as Hit[], total: 0 };
  const words = [...new Set(q.split(" "))].slice(0, 8);
  const strict = run(q, words, true, options);
  const found = words.length === 1 || strict.total >= 8 ? strict : run(q, words, false, options);
  return found.total || q.length < 4 ? found : run(q, words, false, options, 0.3);
}

function run(q: string, words: string[], every: boolean, { kind, category, limit = 20, offset = 0 }: SearchOptions, threshold = 0.45) {
  const stems = words.map(stem), grams = new Set(words.flatMap(trigrams)), hits: Hit[] = [];
  for (const d of docs) {
    const i = d.item;
    if ((kind && i.kind !== kind) || (category && i.categoryId !== category)) continue;
    const near = { names: similarity(grams, d.grams.names), keywords: similarity(grams, d.grams.keywords) };
    const inBody = (s: string) => { for (const w of d.words) if (w.startsWith(s)) return true; return false; };
    const ok = d.abbr === q
      || (q.length < 4 ? d.names.includes(`|${q}`) || d.names.includes(` ${q}`) || d.keywords.includes(`|${q}`) : near.names >= threshold || near.keywords >= threshold || d.names.includes(q))
      || (every ? stems.every(inBody) : stems.some(inBody));
    if (!ok) continue;
    const coverage = stems.reduce((n, s) => n + (d.names.includes(s) ? 12 : d.keywords.includes(s) ? 8 : d.body.includes(s) ? 3 : 0), 0) / stems.length;
    const exact = d.names.includes(`|${q}|`) ? 120 : d.keywords.includes(`|${q}|`) ? 100 : d.names.includes(`|${q}`) ? 50 : d.names.includes(q) ? 30 : 0;
    hits.push({ ...i, score: (d.abbr === q ? 130 : 0) + exact + near.names * 40 + near.keywords * 25 + coverage + (i.kind === "COMPARISON" ? -15 : i.kind === "COURSE" ? -10 : 0) });
  }
  hits.sort((a, b) => b.score - a.score || (a.nameEn < b.nameEn ? -1 : 1));
  return { hits: hits.slice(offset, offset + limit), total: hits.length };
}

export function abbreviationSenses(query: string) {
  const abbr = query.trim();
  if (!/^[\p{L}\d&/-]{2,8}$/u.test(abbr)) return Promise.resolve([]);
  return db.abbreviationSense.findMany({ where: { abbr: { equals: abbr, mode: "insensitive" } }, orderBy: [{ termSlug: { sort: "asc", nulls: "last" } }] });
}
export async function countSearch() {}
