import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { assess } from "@/components/calculator";
import { type Field, itemFields, prune } from "@/content/fields";
import { loadContent } from "@/content/load";
import { DETAILS, equipment, item, KINDS, missingParts } from "@/content/schema";
import { compile, evaluate } from "@/lib/formula";
import { dayIndex } from "@/lib/items";
import { fold } from "@/lib/text";

const { content, problems } = loadContent();
const of = (kind: string) => content.items.filter((i) => i.kind === kind);

describe("content", () => {
  it("has no problems", () => expect(problems).toEqual([]));
  it("meets the first-release minimums", () => {
    expect(content.categories.length).toBe(15);
    for (const [kind, n] of [["TERM", 300], ["KPI", 100], ["PROCESS", 30], ["METHOD", 20], ["COMPARISON", 50], ["COURSE", 10]] as const) expect(of(kind).length, kind).toBeGreaterThanOrEqual(n);
  });
  it("has complete terms without copied definitions", () => {
    expect(content.items.filter((i) => missingParts(i).length)).toEqual([]);
    expect(new Set(content.items.map((i) => fold(i.def.en))).size).toBe(content.items.length);
    expect(new Set(content.items.map((i) => fold(i.def.tr))).size).toBe(content.items.length);
  });
  it("gives every KPI a working example", () => {
    for (const i of of("KPI")) if (i.kind === "KPI") expect(evaluate(i.detail.expression, Object.fromEntries(i.detail.variables.map((v) => [v.id, v.value]))), i.slug).not.toBeNull();
  });
});

describe("formula", () => {
  const run = (s: string, env = {}) => evaluate(s, env);
  it("follows precedence", () => { expect(run("2 + 3 * 4 ^ 2 / 8 - 1")).toBe(7); expect(run("-2 ^ 2")).toBe(-4); expect(run("sqrt(2 * 50 * 4)")).toBe(20); expect(run("a <= b", { a: 1, b: 2 })).toBe(1); });
  it("reports undefined results as null", () => { expect(run("1 / 0")).toBeNull(); expect(run("sqrt(0 - 1)")).toBeNull(); });
  it("rejects anything that is not arithmetic", () => { for (const s of ["process.exit()", "constructor(1)", "1 +", "a b", "alert(1)"]) expect(() => compile(s).run({ a: 1, b: 1 }), s).toThrow(); });
  it("computes OTIF from orders that met both conditions", () => {
    const otif = of("KPI").find((i) => i.slug === "otif")!;
    if (otif.kind !== "KPI") throw new Error();
    expect(otif.detail.variables).toHaveLength(2);
    expect(evaluate(otif.detail.expression, Object.fromEntries(otif.detail.variables.map((v) => [v.id, v.value])))).toBe(90.5);
  });
  it("judges the target by the good direction", () => { expect(assess("higher", 96, 95).good).toBe(true); expect(assess("lower", 96, 95).good).toBe(false); expect(assess("target", 103, 100).good).toBe(true); expect(assess("target", 110, 100).good).toBe(false); });
});

it("folds Turkish letters", () => { expect(fold("DAR KORİDOR İstifleme ARACI")).toBe("dar koridor istifleme araci"); expect(fold("ŞÖFÖR çığ")).toBe("sofor cig"); });
it("shows every entry once before repeating on the daily page", () => { const seen = Array.from({ length: 107 }, (_, d) => dayIndex(20_000 - (20_000 % 107) + d, 107)); expect(new Set(seen).size).toBe(107); });

describe("admin form", () => {
  const keys = (s: unknown): string[] => Object.keys((s as z.ZodObject).shape);
  const named = (fields: Field[], key: string) => (fields.find((f) => f.key === key) as Extract<Field, { type: "group" }>).fields;
  it.each(KINDS)("covers every %s field", (kind) => {
    const fields = itemFields(kind);
    const option = item._zod.def.options.find((o) => keys(o).includes("kind") && o.shape.kind.value === kind)!;
    expect(fields.map((f) => f.key).sort()).toEqual(keys(option).filter((k) => !["kind", "published", ...(kind === "TERM" ? [] : ["equipment"])].includes(k)).sort());
    expect(named(fields, "detail").map((f) => f.key).sort()).toEqual(keys(DETAILS[kind]).sort());
    if (kind === "TERM") expect(named(fields, "equipment").map((f) => f.key).sort()).toEqual(keys(equipment).sort());
  });
  it("returns every item unchanged", () => {
    for (const i of content.items) expect(item.parse({ ...prune(itemFields(i.kind), i), kind: i.kind, published: i.published }), i.slug).toEqual(i);
  });
  it("drops blank input", () => expect(prune(itemFields("TERM"), { slug: " x ", abbr: "", syn: ["", "a"], name: { en: "", tr: "" } })).toEqual({ slug: "x", syn: ["a"], detail: {}, rel: {} }));
});
