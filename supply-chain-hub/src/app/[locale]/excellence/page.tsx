import { CardGrid, ItemCard, one, PageHeader, Pagination, withParams } from "@/components/ui";
import { translator } from "@/lib/i18n";
import { listItems } from "@/lib/items";
import { type PageProps, titled } from "@/lib/page";

export const generateMetadata = titled("excellence");
export default async function Excellence({ params, searchParams }: PageProps) {
  const { locale } = await params, tr = translator(locale);
  const { items, total, page, pages } = await listItems({ kind: "METHOD", size: 36, page: Number(one((await searchParams).page)) || 1 });
  return (
    <>
      <PageHeader locale={locale} crumbs={[[tr("excellence")]]} title={tr("excellence")} intro={`${total} ${tr("entries")}`} />
      <CardGrid>{items.map((i) => <ItemCard key={i.slug} item={i} locale={locale} />)}</CardGrid>
      <Pagination page={page} pages={pages} locale={locale} link={(p) => withParams(`/${locale}/excellence`, { page: p })} />
    </>
  );
}
