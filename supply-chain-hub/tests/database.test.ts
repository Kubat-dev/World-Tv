import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { exportContent } from "@/content/export";
import { loadContent } from "@/content/load";
import { ContentError, deleteItem, saveItem, saveLinks } from "@/content/save";
import { type Item, item } from "@/content/schema";
import { sessionToken, validSession } from "@/lib/auth";
import { db, type Tx } from "@/lib/db";
import { getIndirect, getLinks, graph } from "@/lib/items";
import { abbreviationSenses, search } from "@/lib/search";

afterAll(() => db.$disconnect());
/** Runs inside a transaction that is always undone. */
const undone = (work: (tx: Tx) => Promise<void>) => db.$transaction(async (tx) => { await work(tx); throw new Error("undo"); }, { timeout: 15_000 }).catch((e) => { if ((e as Error).message !== "undo") throw e; });

describe("search", () => {
  const top = async (q: string, n = 1) => (await search(q, { limit: n })).hits.map((h) => h.slug);
  it.each([
    ["RT", "reach-truck"], ["rt", "reach-truck"], ["Reach Truck", "reach-truck"], ["Dar koridor istifleme aracı", "reach-truck"], ["Depo istifleme aracı", "reach-truck"], ["DAR KORİDOR İSTİFLEME ARACI", "reach-truck"],
    ["reech truk", "reach-truck"], ["OTIF", "otif"], ["warehous managment sistem", "wms"], ["emniyet stoğu", "safety-stock"], ["emniyet stogu", "safety-stock"], ["forklift", "forklift-truck"],
    ["mal kabul", "receiving"], ["WMS", "wms"], ["kaizen", "kaizen"], ["çapraz sevkiyat", "cross-docking"],
  ])("finds %s", async (q, slug) => expect(await top(q)).toEqual([slug]));
  it("finds equipment by a general phrase", async () => expect(await top("Warehouse Equipment", 24)).toContain("reach-truck"));
  it("tolerates a swapped letter", async () => expect((await search("forklfit", { limit: 3 })).hits.map((h) => h.slug)).toContain("forklift-truck"));
  it("finds nothing for nonsense and survives odd input", async () => { expect((await search("zqxwvk")).total).toBe(0); for (const q of ["", "   ", "%%%", "';--", "a & | b", "(", "😀", "x".repeat(500)]) await search(q); });
  it("filters and pages", async () => { const { hits } = await search("warehouse", { kind: "KPI" }); expect(hits.length).toBeGreaterThan(0); expect(hits.every((h) => h.kind === "KPI")).toBe(true); const [a, b] = await Promise.all([search("depo", { limit: 5 }), search("depo", { limit: 5, offset: 5 })]); expect(b.hits.some((h) => a.hits.some((x) => x.slug === h.slug))).toBe(false); });
  it("lists other sectors' meanings of RT", async () => { const s = await abbreviationSenses("rt"); expect(s.length).toBeGreaterThan(1); expect(s[0]!.termSlug).toBe("reach-truck"); });
});

describe("links", () => {
  it("leaves no term without links, a process, a KPI to show", async () => {
    const terms = await db.knowledgeItem.findMany({ where: { kind: "TERM" }, select: { id: true, slug: true } });
    const poor: string[] = [];
    await Promise.all(terms.map(async ({ id, slug }) => {
      const links = await getLinks(id);
      if (!links.length) poor.push(`${slug}: links`);
      for (const kind of ["PROCESS", "KPI"] as const) if (!links.some((l) => l.kind === kind) && !(await getIndirect(id, kind)).length) poor.push(`${slug}: ${kind}`);
    }));
    expect(poor).toEqual([]);
  });
  it("builds a graph whose edges all have both ends", async () => { const g = (await graph("reach-truck", 2))!; const s = new Set(g.nodes.map((n) => n.slug)); expect(s.size).toBeGreaterThan(10); expect(g.edges.every((e) => s.has(e.from) && s.has(e.to))).toBe(true); expect(await graph("nope", 1)).toBeNull(); });
});

describe("saving", () => {
  const snapshot = async (slug: string): Promise<Item> => item.parse((await db.itemVersion.findFirstOrThrow({ where: { item: { slug } }, orderBy: { version: "desc" } })).snapshot);
  it("adds a version only when something changed", () => undone(async (tx) => {
    const i = await snapshot("reach-truck");
    expect(await saveItem(tx, i)).toBe(false);
    expect(await saveItem(tx, { ...i, syn: [...i.syn, "test"] }, { admin: true })).toBe(true);
    const row = await tx.knowledgeItem.findUniqueOrThrow({ where: { slug: i.slug }, include: { versions: true } });
    expect(row.versions).toHaveLength(row.version); expect(row.editedInAdmin).toBe(true);
  }));
  it("marks a term with missing parts as a draft", () => undone(async (tx) => {
    const i = await snapshot("reach-truck"); if (i.kind !== "TERM") throw new Error();
    await saveItem(tx, { ...i, detail: { ...i.detail, example: undefined } });
    expect((await tx.knowledgeItem.findUniqueOrThrow({ where: { slug: i.slug } })).verification).toBe("DRAFT");
  }));
  it("never verifies without a source", async () => { const i = await snapshot("reach-truck"); const verified = { date: "2027-01-01", note: "compared with the text" }; expect(item.safeParse({ ...i, verified }).success).toBe(true); expect(item.safeParse({ ...i, src: [], verified }).success).toBe(false); });
  it("refuses links to entries that do not exist", () => undone(async (tx) => { const i = await snapshot("reach-truck"); await expect(saveLinks(tx, { ...i, rel: { related: ["no-such-entry"] } })).rejects.toThrow(ContentError); }));
  it("keeps an entry that a comparison needs", () => undone(async (tx) => { await expect(deleteItem(tx, "reach-truck")).rejects.toThrow(/comparison/); }));
  it("removes every link to a deleted entry", () => undone(async (tx) => {
    const compared = await tx.comparisonDetail.findMany({ select: { leftId: true, rightId: true } });
    const target = await tx.knowledgeItem.findFirstOrThrow({ where: { kind: "TERM", id: { notIn: compared.flatMap((c) => [c.leftId, c.rightId]) }, incoming: { some: { type: "PROCESS_STEP" } } } });
    await deleteItem(tx, target.slug);
    const left = await tx.$queryRaw<{ n: bigint }[]>`SELECT count(*) AS n FROM "KnowledgeItem" i JOIN "ItemVersion" v ON v."itemId" = i.id AND v.version = i.version WHERE v.snapshot::text LIKE ${`%"${target.slug}"%`}`;
    expect(Number(left[0]!.n)).toBe(0);
    expect(await tx.removed.count({ where: { key: `item:${target.slug}` } })).toBe(1);
  }));
  it("exports files that load back to the same content", async () => {
    const dir = mkdtempSync(join(tmpdir(), "hub-export-"));
    try {
      await exportContent(dir);
      const out = loadContent(dir), before = loadContent();
      expect(out.problems).toEqual([]);
      const by = (items: Item[]) => Object.fromEntries(items.map((i) => [i.slug, i]));
      expect(by(out.content.items)).toEqual(by(before.content.items));
      expect(out.content.categories).toEqual(before.content.categories);
      expect(out.content.organizations).toEqual(before.content.organizations);
      expect(out.content.sources).toHaveLength(before.content.sources.length);
      expect(out.content.abbreviations).toHaveLength(before.content.abbreviations.length);
    } finally { rmSync(dir, { recursive: true }); }
  });
});

it("accepts only signed, unexpired sessions", () => {
  const token = sessionToken();
  expect(validSession(token)).toBe(true);
  expect(validSession(token.replace(/^\d/, "9"))).toBe(false);
  expect(validSession(token, Date.now() + 13 * 3_600_000)).toBe(false);
  for (const t of [undefined, "", ".", "9999999999999.x"]) expect(validSession(t)).toBe(false);
});
