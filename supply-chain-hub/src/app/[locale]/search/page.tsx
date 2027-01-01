import Link from "next/link";
import { SearchBox } from "@/components/search-box";
import { CardGrid, Empty, ItemCard, ItemRow, one, PageHeader, Pagination, Section, Select, withParams } from "@/components/ui";
import { KINDS } from "@/content/schema";
import { db } from "@/lib/db";
import { href, KIND_NAMES, translator } from "@/lib/i18n";
import { getCards, getCategories, getLinks, popularSearches } from "@/lib/items";
import { type PageProps, titled } from "@/lib/page";
import { abbreviationSenses, countSearch, search } from "@/lib/search";

const SIZE = 24;
export const generateMetadata = titled("search");
export default async function Search({ params, searchParams }: PageProps) {
  const { locale } = await params, s = await searchParams, tr = translator(locale);
  const q = (one(s.q) ?? "").trim().slice(0, 100), kind = KINDS.find((k) => k === one(s.kind)), category = one(s.category), page = Math.max(1, Math.floor(Number(one(s.page))) || 1);
  const [{ hits, total }, senses, categories, popular] = await Promise.all([search(q, { kind, category, limit: SIZE, offset: (page - 1) * SIZE }), abbreviationSenses(q), getCategories(), popularSearches()]);
  if (hits.length && page === 1 && !kind && !category) await countSearch(q);
  const [cards, top] = await Promise.all([
    getCards([...hits.map((h) => h.slug), ...senses.flatMap((x) => x.termSlug ?? [])]),
    hits[0] && page === 1 ? db.knowledgeItem.findUnique({ where: { slug: hits[0].slug }, select: { id: true } }) : null,
  ]);
  const shown = new Set(hits.map((h) => h.slug));
  const related = top ? (await getLinks(top.id)).filter((l) => !shown.has(l.slug)).slice(0, 6) : [];
  const words = (list: string[]) => <div className="flex flex-wrap gap-2">{list.map((w) => <Link key={w} className="btn" href={`?q=${encodeURIComponent(w)}`}>{w}</Link>)}</div>;
  return (
    <>
      <PageHeader locale={locale} crumbs={[[tr("search")]]} title={q ? <>“{q}”</> : tr("search")} intro={q && `${total} ${tr("results")}`} />
      <div className="mb-4"><SearchBox key={q} locale={locale} big initial={q} /></div>
      {q && <form className="mb-6 flex flex-wrap items-end gap-3"><input type="hidden" name="q" value={q} />
        <Select name="kind" label={tr("contentType")} value={kind} all={tr("allKinds")} options={KINDS.map((k) => [k, KIND_NAMES[k][locale]])} /><Select name="category" label={tr("category")} value={category} all={tr("allCategories")} options={categories.map((c) => [c.id, locale === "tr" ? c.nameTr : c.nameEn])} /><button className="btn btn-main">{tr("apply")}</button></form>}
      {senses.length > 0 && <section className="card mb-6 p-5"><h2 className="font-semibold">{q.toUpperCase()}: {tr("abbrMeanings")}</h2><ul className="mt-2 grid gap-2 sm:grid-cols-2">{senses.map((x) => { const c = x.termSlug ? cards.get(x.termSlug) : undefined; return <li key={x.id}>{c ? <Link className="link font-medium" href={href(locale, c)}>{x.expansionEn}</Link> : <span className="font-medium">{x.expansionEn}</span>}{locale === "tr" && <span className="text-accent"> {x.expansionTr}</span>}<span className="block text-sm text-soft">{locale === "tr" ? x.sectorTr : x.sectorEn}</span></li>; })}</ul></section>}
      {hits.length ? <><CardGrid>{hits.flatMap((h) => cards.get(h.slug) ?? []).map((i) => <ItemCard key={i.slug} item={i} locale={locale} showKind />)}</CardGrid>
        <Pagination page={page} pages={Math.ceil(total / SIZE)} locale={locale} link={(p) => withParams(`/${locale}/search`, { q, kind, category, page: p })} />
        {related.length > 0 && <div className="mt-8"><Section title={tr("relatedSuggestions")}><div className="card grid gap-x-8 p-4 sm:grid-cols-2 lg:grid-cols-3">{related.map((l) => <ItemRow key={l.slug} item={l} locale={locale} />)}</div></Section></div>}</>
        : q ? <Empty><p>{tr("noResults")} “{q}”</p><p className="text-sm">{tr("noResultsHelp")}</p></Empty> : null}
      {!hits.length && popular.length > 0 && <div className="mt-8"><Section title={tr("popularSearches")}>{words(popular)}</Section></div>}
    </>
  );
}
