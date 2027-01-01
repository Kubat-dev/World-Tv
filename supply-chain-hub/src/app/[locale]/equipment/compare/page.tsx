import Link from "next/link";
import { EquipmentDrawing } from "@/components/equipment-drawing";
import { EquipmentPicker } from "@/components/pickers";
import { Bullets, Empty, one, PageHeader } from "@/components/ui";
import { db } from "@/lib/db";
import { SPEC_NAMES, translator } from "@/lib/i18n";
import { type PageProps, titled } from "@/lib/page";
import type { L } from "@/lib/text";

export const generateMetadata = titled("compareEquipment");
export default async function CompareEquipment({ params, searchParams }: PageProps) {
  const { locale } = await params, tr = translator(locale);
  const all = await db.equipmentDetail.findMany({ where: { item: { publishState: "PUBLISHED" } }, include: { item: { include: { term: true } } }, orderBy: { item: { nameEn: "asc" } } });
  const asked = [...new Set((one((await searchParams).items) ?? "").split(","))];
  const chosen = asked.flatMap((s) => all.filter((e) => e.item.slug === s)).slice(0, 4);
  const row = (name: string, cell: (e: (typeof chosen)[number]) => React.ReactNode) => <tr key={name} className="border-b align-top last:border-0"><th scope="row" className="px-4 py-3 text-left font-medium text-soft">{name}</th>{chosen.map((e) => <td key={e.itemId} className="px-4 py-3">{cell(e)}</td>)}</tr>;
  return (
    <>
      <PageHeader locale={locale} crumbs={[[tr("equipment"), "equipment"], [tr("compareEquipment")]]} title={tr("compareEquipment")} intro={tr("specsNote")} />
      <EquipmentPicker locale={locale} items={all.map((e) => ({ slug: e.item.slug, nameEn: e.item.nameEn }))} initial={chosen.map((e) => e.item.slug)} />
      {chosen.length < 2 ? <Empty>{tr("pickTwo")}</Empty> : (
        <div className="card overflow-x-auto"><table className="w-full table-fixed" style={{ minWidth: 160 + chosen.length * 230 }}>
          <thead><tr className="border-b"><td className="w-40" />{chosen.map((e) => <th key={e.itemId} scope="col" className="px-4 py-3 text-left align-bottom"><EquipmentDrawing name={e.drawing} title={`${e.item.nameEn}: ${tr("schematic")}`} /><Link className="link" href={`/${locale}/terms/${e.item.slug}`}>{e.item.nameEn}</Link><span className="block text-sm font-normal text-soft">{e.item.nameTr}</span></th>)}</tr></thead>
          <tbody>{Object.entries(SPEC_NAMES).map(([k, n]) => row(n[locale], (e) => ((e.specs as unknown as Record<string, L>)[k] ?? (k === "purpose" ? (e.item.term?.purpose as unknown as L | null) : null))?.[locale] ?? "–"))}
            {row(tr("pros"), (e) => <Bullets items={(e.item.term?.pros ?? []) as unknown as L[]} locale={locale} />)}{row(tr("cons"), (e) => <Bullets items={(e.item.term?.cons ?? []) as unknown as L[]} locale={locale} />)}</tbody></table></div>
      )}
    </>
  );
}
