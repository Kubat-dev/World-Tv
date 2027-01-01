import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryIcon, ItemRow, PageHeader, Section } from "@/components/ui";
import { KIND_NAMES, translator } from "@/lib/i18n";
import { getCategories, listItems } from "@/lib/items";
import type { PageProps } from "@/lib/page";

const SHOWN = 24;
export async function generateMetadata({ params }: PageProps<{ id: string }>): Promise<Metadata> {
  const { locale, id } = await params, c = (await getCategories()).find((x) => x.id === id);
  return c ? { title: locale === "tr" ? c.nameTr : c.nameEn } : {};
}
export default async function Category({ params }: PageProps<{ id: string }>) {
  const { locale, id } = await params, tr = translator(locale);
  const c = (await getCategories()).find((x) => x.id === id);
  if (!c) notFound();
  const name = locale === "tr" ? c.nameTr : c.nameEn;
  const groups = await Promise.all(c.subcategories.map(async (s) => ({ ...s, list: await listItems({ category: c.id, sub: s.id, size: SHOWN }) })));
  return (
    <>
      <PageHeader locale={locale} crumbs={[[tr("categories"), "categories"], [name]]} title={<span className="flex items-center gap-3"><CategoryIcon name={c.icon} className="size-7 text-accent" />{name}</span>} intro={locale === "tr" ? c.descriptionTr : c.descriptionEn} />
      <div className="space-y-8">{groups.filter((g) => g.list.total).map((g) => (
        <Section key={g.id} id={g.id} title={locale === "tr" ? g.nameTr : g.nameEn} action={<span className="text-sm text-soft">{g.list.total} {tr("entries")}</span>}>
          <div className="card grid gap-x-8 p-4 sm:grid-cols-2 lg:grid-cols-3">{g.list.items.map((i) => <ItemRow key={i.slug} item={i} locale={locale} note={i.kind === "TERM" ? undefined : KIND_NAMES[i.kind][locale]} />)}</div>
          {g.list.total > SHOWN && <Link className="link mt-2 inline-block text-sm" href={`/${locale}/terms?category=${c.id}&sub=${g.id}`}>{tr("seeAll")}</Link>}
        </Section>))}</div>
    </>
  );
}
