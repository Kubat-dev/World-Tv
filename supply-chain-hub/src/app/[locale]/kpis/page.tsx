import Link from "next/link";
import { Empty, ItemCard, CardGrid, one, PageHeader, Pagination, withParams } from "@/components/ui";
import { KPI_GROUPS } from "@/content/schema";
import { KPI_GROUP_NAMES, translator } from "@/lib/i18n";
import { listItems } from "@/lib/items";
import { type PageProps, titled } from "@/lib/page";

export const generateMetadata = titled("kpis");
export default async function Kpis({ params, searchParams }: PageProps) {
  const { locale } = await params, q = await searchParams, tr = translator(locale), base = `/${locale}/kpis`;
  const group = KPI_GROUPS.find((g) => g === one(q.group));
  const { items, total, page, pages } = await listItems({ kind: "KPI", group, page: Number(one(q.page)) || 1 });
  return (
    <>
      <PageHeader locale={locale} crumbs={[[tr("kpis")]]} title={tr("kpis")} intro={`${total} ${tr("entries")}`} />
      <nav aria-label={tr("group")} className="mb-5 flex flex-wrap gap-2">{[undefined, ...KPI_GROUPS].map((g) => <Link key={g ?? "all"} href={withParams(base, { group: g })} aria-current={g === group || undefined} className="btn aria-[current]:border-accent aria-[current]:bg-accent aria-[current]:text-on-accent">{g ? KPI_GROUP_NAMES[g]![locale] : tr("allGroups")}</Link>)}</nav>
      {items.length ? <CardGrid>{items.map((i) => <ItemCard key={i.slug} item={i} locale={locale} />)}</CardGrid> : <Empty>{tr("nothingHere")}</Empty>}
      <Pagination page={page} pages={pages} locale={locale} link={(p) => withParams(base, { group, page: p })} />
    </>
  );
}
