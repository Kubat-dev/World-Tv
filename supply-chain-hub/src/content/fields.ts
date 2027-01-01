/** Describes the admin form for every schema. A test checks that no schema key is missing here. */
import type { L } from "../lib/text";
import { DRAWINGS, EQUIPMENT_GROUPS, INDUSTRIES, type Kind, KPI_GROUPS, LEVELS, type RelationKey, RELATIONS, SPEC_KEYS, UNITS } from "./schema";

export type Field = { key: string; label: L; help?: L } & (
  | { type: "text" | "long" | "texts" | "string" | "strings" | "number" | "bool" | "slug" | "slugs" | "date" }
  | { type: "select" | "multi"; options: readonly string[] }
  /** `optional` groups are absent until the editor adds them. */
  | { type: "group"; fields: Field[]; optional?: boolean }
  | { type: "list"; fields: Field[] }
);
const l = (en: string, tr: string): L => ({ en, tr });
const f = (key: string, type: "text" | "long" | "texts" | "string" | "strings" | "number" | "bool" | "slug" | "slugs" | "date", en: string, tr: string, help?: L): Field => ({ key, type, label: l(en, tr), help });

const RELATION_LABELS: Record<RelationKey, L> = {
  related: l("Related to", "İlişkili"), partOf: l("Part of", "Parçası olduğu"), usedIn: l("Used in", "Kullanıldığı yer"), measuredBy: l("Measured by", "Ölçen KPI"),
  dependsOn: l("Depends on", "Bağlı olduğu"), similar: l("Similar to", "Benzeri"), opposite: l("Opposite of", "Karşıtı"), hasStep: l("Has step", "Adımı"),
  equipmentIn: l("Equipment used in", "Ekipman olarak kullanıldığı"), confused: l("Confused with", "Karıştırıldığı"),
};
const SPEC_LABELS: Record<(typeof SPEC_KEYS)[number], L> = {
  purpose: l("Purpose", "Kullanım amacı"), aisle: l("Aisle width", "Koridor genişliği"), capacity: l("Load capacity", "Taşıma kapasitesi"), height: l("Lift height", "Kaldırma yüksekliği"),
  maneuver: l("Manoeuvrability", "Manevra kabiliyeti"), space: l("Space use", "Alan kullanımı"), efficiency: l("Efficiency", "Verimlilik"), cost: l("Cost level", "Maliyet seviyesi"), suits: l("Suitable warehouse", "Uygun depo tipi"),
};

const DETAIL_FIELDS: Record<Kind, Field[]> = {
  TERM: [
    f("operation", "long", "In operations", "Operasyonel açıklama"), f("principle", "long", "How it works", "Çalışma prensibi"), f("purpose", "long", "Purpose and benefit", "Kullanım amacı ve faydası"),
    f("example", "long", "Real example", "Gerçek hayat örneği"), f("pros", "texts", "Advantages", "Avantajlar"), f("cons", "texts", "Disadvantages", "Dezavantajlar"), f("sentence", "text", "Example sentence", "Örnek cümle"),
  ],
  KPI: [
    { ...f("group", "string", "Group", "Grup"), type: "select", options: KPI_GROUPS }, { ...f("unit", "string", "Unit", "Birim"), type: "select", options: UNITS }, { ...f("direction", "string", "Good direction", "İstenen yön"), type: "select", options: ["higher", "lower", "target"] },
    f("expression", "string", "Formula", "Formül", l("Use the variable ids below, for example: late / total * 100", "Aşağıdaki değişken kodlarını kullanın, örneğin: late / total * 100")),
    { ...f("variables", "string", "Inputs", "Girdiler"), type: "list", fields: [f("id", "string", "Id", "Kod"), f("name", "text", "Name", "Ad"), f("value", "number", "Example value", "Örnek değer")] },
    { ...f("constraints", "string", "Rules", "Kurallar"), type: "list", fields: [f("test", "string", "Condition", "Koşul", l("For example: late <= total", "Örneğin: late <= total")), f("message", "text", "Message when broken", "Bozulunca gösterilecek mesaj")] },
    f("target", "number", "Example target", "Örnek hedef"), f("reading", "long", "How to read it", "Nasıl okunur"), f("improve", "texts", "How to improve", "Nasıl iyileştirilir"),
  ],
  PROCESS: [
    f("owner", "text", "Owner", "Süreç sorumlusu"), f("inputs", "texts", "Inputs", "Girdiler"), f("outputs", "texts", "Outputs", "Çıktılar"),
    { ...f("steps", "string", "Steps", "Adımlar"), type: "list", fields: [f("name", "text", "Name", "Ad"), f("text", "long", "What happens", "Ne yapılır"), f("ref", "slug", "Term", "Terim")] },
    f("systems", "texts", "Systems", "Sistemler"), f("controls", "texts", "Controls", "Kontrol noktaları"), f("risks", "texts", "Risks", "Riskler"), f("opportunities", "texts", "Opportunities", "İyileştirme fırsatları"), f("scenario", "long", "Scenario", "Örnek senaryo"),
  ],
  METHOD: [
    f("history", "long", "History", "Tarihçe"), f("purpose", "long", "Purpose", "Amaç"), f("principles", "texts", "Principles", "İlkeler"), f("steps", "texts", "Steps", "Adımlar"), f("scenario", "long", "Scenario", "Örnek senaryo"),
    f("pros", "texts", "Advantages", "Avantajlar"), f("limits", "texts", "Limits", "Sınırlar"), f("tools", "texts", "Tools", "Araçlar"), f("outcomes", "texts", "Outcomes", "Beklenen sonuçlar"),
  ],
  COMPARISON: [
    f("left", "slug", "First entry", "Birinci kayıt"), f("right", "slug", "Second entry", "İkinci kayıt"),
    { ...f("rows", "string", "Differences", "Farklar"), type: "list", fields: [f("aspect", "text", "Aspect", "Konu"), f("left", "text", "First", "Birinci"), f("right", "text", "Second", "İkinci")] },
    f("example", "long", "Example", "Örnek"), f("guidance", "long", "When to use which", "Hangisi ne zaman"),
  ],
  COURSE: [
    { ...f("level", "string", "Level", "Seviye"), type: "select", options: LEVELS }, f("minutes", "number", "Minutes", "Süre (dk)"),
    { ...f("lessons", "string", "Lessons", "Dersler"), type: "list", fields: [f("title", "text", "Title", "Başlık"), f("body", "long", "Text", "Metin"), f("refs", "slugs", "Linked entries", "Bağlı kayıtlar")] },
    f("cards", "slugs", "Flashcards", "Hafıza kartları"),
    { ...f("quiz", "string", "Quiz", "Test"), type: "list", fields: [f("question", "text", "Question", "Soru"), f("options", "texts", "Options", "Seçenekler"), f("answer", "number", "Correct option (first is 0)", "Doğru seçenek (ilki 0)"), f("why", "long", "Explanation", "Açıklama")] },
  ],
};

export const itemFields = (kind: Kind): Field[] => [
  f("slug", "string", "Address", "Adres", l("Lowercase letters and hyphens. It cannot change later.", "Küçük harf ve tire. Sonradan değişmez.")),
  f("name", "text", "Name", "Ad"), f("abbr", "string", "Abbreviation", "Kısaltma"), f("category", "string", "Category", "Kategori"), f("sub", "string", "Subcategory", "Alt kategori"),
  f("def", "long", "Definition", "Tanım"), f("syn", "strings", "Synonyms", "Eş anlamlılar"), { ...f("ind", "string", "Industries", "Sektörler"), type: "multi", options: INDUSTRIES },
  { ...f("detail", "string", "Content", "İçerik"), type: "group", fields: DETAIL_FIELDS[kind] },
  ...(kind === "TERM" ? [{ key: "equipment", type: "group", optional: true, label: l("Equipment details", "Ekipman bilgileri"), fields: [
    { ...f("group", "string", "Group", "Grup"), type: "select", options: EQUIPMENT_GROUPS }, { ...f("drawing", "string", "Drawing", "Çizim"), type: "select", options: DRAWINGS }, f("safety", "texts", "Safety", "Güvenlik"),
    { key: "specs", type: "group", label: l("Properties", "Özellikler"), fields: SPEC_KEYS.map((k) => ({ key: k, type: "text", label: SPEC_LABELS[k] })) },
  ] } as Field] : []),
  { key: "rel", type: "group", label: l("Links", "Bağlantılar"), fields: (Object.keys(RELATIONS) as RelationKey[]).map((k) => ({ key: k, type: "slugs", label: RELATION_LABELS[k] })) },
  f("src", "strings", "Sources", "Kaynaklar"),
  { key: "verified", type: "group", optional: true, label: l("Verification", "Doğrulama"), help: l("Add only after comparing the text with a cited source.", "Yalnızca metni atanan bir kaynakla karşılaştırdıktan sonra ekleyin."), fields: [f("date", "date", "Checked on", "Kontrol tarihi"), f("note", "string", "What was checked", "Ne kontrol edildi", l("For both languages write: English || Türkçe", "İki dil için: English || Türkçe"))] },
];
export const CATEGORY_FIELDS: Field[] = [
  f("id", "string", "Id", "Kod", l("Lowercase letters and hyphens. It cannot change later.", "Küçük harf ve tire. Sonradan değişmez.")), f("name", "text", "Name", "Ad"), f("description", "long", "Description", "Açıklama"), f("icon", "string", "Icon", "Simge"),
  { ...f("subs", "string", "Subcategories", "Alt kategoriler"), type: "list", fields: [f("id", "string", "Id", "Kod"), f("name", "text", "Name", "Ad")] },
];
export const SOURCE_KINDS = ["standard", "institution", "academic", "manufacturer", "industry", "guide"] as const;
export const SOURCE_FIELDS: Field[] = [
  f("id", "string", "Id", "Kod", l("Lowercase letters and hyphens. It cannot change later.", "Küçük harf ve tire. Sonradan değişmez.")), f("title", "string", "Title", "Başlık"), f("publisher", "string", "Publisher", "Yayımlayan"), f("url", "string", "Link", "Bağlantı"),
  f("published", "string", "Publication date", "Yayın tarihi"), { ...f("kind", "string", "Type", "Tür"), type: "select", options: SOURCE_KINDS }, f("supports", "long", "What it supports", "Neyi destekliyor"),
];

/** Turns form state into schema input: blank fields and blank list rows disappear. */
export function prune(fields: Field[], value: Record<string, unknown>): Record<string, unknown> {
  const clean = (field: Field, v: unknown): unknown => {
    if (v === undefined || v === null) return field.type === "group" && !field.optional ? prune(field.fields, {}) : undefined;
    const trimmed = (t: unknown) => { const { en = "", tr = "" } = t as Partial<L>; return en.trim() || tr.trim() ? { en: en.trim(), tr: tr.trim() } : undefined; };
    switch (field.type) {
      case "text": case "long": return trimmed(v);
      case "texts": { const rows = (v as unknown[]).flatMap((t) => trimmed(t) ?? []); return rows.length ? rows : undefined; }
      case "number": return v === "" ? undefined : Number(String(v).replace(",", "."));
      case "strings": case "slugs": case "multi": { const rows = (v as string[]).map((s) => s.trim()).filter(Boolean); return rows.length ? rows : undefined; }
      case "group": return prune(field.fields, v as Record<string, unknown>);
      case "list": return (v as Record<string, unknown>[]).map((row) => prune(field.fields, row));
      case "bool": return v;
      default: return String(v).trim() || undefined;
    }
  };
  return Object.fromEntries(fields.map((field) => [field.key, clean(field, value[field.key])]).filter(([, v]) => v !== undefined));
}
