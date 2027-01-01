/**
 * The contract for all content. YAML files, the admin panel and the database
 * JSON columns are all validated by these schemas.
 */
import { z } from "zod";
import { compile } from "../lib/formula";

/** Bilingual text. In YAML it is written on one line as `English || Türkçe`. */
export const text = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  const parts = value.split("||");
  return parts.length === 2 ? { en: parts[0]!.trim(), tr: parts[1]!.trim() } : value;
}, z.object({ en: z.string().min(1), tr: z.string().min(1) }, { error: 'expected "English || Türkçe"' }));
const texts = z.array(text).min(1);
export const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "expected a-lowercase-slug");
const slugs = z.array(slug).default([]);

export const KINDS = ["TERM", "KPI", "PROCESS", "METHOD", "COMPARISON", "COURSE"] as const;
export type Kind = (typeof KINDS)[number];

/** Key used in content files → edge type in the graph. */
export const RELATIONS = {
  related: "RELATED_TO", partOf: "PART_OF", usedIn: "USED_IN", measuredBy: "MEASURED_BY",
  dependsOn: "DEPENDS_ON", similar: "SIMILAR_TO", opposite: "OPPOSITE_OF", hasStep: "PROCESS_STEP",
  equipmentIn: "EQUIPMENT_USED_IN", confused: "CONFUSED_WITH",
} as const;
export type RelationKey = keyof typeof RELATIONS;

export const INDUSTRIES = [
  "retail", "grocery", "fmcg", "ecommerce", "3pl", "manufacturing", "automotive", "pharma", "food",
  "cold-chain", "fashion", "chemicals", "electronics", "construction", "aviation", "maritime", "cross-industry",
] as const;

export const EQUIPMENT_GROUPS = [
  "forklift", "pallet", "picking", "storage", "conveyor", "automated", "robotic", "dock", "loading", "technology",
] as const;
export const DRAWINGS = [
  "counterbalance", "reach", "vna", "order-picker", "pallet-jack", "electric-pallet", "stacker", "side-loader",
  "tugger", "agv", "amr", "conveyor", "sorter", "vlm", "asrs", "shuttle", "telescopic", "dock-leveller",
  "dock-shelter", "racking", "pallet", "scanner",
] as const;
export const SPEC_KEYS = [
  "purpose", "aisle", "capacity", "height", "maneuver", "space", "efficiency", "cost", "suits",
] as const;

export const equipment = z.strictObject({
  group: z.enum(EQUIPMENT_GROUPS),
  drawing: z.enum(DRAWINGS),
  safety: texts,
  specs: z.partialRecord(z.enum(SPEC_KEYS), text),
});

export const term = z.strictObject({
  operation: text.optional(), principle: text.optional(), purpose: text.optional(), example: text.optional(),
  pros: texts.optional(), cons: texts.optional(), sentence: text.optional(),
});

export const KPI_GROUPS = [
  "warehouse", "inventory", "transportation", "retail", "procurement", "supply-chain", "opex", "financial",
  "quality", "workforce",
] as const;
export const UNITS = ["%", "count", "money", "ratio", "days", "hours", "minutes", "seconds", "per-hour", "kg", "litres"] as const;

export const kpi = z
  .strictObject({
    group: z.enum(KPI_GROUPS),
    unit: z.enum(UNITS),
    direction: z.enum(["higher", "lower", "target"]),
    expression: z.string(),
    variables: z.array(z.strictObject({ id: z.string().regex(/^[a-z]\w*$/i), name: text, value: z.number() })).min(1),
    constraints: z.array(z.strictObject({ test: z.string(), message: text })).default([]),
    /** An illustrative target the reader can change; not an industry benchmark. */
    target: z.number().nullable().default(null),
    reading: text,
    improve: texts,
  })
  .superRefine((value, ctx) => {
    const known = new Set(value.variables.map((v) => v.id));
    if (known.size !== value.variables.length) ctx.addIssue({ code: "custom", message: "duplicate variable id" });
    const example = Object.fromEntries(value.variables.map((v) => [v.id, v.value]));
    const used = new Set<string>();
    for (const source of [value.expression, ...value.constraints.map((c) => c.test)]) {
      try {
        const { run, names } = compile(source);
        const unknown = [...names].filter((n) => !known.has(n));
        if (unknown.length) throw new Error(`unknown variable ${unknown.join(", ")} in "${source}"`);
        if (source === value.expression) names.forEach((n) => used.add(n));
        const result = run(example);
        if (!Number.isFinite(result)) throw new Error(`example values give no result in "${source}"`);
        if (source !== value.expression && !result) throw new Error(`example values break the rule "${source}"`);
      } catch (error) {
        ctx.addIssue({ code: "custom", path: ["expression"], message: (error as Error).message });
      }
    }
    for (const id of known) {
      if (used.size && !used.has(id)) ctx.addIssue({ code: "custom", path: ["variables"], message: `variable ${id} is never used` });
    }
  });

export const processStep = z.strictObject({ name: text, text: text, ref: slug.optional() });
export const process = z.strictObject({
  owner: text, inputs: texts, outputs: texts, steps: z.array(processStep).min(3), systems: texts,
  controls: texts, risks: texts, opportunities: texts, scenario: text,
});

export const method = z.strictObject({
  history: text, purpose: text, principles: texts, steps: texts, scenario: text, pros: texts, limits: texts,
  tools: texts, outcomes: texts,
});

export const comparison = z.strictObject({
  left: slug, right: slug,
  rows: z.array(z.strictObject({ aspect: text, left: text, right: text })).min(3),
  example: text, guidance: text,
});

export const LEVELS = ["beginner", "intermediate", "advanced", "expert"] as const;
export const question = z
  .strictObject({ question: text, options: z.array(text).min(2), answer: z.int().min(0), why: text })
  .refine((q) => q.answer < q.options.length, "answer points past the last option");
export const course = z.strictObject({
  level: z.enum(LEVELS), minutes: z.int().positive(),
  lessons: z.array(z.strictObject({ title: text, body: text, refs: slugs })).min(1),
  cards: slugs, quiz: z.array(question).min(3),
});

export const DETAILS = { TERM: term, KPI: kpi, PROCESS: process, METHOD: method, COMPARISON: comparison, COURSE: course };

const base = z.strictObject({
  slug, name: text, abbr: z.string().optional(), category: slug, sub: slug.optional(),
  def: text, syn: z.array(z.string()).default([]), ind: z.array(z.enum(INDUSTRIES)).default([]),
  rel: z.partialRecord(z.enum(Object.keys(RELATIONS) as [RelationKey, ...RelationKey[]]), z.array(slug)).default({}),
  src: z.array(slug).default([]),
  /** Only set after the text was compared with a cited source. */
  verified: z.strictObject({ date: z.iso.date(), note: z.string().min(10) }).optional(),
  published: z.boolean().default(true),
  equipment: equipment.optional(),
});

export const item = z
  .discriminatedUnion("kind", [
    base.extend({ kind: z.literal("TERM"), detail: term }),
    base.extend({ kind: z.literal("KPI"), detail: kpi }),
    base.extend({ kind: z.literal("PROCESS"), detail: process }),
    base.extend({ kind: z.literal("METHOD"), detail: method }),
    base.extend({ kind: z.literal("COMPARISON"), detail: comparison }),
    base.extend({ kind: z.literal("COURSE"), detail: course }),
  ])
  .refine((i) => !i.verified || i.src.length > 0, { path: ["verified"], message: "a verified item needs a cited source" })
  .refine((i) => !i.equipment || i.kind === "TERM", { path: ["equipment"], message: "only terms can be equipment" });
export type Item = z.infer<typeof item>;

/** Parts a complete term page needs; anything missing keeps the term a draft. */
export const TERM_PARTS = ["operation", "principle", "purpose", "example", "pros", "cons", "sentence"] as const;

export function missingParts(i: Item): string[] {
  return i.kind === "TERM" ? TERM_PARTS.filter((part) => !i.detail[part]) : [];
}
export function verificationOf(i: Item): "DRAFT" | "SOURCE_PENDING" | "VERIFIED" {
  if (missingParts(i).length) return "DRAFT";
  return i.verified ? "VERIFIED" : "SOURCE_PENDING";
}

export const category = z.strictObject({
  id: slug, name: text, description: text, icon: z.string(),
  subs: z.array(z.strictObject({ id: slug, name: text })).min(1),
});
export const source = z.strictObject({
  id: slug, title: z.string(), publisher: z.string(), url: z.url({ protocol: /^https?$/ }), published: z.coerce.string().optional(),
  kind: z.enum(["standard", "institution", "academic", "manufacturer", "industry", "guide"]), supports: text,
});
export const organization = z.strictObject({
  id: slug, name: text, url: z.url({ protocol: /^https?$/ }), about: text,
  frameworks: z.array(z.strictObject({ name: z.string(), type: z.enum(["standard", "framework", "certification", "publication"]), text })),
});
export const abbreviation = z.strictObject({
  abbr: z.string(), means: text, sector: text, term: slug.optional(),
});
