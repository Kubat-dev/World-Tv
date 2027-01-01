import { Prisma } from "../generated/prisma/client";
import type { ItemKind } from "../generated/prisma/enums";
import { db } from "./db";
import { fold } from "./text";

export interface Hit {
  slug: string; kind: ItemKind; nameEn: string; nameTr: string; abbreviation: string | null;
  definitionEn: string; definitionTr: string; categoryId: string; verification: string; score: number;
}
export interface SearchOptions { kind?: ItemKind; category?: string; limit?: number; offset?: number }

/** Turkish and English both inflect at the end, so match on the front of longer words. */
const stem = (word: string) => (word.length > 5 ? word.slice(0, Math.max(4, Math.floor(word.length * 0.75))) : word);

/**
 * Ranked search over names, abbreviations, synonyms and descriptions in both
 * languages at once. Exact abbreviation and name matches win, then partial
 * names, then typo-tolerant similarity, then words in the description.
 */
export async function search(query: string, options: SearchOptions = {}) {
  const q = fold(query).slice(0, 100);
  if (!q) return { hits: [] as Hit[], total: 0 };
  const words = [...new Set(q.split(" "))].slice(0, 8);
  // Entries with every word first; any one word is enough only when those are few.
  const strict = await run(q, words, "&", options);
  const found = words.length === 1 || strict.total >= ENOUGH ? strict : await run(q, words, "|", options);
  // Nothing at all: several typos in a short query, so accept a weaker resemblance.
  return found.total || q.length < 4 ? found : run(q, words, "|", options, 0.3);
}
const ENOUGH = 8;

async function run(q: string, words: string[], join: "&" | "|", { kind, category, limit = 20, offset = 0 }: SearchOptions, similarity = 0.45) {
  const stems = words.map(stem);
  const tsquery = stems.map((s) => `${s}:*`).join(` ${join} `);
  // Two or three letters are inside too many words; for those only word beginnings count.
  const near = q.length < 4
    ? Prisma.sql`d.names LIKE ${`%|${q}%`} OR d.names LIKE ${`% ${q}%`} OR d.keywords LIKE ${`%|${q}%`}`
    : Prisma.sql`${q} <% d.names OR ${q} <% d.keywords OR d.names LIKE ${`%${q}%`}`;
  // LIKE wildcards cannot occur: fold() leaves only letters, digits and spaces.
  const coverage = Prisma.join(
    stems.map((s) => Prisma.sql`(CASE WHEN d.names LIKE ${`%${s}%`} THEN 12 WHEN d.keywords LIKE ${`%${s}%`} THEN 8 WHEN d.body LIKE ${`%${s}%`} THEN 3 ELSE 0 END)`),
    " + ",
  );
  const rows = await db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('pg_trgm.word_similarity_threshold', ${String(similarity)}, true)`;
    return tx.$queryRaw<(Hit & { total: bigint })[]>`
      WITH ranked AS (
        SELECT i.slug, i.kind::text AS kind, i."nameEn", i."nameTr", i.abbreviation, i."definitionEn", i."definitionTr",
          i."categoryId", i.verification::text AS verification,
          ( CASE WHEN d.abbr = ${q} THEN 130 ELSE 0 END
          + CASE WHEN d.names LIKE ${`%|${q}|%`} THEN 120 WHEN d.keywords LIKE ${`%|${q}|%`} THEN 100
                 WHEN d.names LIKE ${`%|${q}%`} THEN 50 WHEN d.names LIKE ${`%${q}%`} THEN 30 ELSE 0 END
          + word_similarity(${q}, d.names) * 40 + word_similarity(${q}, d.keywords) * 25
          + (${coverage})::float / ${stems.length}
          + CASE i.kind WHEN 'COMPARISON' THEN -15 WHEN 'COURSE' THEN -10 ELSE 0 END
          )::float AS score
        FROM "SearchDoc" d JOIN "KnowledgeItem" i ON i.id = d."itemId"
        WHERE i."publishState" = 'PUBLISHED'
          AND ( d.abbr = ${q} OR ${near}
                OR to_tsvector('simple', d.body) @@ to_tsquery('simple', ${tsquery}) )
          ${kind ? Prisma.sql`AND i.kind = ${kind}::"ItemKind"` : Prisma.empty}
          ${category ? Prisma.sql`AND i."categoryId" = ${category}` : Prisma.empty}
      )
      SELECT *, count(*) OVER () AS total FROM ranked ORDER BY score DESC, "nameEn" LIMIT ${limit} OFFSET ${offset}`;
  });
  return { hits: rows.map(({ total: _, ...hit }) => hit), total: Number(rows[0]?.total ?? 0) };
}

/** All sector meanings of an abbreviation, e.g. RT in warehousing, rail or medicine. */
export function abbreviationSenses(query: string) {
  const abbr = query.trim();
  if (!/^[\p{L}\d&/-]{2,8}$/u.test(abbr)) return Promise.resolve([]);
  return db.abbreviationSense.findMany({ where: { abbr: { equals: abbr, mode: "insensitive" } }, orderBy: [{ termSlug: { sort: "asc", nulls: "last" } }] });
}

/** Counts searches that found something; only the query text is kept. */
export async function countSearch(query: string) {
  const key = fold(query).slice(0, 60);
  if (key.length < 2) return;
  await db.searchCount.upsert({
    where: { query: key },
    create: { query: key, label: query.trim().slice(0, 60) },
    update: { count: { increment: 1 }, lastSeen: new Date() },
  });
}
