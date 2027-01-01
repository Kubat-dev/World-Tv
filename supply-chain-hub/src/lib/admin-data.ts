import type { Choices } from "@/components/admin-form";
import { db } from "./db";
import { EQUIPMENT_GROUP_NAMES, INDUSTRY_NAMES, KPI_GROUP_NAMES } from "./i18n";
import type { L, Locale } from "./text";

/** Choices of the item form that come from the database or need translated labels. */
export async function itemChoices(locale: Locale, kind: string): Promise<{ choices: Choices; subs: Record<string, [string, string][]> }> {
  const [categories, sources] = await Promise.all([db.category.findMany({ orderBy: { position: "asc" }, include: { subcategories: { orderBy: { position: "asc" } } } }), db.source.findMany({ orderBy: { title: "asc" } })]);
  const name = (c: { nameEn: string; nameTr: string }) => (locale === "tr" ? c.nameTr : c.nameEn);
  const from = (names: Record<string, L>) => Object.entries(names).map(([k, n]): [string, string] => [k, n[locale]]);
  return {
    choices: { category: categories.map((c) => [c.id, name(c)]), src: sources.map((s) => [s.id, `${s.title} (${s.publisher})`]), ind: from(INDUSTRY_NAMES), group: from(kind === "KPI" ? KPI_GROUP_NAMES : EQUIPMENT_GROUP_NAMES) },
    subs: Object.fromEntries(categories.map((c) => [c.id, c.subcategories.map((s): [string, string] => [s.id, name(s)])])),
  };
}
