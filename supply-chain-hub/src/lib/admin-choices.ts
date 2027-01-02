import type { Choices } from "@/components/admin-form";
import { EQUIPMENT_GROUP_NAMES, INDUSTRY_NAMES, KPI_GROUP_NAMES } from "./i18n";
import type { L, Locale } from "./text";

interface Named { id: string; nameEn: string; nameTr: string }
export function choicesFrom(locale: Locale, kind: string, categories: (Named & { subcategories: Named[] })[], sources: { id: string; title: string; publisher: string }[]): { choices: Choices; subs: Record<string, [string, string][]> } {
  const name = (c: Named) => (locale === "tr" ? c.nameTr : c.nameEn);
  const from = (names: Record<string, L>) => Object.entries(names).map(([k, n]): [string, string] => [k, n[locale]]);
  return {
    choices: { category: categories.map((c) => [c.id, name(c)]), src: sources.map((s) => [s.id, `${s.title} (${s.publisher})`]), ind: from(INDUSTRY_NAMES), group: from(kind === "KPI" ? KPI_GROUP_NAMES : EQUIPMENT_GROUP_NAMES) },
    subs: Object.fromEntries(categories.map((c) => [c.id, c.subcategories.map((s): [string, string] => [s.id, name(s)])])),
  };
}
