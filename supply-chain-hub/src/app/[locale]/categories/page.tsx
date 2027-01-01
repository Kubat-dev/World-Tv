import Link from "next/link";
import { CategoryIcon, PageHeader } from "@/components/ui";
import { translator } from "@/lib/i18n";
import { getCategories } from "@/lib/items";
import { type PageProps, titled } from "@/lib/page";

export const generateMetadata = titled("categories");
export default async function Categories({ params }: PageProps) {
  const { locale } = await params, tr = translator(locale);
  return (
    <>
      <PageHeader locale={locale} crumbs={[[tr("categories")]]} title={tr("categories")} />
      <div className="grid gap-3 md:grid-cols-2">{(await getCategories()).map((c) => (
        <section key={c.id} className="card p-5"><h2 className="text-lg font-semibold"><Link className="flex items-center gap-3 hover:text-accent" href={`/${locale}/categories/${c.id}`}><CategoryIcon name={c.icon} className="size-5 text-accent" />{locale === "tr" ? c.nameTr : c.nameEn}</Link></h2>
          <p className="mt-1 text-sm text-soft">{locale === "tr" ? c.descriptionTr : c.descriptionEn}</p>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">{c.subcategories.map((s) => <Link key={s.id} className="link" href={`/${locale}/categories/${c.id}#${s.id}`}>{locale === "tr" ? s.nameTr : s.nameEn} ({s.count})</Link>)}</p></section>
      ))}</div>
    </>
  );
}
