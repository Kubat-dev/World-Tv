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
