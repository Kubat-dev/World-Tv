import Link from "next/link";
import { CardGrid, Empty, ItemCard, one, PageHeader, Pagination, Select, withParams } from "@/components/ui";
import { INDUSTRY_NAMES, STATUS_NAMES, translator } from "@/lib/i18n";
import { getCategories, listItems, type ListOptions } from "@/lib/items";
import { type PageProps, titled } from "@/lib/page";

export const generateMetadata = titled("terms");
export default async function Terms({ params, searchParams }: PageProps) {
  const { locale } = await params, q = await searchParams;
  const tr = translator(locale), base = `/${locale}/terms`;
  const f = { category: one(q.category), sub: one(q.sub), industry: one(q.industry), status: one(q.status), letter: one(q.letter), sort: one(q.sort) };
  const categories = await getCategories();
  const chosen = categories.find((c) => c.id === f.category);
  // A subcategory from another category would always give an empty list.
  const sub = chosen?.subcategories.some((s) => s.id === f.sub) ? f.sub : undefined;
  const { items, total, page, pages } = await listItems({ ...f, sub, sort: f.sort as ListOptions["sort"], kind: "TERM", page: Number(one(q.page)) || 1 });
  const keep = { ...f, sub };
  return (
    <>
      <PageHeader locale={locale} crumbs={[[tr("terms")]]} title={tr("terms")} intro={`${total} ${tr("entries")}`} />
      <form className="card mb-4 flex flex-wrap items-end gap-3 p-4">
        <Select name="category" label={tr("category")} value={f.category} all={tr("allCategories")} options={categories.map((c) => [c.id, locale === "tr" ? c.nameTr : c.nameEn])} />
        {chosen && <Select name="sub" label={tr("subcategory")} value={sub} all={tr("allSubs")} options={chosen.subcategories.map((s) => [s.id, locale === "tr" ? s.nameTr : s.nameEn])} />}
        <Select name="industry" label={tr("industry")} value={f.industry} all={tr("allIndustries")} options={Object.entries(INDUSTRY_NAMES).map(([k, n]) => [k, n[locale]])} />
        <Select name="status" label={tr("status")} value={f.status} all={tr("allStatuses")} options={Object.entries(STATUS_NAMES).map(([k, n]) => [k, n[locale]])} />
        <Select name="sort" label={tr("sort")} value={f.sort ?? "name"} options={[["name", tr("sortName")], ["new", tr("sortNew")], ["views", tr("sortViews")]]} />
        {f.letter && <input type="hidden" name="letter" value={f.letter} />}
        <button className="btn btn-main">{tr("apply")}</button><Link className="btn" href={base}>{tr("reset")}</Link>
      </form>
      <nav aria-label="A–Z" className="mb-5 flex flex-wrap gap-0.5">{[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((l) => <Link key={l} href={withParams(base, { ...keep, letter: f.letter === l ? undefined : l })} aria-current={f.letter === l || undefined} className="grid size-8 place-items-center rounded text-sm font-medium hover:bg-sunken aria-[current]:bg-accent aria-[current]:text-on-accent">{l}</Link>)}</nav>
      {items.length ? <CardGrid>{items.map((i) => <ItemCard key={i.slug} item={i} locale={locale} />)}</CardGrid> : <Empty>{tr("nothingHere")}</Empty>}
      <Pagination page={page} pages={pages} locale={locale} link={(p) => withParams(base, { ...keep, page: p })} />
    </>
  );
}
