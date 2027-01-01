import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { one, PageHeader } from "@/components/ui";
import { INDUSTRIES } from "@/content/schema";
import { formatDate, href, INDUSTRY_NAMES, type Key, translator } from "@/lib/i18n";
import { daily, dayKey } from "@/lib/items";
import { type PageProps, titled } from "@/lib/page";
import type { L } from "@/lib/text";

export const generateMetadata = titled("daily");
export default async function Daily({ params, searchParams }: PageProps) {
  const { locale } = await params, tr = translator(locale), today = dayKey();
  const asked = one((await searchParams).day) ?? "";
  // Only real past dates; anything else falls back to today.
  const day = /^20\d\d-\d\d-\d\d$/.test(asked) && !Number.isNaN(Date.parse(asked)) && asked <= today ? asked : today;
  const shift = (n: number) => new Date(Date.parse(`${day}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
  const d = await daily(day, INDUSTRIES.filter((i) => i !== "cross-industry"));
  const card = (title: string, c: typeof d.term) => c && (
    <Link key={title} href={href(locale, c)} className="card card-link block p-5"><h2 className="text-sm text-soft">{title}</h2><p className="mt-1 text-lg font-semibold">{c.nameEn}</p><p className="text-sm text-accent">{c.nameTr}</p><p className="mt-2">{locale === "tr" ? c.definitionTr : c.definitionEn}</p>{c.term?.example ? <p className="mt-2 border-l-2 border-accent pl-3 text-sm text-soft">{(c.term.example as unknown as L)[locale]}</p> : null}</Link>
  );
  const rows: [Key, typeof d.term][] = [["dayTerm", d.term], ["dayKpi", d.kpi], ["dayConcept", d.concept], ["dayMethod", d.method], ["dayEquipment", d.equipment]];
  return (
    <>
      <PageHeader locale={locale} crumbs={[[tr("daily")]]} title={formatDate(locale, new Date(`${day}T12:00:00Z`))} intro={tr("dayNav")}>
        <div className="flex gap-2"><Link className="btn" href={`?day=${shift(-1)}`}><ArrowLeft className="size-4" aria-hidden />{tr("previous")}</Link>{day < today && <><Link className="btn" href={`?day=${shift(1)}`}>{tr("next")}<ArrowRight className="size-4" aria-hidden /></Link><Link className="btn" href={`/${locale}/daily`}>{tr("today")}</Link></>}</div></PageHeader>
      <div className="grid gap-3 md:grid-cols-2">{rows.map(([key, c]) => card(tr(key), c))}{card(`${tr("daySector")}: ${INDUSTRY_NAMES[d.sector]![locale]}`, d.sectorItem)}</div>
    </>
  );
}
