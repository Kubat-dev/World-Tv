import { CardGrid, ItemCard, one, PageHeader, Pagination, withParams } from "@/components/ui";
import { translator } from "@/lib/i18n";
import { listItems } from "@/lib/items";
import { type PageProps, titled } from "@/lib/page";

export const generateMetadata = titled("processes");
export default async function Processes({ params, searchParams }: PageProps) {
  const { locale } = await params, tr = translator(locale);
  const { items, total, page, pages } = await listItems({ kind: "PROCESS", size: 36, page: Number(one((await searchParams).page)) || 1 });
  return (
    <>
      <PageHeader locale={locale} crumbs={[[tr("processes")]]} title={tr("processes")} intro={`${total} ${tr("entries")}`} />
      <CardGrid>{items.map((i) => <ItemCard key={i.slug} item={i} locale={locale} />)}</CardGrid>
      <Pagination page={page} pages={pages} locale={locale} link={(p) => withParams(`/${locale}/processes`, { page: p })} />
    </>
  );
}
