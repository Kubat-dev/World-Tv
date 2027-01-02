export type Locale = "tr" | "en";
export const LOCALES: Locale[] = ["tr", "en"];
export interface L { en: string; tr: string }

/** Lower-case and strip accents so "İSTİFLEME", "istifleme" and "ıstifleme" all match. */
export function fold(text: string): string {
  return text
    .replace(/[İIı]/g, "i")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function slugify(text: string): string {
  return fold(text.replace(/&/g, " and ")).replace(/ /g, "-");
}

const sorted = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(sorted)
  : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, sorted(x)]))
  : v;
/** Key order differs between YAML and jsonb, so compare a canonical form. */
export const same = (a: unknown, b: unknown) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
