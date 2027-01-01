import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ComparePicker } from "@/components/pickers";
import { Bullets, CardGrid, ItemCard, one, PageHeader, Pagination, withParams } from "@/components/ui";
import { db } from "@/lib/db";
import { href, INDUSTRY_NAMES, KIND_NAMES, translator } from "@/lib/i18n";
import { listItems } from "@/lib/items";
import { type PageProps, titled } from "@/lib/page";
import type { L } from "@/lib/text";

export const generateMetadata = titled("compare");
export default async function Compare({ params, searchParams }: PageProps) {
  const { locale } = await params, q = await searchParams, tr = translator(locale);
  const find = (slug?: string) => slug ? db.knowledgeItem.findFirst({ where: { slug, publishState: "PUBLISHED" }, include: { category: true, term: true, kpi: true } }) : null;
  const [{ items, page, pages }, a, b] = await Promise.all([listItems({ kind: "COMPARISON", size: 60, page: Number(one(q.page)) || 1 }), find(one(q.a)), find(one(q.b))]);
  const ready = a && b && (await db.comparisonDetail.findFirst({ where: { OR: [{ leftId: a.id, rightId: b.id }, { leftId: b.id, rightId: a.id }], item: { publishState: "PUBLISHED" } }, include: { item: { select: { slug: true, kind: true, nameEn: true } } } }));
  const sides = a && b ? [a, b] : [];
  type Side = (typeof sides)[number];
  const text = (v: unknown) => (v as L | null)?.[locale];
  const rows: [string, (s: Side) => React.ReactNode][] = [
    [tr("definition"), (s) => (locale === "tr" ? s.definitionTr : s.definitionEn)], [tr("category"), (s) => `${KIND_NAMES[s.kind][locale]}, ${locale === "tr" ? s.category.nameTr : s.category.nameEn}`],
    [tr("operation"), (s) => text(s.term?.operation)], [tr("principle"), (s) => text(s.term?.principle)], [tr("purpose"), (s) => text(s.term?.purpose)], [tr("example"), (s) => text(s.term?.example) ?? text(s.kpi?.reading)],
    [tr("pros"), (s) => s.term?.pros && <Bullets items={s.term.pros as unknown as L[]} locale={locale} />], [tr("cons"), (s) => s.term?.cons && <Bullets items={s.term.cons as unknown as L[]} locale={locale} />],
    [tr("usage"), (s) => s.industries.map((i) => INDUSTRY_NAMES[i]?.[locale] ?? i).join(", ") || null],
  ];
  return (
    <>
      <PageHeader locale={locale} crumbs={[[tr("compare")]]} title={tr("compare")} />
      <ComparePicker key={`${a?.slug}-${b?.slug}`} locale={locale} a={a ? { slug: a.slug, nameEn: a.nameEn } : undefined} b={b ? { slug: b.slug, nameEn: b.nameEn } : undefined} />
      {sides.length === 2 && <section className="mt-4">
        {ready ? <Link href={href(locale, ready.item)} className="card card-link mb-3 flex items-center justify-between !border-accent bg-accent-soft p-4"><span><span className="block text-sm">{tr("readyCompare")}</span><strong>{ready.item.nameEn}</strong></span><ArrowRight className="size-5" aria-hidden /></Link> : <p className="mb-3 text-sm text-soft">{tr("freeCompareNote")}</p>}
        <div className="card overflow-x-auto"><table className="w-full min-w-[40rem] table-fixed text-left"><thead><tr className="border-b bg-sunken"><th className="w-36 px-4 py-3" />{sides.map((s, i) => <th key={i} className="px-4 py-3"><Link className="link" href={href(locale, s)}>{s.nameEn}</Link><span className="block text-sm font-normal text-soft">{s.nameTr}</span></th>)}</tr></thead>
          <tbody>{rows.filter(([, cell]) => sides.some((s) => cell(s))).map(([name, cell]) => <tr key={name} className="border-b align-top last:border-0"><th scope="row" className="px-4 py-3 font-medium text-soft">{name}</th>{sides.map((s, i) => <td key={i} className="px-4 py-3">{cell(s) || "–"}</td>)}</tr>)}</tbody></table></div></section>}
      <div className="mt-8"><CardGrid>{items.map((i) => <ItemCard key={i.slug} item={i} locale={locale} />)}</CardGrid></div>
      <Pagination page={page} pages={pages} locale={locale} link={(p) => withParams(`/${locale}/compare`, { page: p })} />
    </>
  );
}
