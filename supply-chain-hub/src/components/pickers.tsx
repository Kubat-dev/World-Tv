"use client";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { translator } from "@/lib/i18n";
import type { Locale } from "@/lib/text";
import { SearchBox } from "./search-box";

interface Picked { slug: string; nameEn: string }
/** Chooses two entries and opens them side by side. */
export function ComparePicker({ locale, a, b }: { locale: Locale; a?: Picked; b?: Picked }) {
  const tr = translator(locale), router = useRouter();
  const [pair, setPair] = useState<(Picked | undefined)[]>([a, b]);
  const set = (i: number, item?: Picked) => {
    const next = pair.map((p, n) => (n === i ? item : p));
    setPair(next);
    if (next[0] && next[1]) router.push(`/${locale}/compare?a=${next[0].slug}&b=${next[1].slug}`, { scroll: false });
  };
  return (
    <div className="card p-5"><h2 className="font-semibold">{tr("freeCompare")}</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">{pair.map((p, i) => <div key={i}><span className="label">{tr(i ? "second" : "first")}</span>
        {p ? <span className="field flex items-center justify-between">{p.nameEn}<button aria-label={`${tr("remove")}: ${p.nameEn}`} className="p-1" onClick={() => set(i)}><X className="size-4" /></button></span>
          : <SearchBox locale={locale} placeholder={tr("choose")} label={tr(i ? "second" : "first")} onPick={(h) => set(i, { slug: h.slug, nameEn: h.nameEn })} />}</div>)}</div></div>
  );
}

/** Ticks up to four machines and opens the comparison table. */
export function EquipmentPicker({ locale, items, initial }: { locale: Locale; items: Picked[]; initial: string[] }) {
  const tr = translator(locale), router = useRouter();
  const [chosen, setChosen] = useState(initial);
  const flip = (slug: string) => {
    const next = chosen.includes(slug) ? chosen.filter((s) => s !== slug) : [...chosen, slug];
    setChosen(next);
    router.replace(`/${locale}/equipment/compare?items=${next.join(",")}`, { scroll: false });
  };
  return (
    <fieldset className="card mb-6 p-4"><legend className="sr-only">{tr("compareEquipment")}</legend><p className="mb-3 text-sm text-soft">{tr("pickTwo")}</p>
      <div className="flex flex-wrap gap-2">{items.map((i) => { const on = chosen.includes(i.slug); return <label key={i.slug} className={`btn has-focus-visible:outline-2 has-focus-visible:outline-accent ${on ? "!border-accent bg-accent-soft" : ""} ${!on && chosen.length >= 4 ? "opacity-50" : "cursor-pointer"}`}><input type="checkbox" className="accent-accent" checked={on} disabled={!on && chosen.length >= 4} onChange={() => flip(i.slug)} />{i.nameEn}</label>; })}</div></fieldset>
  );
}
