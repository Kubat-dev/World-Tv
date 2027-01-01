import { ArrowRight, GraduationCap, Network } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { RecentList } from "@/components/personal";
import { SearchBox } from "@/components/search-box";
import { CategoryIcon, ItemRow, Section } from "@/components/ui";
import { INDUSTRIES } from "@/content/schema";
import { href, translator } from "@/lib/i18n";
import { type Card, daily, dayKey, getCards, getCategories, listItems, totals } from "@/lib/items";
import type { PageProps } from "@/lib/page";

const FEATURED = ["warehouse-operations-process", "inbound-logistics-process", "outbound-logistics-process", "retail-replenishment-process", "transportation-process", "operational-excellence-process"];

export default async function Dashboard({ params }: PageProps) {
  const { locale } = await params;
  const tr = translator(locale), to = (p: string) => `/${locale}/${p}`;
  const [counts, categories, popular, fresh, day, featured, methods] = await Promise.all([
    totals(), getCategories(), listItems({ kind: "TERM", sort: "views", size: 6 }), listItems({ kind: "TERM", sort: "new", size: 6 }),
    daily(dayKey(), INDUSTRIES.filter((i) => i !== "cross-industry")), getCards(FEATURED), listItems({ kind: "METHOD", sort: "views", size: 8 }),
  ]);
  const numbers: [number, string, string][] = [
    [counts.kind("TERM"), tr("terms"), "terms"], [categories.length, tr("categories"), "categories"], [counts.kind("KPI"), "KPI", "kpis"],
    [counts.kind("PROCESS"), locale === "tr" ? "Süreç" : "Processes", "processes"], [counts.kind("COMPARISON"), tr("compare"), "compare"], [counts.equipment, locale === "tr" ? "Ekipman" : "Equipment", "equipment"],
  ];
  const more = (path: string) => <Link className="link text-sm" href={to(path)}>{tr("seeAll")}</Link>;
  const today = (title: string, c: Card | null) => c && (
    <Link href={href(locale, c)} className="card card-link block p-5"><span className="text-sm text-soft">{title}</span><span className="mt-1 block text-lg font-semibold">{c.nameEn}</span><span className="block text-sm text-accent">{c.nameTr}</span><span className="mt-2 block text-sm">{locale === "tr" ? c.definitionTr : c.definitionEn}</span></Link>
  );
  return (
    <div className="space-y-10">
      <section className="relative rounded-2xl bg-navy px-5 py-9 text-white sm:px-10 sm:py-12">
        <div aria-hidden className="absolute inset-0 overflow-hidden rounded-2xl"><Logo className="absolute -right-16 -top-16 size-96 opacity-10" /></div>
        <div className="relative max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{tr("slogan")}</h1>
          <p className="mt-2 text-[#b9c8d6]">{tr("searchExamples")}</p>
          <div className="mt-5"><SearchBox locale={locale} big /></div>
        </div>
      </section>
      <nav aria-label={tr("navLearn")} className="card grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {numbers.map(([n, label, path]) => <Link key={path} href={to(path)} className="rounded-lg p-4 transition-colors hover:bg-sunken"><span className="block text-2xl font-semibold tabular-nums">{n}</span><span className="text-sm text-soft">{label}</span></Link>)}
      </nav>
      <div className="grid gap-3 md:grid-cols-2">{today(tr("dayTerm"), day.term)}{today(tr("dayKpi"), day.kpi)}</div>
      <div className="grid gap-8 md:grid-cols-3">
        <Section title={tr("popularTerms")} action={more("terms?sort=views")}>{popular.items.map((i) => <ItemRow key={i.slug} item={i} locale={locale} />)}</Section>
        <Section title={tr("newTerms")} action={more("terms?sort=new")}>{fresh.items.map((i) => <ItemRow key={i.slug} item={i} locale={locale} />)}</Section>
        <Section title={tr("recentlyViewed")} action={more("favorites")}><RecentList locale={locale} /></Section>
      </div>
      <Section title={tr("discover")} action={more("categories")}>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{categories.map((c) => (
          <Link key={c.id} href={to(`categories/${c.id}`)} className="card card-link flex items-center gap-3 p-3"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent"><CategoryIcon name={c.icon} className="size-5" /></span><span className="min-w-0 flex-1 font-medium leading-snug">{locale === "tr" ? c.nameTr : c.nameEn}</span><span className="text-sm tabular-nums text-soft">{c.count}</span></Link>))}</div>
      </Section>
      <div className="grid gap-8 md:grid-cols-2">
        <Section title={tr("featuredProcesses")} action={more("processes")}>{FEATURED.flatMap((s) => featured.get(s) ?? []).map((i) => <ItemRow key={i.slug} item={i} locale={locale} />)}</Section>
        <Section title={tr("opexTools")} action={more("excellence")}><div className="flex flex-wrap gap-2">{methods.items.map((m) => <Link key={m.slug} className="btn" href={href(locale, m)}>{m.nameEn}</Link>)}</div>
          <div className="mt-6 space-y-3">
            <Link href={to("learn")} className="card card-link flex items-center gap-4 p-4"><GraduationCap className="size-6 shrink-0 text-accent" aria-hidden /><span className="flex-1"><strong className="block font-semibold">{tr("learn")}</strong><span className="text-sm text-soft">{tr("learnTeaser")}</span></span><ArrowRight className="size-4" aria-hidden /></Link>
            <Link href={to("graph")} className="card card-link flex items-center gap-4 p-4"><Network className="size-6 shrink-0 text-accent" aria-hidden /><span className="flex-1"><strong className="block font-semibold">{tr("graph")}</strong><span className="text-sm text-soft">{tr("graphTeaser")}</span></span><ArrowRight className="size-4" aria-hidden /></Link>
          </div></Section>
      </div>
    </div>
  );
}
