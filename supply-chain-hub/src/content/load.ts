/** Reads and validates everything under content/. Used by the seed, the checker and the tests. */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { z } from "zod";
import * as schema from "./schema";
import type { Item, Kind } from "./schema";

const FOLDERS: Record<string, Kind> = {
  terms: "TERM", kpis: "KPI", processes: "PROCESS", methods: "METHOD", comparisons: "COMPARISON", courses: "COURSE",
};
const BASE_KEYS = new Set(["slug", "name", "abbr", "category", "sub", "def", "syn", "ind", "rel", "src", "verified", "published", "equipment"]);

/** In YAML an item is flat; here its kind-specific fields move under `detail`. */
function toItem(kind: Kind, raw: Record<string, unknown>, defaults: Record<string, unknown>) {
  const out: Record<string, unknown> = { kind, ...defaults };
  const detail: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(raw)) (BASE_KEYS.has(key) ? out : detail)[key] = value;
  return { ...out, detail };
}

export interface Content {
  items: Item[];
  categories: z.infer<typeof schema.category>[];
  sources: z.infer<typeof schema.source>[];
  organizations: z.infer<typeof schema.organization>[];
  abbreviations: z.infer<typeof schema.abbreviation>[];
}

export function loadContent(root = "content"): { content: Content; problems: string[] } {
  const problems: string[] = [];
  const read = (path: string): unknown => {
    try {
      return parse(readFileSync(join(root, path), "utf8"));
    } catch (error) {
      problems.push(`${path}: ${(error as Error).message}`);
      return undefined;
    }
  };
  function check<T>(where: string, type: z.ZodType<T>, value: unknown): T[] {
    const result = type.safeParse(value);
    if (result.success) return [result.data];
    for (const issue of result.error.issues) problems.push(`${where} ${issue.path.join(".")}: ${issue.message}`);
    return [];
  }
  const list = <T>(path: string, type: z.ZodType<T>): T[] =>
    ((read(path) ?? []) as { id?: string }[]).flatMap((v, i) => check(`${path} [${v?.id ?? i}]`, type, v));

  const content: Content = {
    categories: list("categories.yaml", schema.category),
    sources: list("sources.yaml", schema.source),
    organizations: list("organizations.yaml", schema.organization),
    abbreviations: list("abbreviations.yaml", schema.abbreviation),
    items: [],
  };
  for (const [folder, kind] of Object.entries(FOLDERS)) {
    for (const file of readdirSync(join(root, folder)).filter((f) => f.endsWith(".yaml")).sort()) {
      const path = `${folder}/${file}`;
      const { items = [], ...defaults } = (read(path) ?? {}) as { items?: Record<string, unknown>[] };
      for (const raw of items) content.items.push(...check(`${path} [${raw.slug}]`, schema.item, toItem(kind, raw, defaults)));
    }
  }
  problems.push(...checkReferences(content));
  return { content, problems };
}

/** Every slug an item points at. */
export function references(i: Item): string[] {
  const refs = Object.values(i.rel).flat() as string[];
  if (i.kind === "PROCESS") refs.push(...i.detail.steps.flatMap((s) => s.ref ?? []));
  if (i.kind === "COMPARISON") refs.push(i.detail.left, i.detail.right);
  if (i.kind === "COURSE") refs.push(...i.detail.cards, ...i.detail.lessons.flatMap((l) => l.refs));
  return refs;
}

function checkReferences(content: Content): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const i of content.items) {
    if (seen.has(i.slug)) problems.push(`${i.slug}: slug used twice`);
    seen.add(i.slug);
  }
  const subs = new Map(content.categories.map((c) => [c.id, new Set(c.subs.map((s) => s.id))]));
  const sources = new Set(content.sources.map((s) => s.id));
  for (const i of content.items) {
    const own = subs.get(i.category);
    if (!own) problems.push(`${i.slug}: unknown category ${i.category}`);
    else if (i.sub && !own.has(i.sub)) problems.push(`${i.slug}: ${i.sub} is not in category ${i.category}`);
    for (const id of i.src) if (!sources.has(id)) problems.push(`${i.slug}: unknown source ${id}`);
    for (const ref of references(i)) {
      if (!seen.has(ref)) problems.push(`${i.slug}: link to missing item ${ref}`);
      if (ref === i.slug) problems.push(`${i.slug}: links to itself`);
    }
  }
  for (const a of content.abbreviations) {
    if (a.term && !seen.has(a.term)) problems.push(`abbreviation ${a.abbr}: link to missing item ${a.term}`);
  }
  return problems;
}
