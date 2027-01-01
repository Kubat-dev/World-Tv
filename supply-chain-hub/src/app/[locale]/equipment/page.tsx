import { ArrowLeftRight } from "lucide-react";
import Link from "next/link";
import { EquipmentDrawing } from "@/components/equipment-drawing";
import { PageHeader, Section, StatusBadge } from "@/components/ui";
import { db } from "@/lib/db";
import { EQUIPMENT_GROUP_NAMES, translator } from "@/lib/i18n";
import { CARD } from "@/lib/items";
import { type PageProps, titled } from "@/lib/page";

export const generateMetadata = titled("equipment");
export default async function Equipment({ params }: PageProps) {
  const { locale } = await params, tr = translator(locale);
  const all = await db.equipmentDetail.findMany({ where: { item: { publishState: "PUBLISHED" } }, include: { item: { select: CARD } }, orderBy: { item: { nameEn: "asc" } } });
  const groups = Object.entries(EQUIPMENT_GROUP_NAMES).map(([id, name]) => ({ id, name, items: all.filter((e) => e.group === id) })).filter((g) => g.items.length);
  return (
    <>
      <PageHeader locale={locale} crumbs={[[tr("equipment")]]} title={tr("equipment")} intro={`${all.length} ${tr("entries")}. ${tr("schematic")}.`}><Link className="btn btn-main" href={`/${locale}/equipment/compare?items=reach-truck,counterbalance-forklift,vna-truck`}><ArrowLeftRight className="size-4" aria-hidden />{tr("compareEquipment")}</Link></PageHeader>
      <div className="space-y-8">{groups.map((g) => <Section key={g.id} id={g.id} title={g.name[locale]}><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{g.items.map(({ item, drawing }) => (
        <Link key={item.slug} href={`/${locale}/terms/${item.slug}`} className="card card-link flex flex-col p-4"><EquipmentDrawing name={drawing} title={item.nameEn} /><span className="mt-3 font-semibold">{item.nameEn}</span><span className="text-sm text-accent">{item.nameTr}</span><span className="mt-1 line-clamp-2 text-sm text-soft">{locale === "tr" ? item.definitionTr : item.definitionEn}</span><span className="mt-auto pt-3"><StatusBadge status={item.verification} locale={locale} /></span></Link>))}</div></Section>)}</div>
    </>
  );
}
