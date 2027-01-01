/** The detail page of every kind of entry: shared frame, kind-specific middle. */
import { Calculator as CalcIcon, Network } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import type { z } from "zod";
import type * as schema from "@/content/schema";
import type { ItemKind } from "@/generated/prisma/enums";
import { EQUIPMENT_GROUP_NAMES, formatDate, href, INDUSTRY_NAMES, KPI_GROUP_NAMES, LEVEL_NAMES, PATHS, SPEC_NAMES, translator, UNIT_NAMES } from "@/lib/i18n";
import { db } from "@/lib/db";
import { type FullItem, getCards, getIndirect, getItem, getLinks, type Link as ItemLink } from "@/lib/items";
import type { L, Locale } from "@/lib/text";
import { Calculator, type Kpi } from "./calculator";
import { Course } from "./course";
import { EquipmentDrawing } from "./equipment-drawing";
import { FavoriteButton, RecordVisit } from "./personal";
import { ProcessFlow } from "./process-flow";
import { Bullets, ItemRow, PageHeader, Section, StatusBadge } from "./ui";

type Params = { params: Promise<{ locale: Locale; slug: string }> };
type Detail<T extends z.ZodType> = z.infer<T>;
const text = (v: unknown) => v as L | null;
const list = (v: unknown) => (v ?? []) as L[];

/** A note may hold both languages as "English || Türkçe". */
const noteIn = (note: string | null, locale: Locale) => { const parts = note?.split("||").map((p) => p.trim()); return parts?.[1] && locale === "tr" ? parts[1] : parts?.[0]; };

/** `otif / total * 100` with readable names and signs. */
export function readable(expression: string, variables: { id: string; name: L }[], locale: Locale): string {
  const names = new Map(variables.map((v) => [v.id, v.name[locale]]));
  return expression.replace(/[A-Za-z_]\w*|\*|\/|-|<=|>=/g, (m) => names.get(m) ?? { "*": "×", "/": "÷", "-": "−", "<=": "≤", ">=": "≥", sqrt: "√" }[m] ?? m);
}

export function itemPage(kind: ItemKind) {
  return {
    async generateMetadata({ params }: Params): Promise<Metadata> {
      const { locale, slug } = await params;
      const item = await getItem(kind, slug);
      if (!item) return {};
      return {
        title: locale === "tr" && item.nameTr !== item.nameEn ? `${item.nameEn} (${item.nameTr})` : item.nameEn,
        description: locale === "tr" ? item.definitionTr : item.definitionEn,
        alternates: { languages: { tr: href("tr", item), en: href("en", item) } },
      };
    },
    async Page({ params }: Params) {
      const { locale, slug } = await params;
      const item = await getItem(kind, slug);
      if (!item) notFound();
      const links = await getLinks(item.id);
      return <Frame item={item} locale={locale} links={links}><Body item={item} locale={locale} /></Frame>;
    },
  };
}

function Body({ item, locale }: { item: FullItem; locale: Locale }) {
  if (item.term) return <TermBody item={item} locale={locale} />;
  if (item.kpi) return <KpiBody item={item} locale={locale} />;
  if (item.process) return <ProcessBody item={item} locale={locale} />;
  if (item.method) return <MethodBody item={item} locale={locale} />;
  if (item.comparison) return <ComparisonBody item={item} locale={locale} />;
  if (item.course) return <CourseBody item={item} locale={locale} />;
  return null;
}

const SECTION_KEYS: Record<ItemKind, Parameters<ReturnType<typeof translator>>[0]> = { TERM: "terms", KPI: "kpis", PROCESS: "processes", METHOD: "excellence", COMPARISON: "compare", COURSE: "learn" };

async function Frame({ item, locale, links, children }: { item: FullItem; locale: Locale; links: ItemLink[]; children: React.ReactNode }) {
  const tr = translator(locale);
  const def = locale === "tr" ? item.definitionTr : item.definitionEn;
  const cat = locale === "tr" ? item.category.nameTr : item.category.nameEn;
  const sub = item.subcategory && (locale === "tr" ? item.subcategory.nameTr : item.subcategory.nameEn);
  const fact = (label: string, value: React.ReactNode) => <div><dt className="text-sm text-soft">{label}</dt><dd>{value}</dd></div>;
  const wide = item.kind === "COMPARISON" || item.kind === "COURSE";
  return (
    <article>
      <RecordVisit slug={item.slug} />
      <PageHeader locale={locale} crumbs={[[tr(SECTION_KEYS[item.kind]), PATHS[item.kind]], [item.nameEn]]}
        title={<>{item.nameEn}{item.abbreviation && item.abbreviation !== item.nameEn && <span className="ml-2 font-medium text-accent">{item.abbreviation}</span>}</>}
        intro={<><span lang="tr" className="block text-lg text-accent">{item.nameTr}</span><span className="mt-2 flex flex-wrap items-center gap-2"><StatusBadge status={item.verification} locale={locale} /><Link className="link text-sm" href={`/${locale}/categories/${item.categoryId}`}>{cat}</Link></span></>}>
        <div className="flex flex-wrap gap-2"><FavoriteButton slug={item.slug} locale={locale} /><Link className="btn no-print" href={`/${locale}/graph?focus=${item.slug}`}><Network className="size-4" aria-hidden />{tr("showInGraph")}</Link></div>
      </PageHeader>
      <div className={wide ? "space-y-8" : "grid gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]"}>
        <div className="min-w-0 space-y-8">
          <Section title={tr(item.kind === "COMPARISON" ? "keyDifference" : item.kind === "KPI" ? "measures" : "definition")}><p className="max-w-3xl text-[1.05rem]">{def}</p></Section>
          {children}
          {item.kind !== "COURSE" && <Relations item={item} locale={locale} links={links} />}
        </div>
        <aside className={wide ? "grid gap-4 md:grid-cols-2" : "space-y-4"}>
          <div className="card p-4"><h2 className="mb-3 font-semibold">{tr("quickFacts")}</h2>
            <dl className="space-y-3">
              {fact(tr("turkishName"), <span lang="tr">{item.nameTr}</span>)}
              {["TERM", "KPI", "METHOD"].includes(item.kind) && <>{fact(tr("abbreviation"), item.abbreviation ?? <span className="text-soft">{tr("noAbbr")}</span>)}{fact(tr("synonyms"), item.synonyms.length ? item.synonyms.join(", ") : <span className="text-soft">{tr("noSynonyms")}</span>)}</>}
              {fact(tr("category"), <Link className="link" href={`/${locale}/categories/${item.categoryId}`}>{cat}</Link>)}
              {item.subcategory && fact(tr("subcategory"), <Link className="link" href={`/${locale}/terms?category=${item.categoryId}&sub=${item.subcategoryId}`}>{sub}</Link>)}
              {item.kpi && <>{fact(tr("group"), <Link className="link" href={`/${locale}/kpis?group=${item.kpi.group}`}>{KPI_GROUP_NAMES[item.kpi.group]![locale]}</Link>)}{fact(tr("unit"), UNIT_NAMES[item.kpi.unit]![locale])}{fact(tr("direction"), tr(item.kpi.direction === "higher" ? "higherBetter" : item.kpi.direction === "lower" ? "lowerBetter" : "targetBetter"))}</>}
              {item.industries.length > 0 && fact(tr("industries"), item.industries.map((i, n) => <Fragment key={i}>{n > 0 && ", "}<Link className="link" href={`/${locale}/terms?industry=${i}`}>{INDUSTRY_NAMES[i]?.[locale] ?? i}</Link></Fragment>))}
              {fact(tr("updated"), formatDate(locale, item.updatedAt))}
              {fact(tr("version"), item.version)}
            </dl></div>
          <div className="card p-4"><h2 className="font-semibold">{tr("sources")}</h2>
            {item.citations.length ? <><p className="mb-2 text-sm text-soft">{item.verification === "VERIFIED" ? <>{noteIn(item.verificationNote, locale) ?? tr("sourcesChecked")}{item.verifiedAt && <span className="block">{formatDate(locale, item.verifiedAt)}</span>}</> : tr("sourcesPending")}</p>
              <ul className="space-y-2 text-sm">{item.citations.map(({ source }) => <li key={source.id}><a className="link" href={source.url} rel="noopener noreferrer" target="_blank">{source.title}</a><span className="block text-soft">{source.publisher}</span></li>)}</ul></>
              : <p className="mt-1 text-sm text-soft">{tr("noSources")}</p>}</div>
        </aside>
      </div>
    </article>
  );
}

/** Links grouped by what they lead to. Where a term has no direct process, KPI or equipment, the nearest ones are shown and marked. */
async function Relations({ item, locale, links }: { item: FullItem; locale: Locale; links: ItemLink[] }) {
  const tr = translator(locale);
  const confused = links.filter((l) => l.type === "CONFUSED_WITH");
  const rest = links.filter((l) => l.type !== "CONFUSED_WITH");
  const direct = {
    processes: rest.filter((l) => l.kind === "PROCESS"), equipment: rest.filter((l) => l.group), kpis: rest.filter((l) => l.kind === "KPI"),
    terms: rest.filter((l) => l.kind === "TERM" && !l.group), methods: rest.filter((l) => l.kind === "METHOD"),
    comparisons: rest.filter((l) => l.kind === "COMPARISON"), courses: rest.filter((l) => l.kind === "COURSE"),
  };
  const [processes, equipment, kpis] = await Promise.all([
    direct.processes.length || item.kind === "PROCESS" ? [] : getIndirect(item.id, "PROCESS"),
    direct.equipment.length ? [] : getIndirect(item.id, "EQUIPMENT"),
    direct.kpis.length || item.kind === "KPI" ? [] : getIndirect(item.id, "KPI"),
  ]);
  const group = (title: string, rows: ItemLink[], far: ItemLink[] = []) => {
    const all = rows.length ? rows : far;
    if (!all.length) return null;
    return <div className="card p-4" key={title}><h3 className="font-medium">{title}</h3>{!rows.length && <p className="text-xs text-soft">{tr("indirect")}</p>}
      <div className="mt-1">{all.slice(0, 12).map((l) => <ItemRow key={l.slug} item={l} locale={locale} />)}</div></div>;
  };
  return (
    <Section title={tr("links")}>
      <div className="gap-3 sm:columns-2 [&>*]:mb-3 [&>*]:break-inside-avoid">
        {(item.kind === "TERM" || confused.length > 0) && <div className="card p-4"><h3 className="font-medium">{tr("confusedWith")}</h3>{confused.length ? <div className="mt-1">{confused.map((l) => <ItemRow key={l.slug} item={l} locale={locale} />)}</div> : <p className="mt-1 text-sm text-soft">{tr("noConfused")}</p>}</div>}
        {group(tr("relatedTerms"), direct.terms)}{group(tr("relatedProcesses"), direct.processes, processes)}{group(tr("relatedEquipment"), direct.equipment, equipment)}
        {group(tr("relatedKpis"), direct.kpis, kpis)}{group(tr("relatedMethods"), direct.methods)}{group(tr("relatedCompare"), direct.comparisons)}{group(tr("relatedCourses"), direct.courses)}
      </div>
    </Section>
  );
}

function TermBody({ item, locale }: { item: FullItem; locale: Locale }) {
  const tr = translator(locale), d = item.term!, e = item.equipment;
  const part = (title: string, value: unknown) => text(value) && <Section title={title}><p className="max-w-3xl">{text(value)![locale]}</p></Section>;
  const sentence = text(d.sentence);
  return (
    <>
      {e && <div className="card p-5"><EquipmentDrawing name={e.drawing} title={`${item.nameEn}: ${tr("schematic")}`} /><p className="mt-2 text-center text-xs text-soft">{tr("schematic")}</p></div>}
      {part(tr("operation"), d.operation)}{part(tr("principle"), d.principle)}{part(tr("purpose"), d.purpose)}
      <Section title={tr("usage")}><p>{item.industries.map((i) => INDUSTRY_NAMES[i]?.[locale] ?? i).join(", ") || tr("noneYet")}{item.subcategory && `. ${locale === "tr" ? item.category.nameTr : item.category.nameEn}, ${locale === "tr" ? item.subcategory.nameTr : item.subcategory.nameEn}.`}</p></Section>
      {part(tr("example"), d.example)}
      {(d.pros || d.cons) && <div className="grid gap-6 sm:grid-cols-2"><Section title={tr("pros")}><Bullets items={list(d.pros)} locale={locale} /></Section><Section title={tr("cons")}><Bullets items={list(d.cons)} locale={locale} /></Section></div>}
      {e && <Equipment e={e} locale={locale} slug={item.slug} />}
      {sentence && <Section title={tr("sentence")}><blockquote className="border-l-2 border-accent pl-4"><p lang="en" className="text-[1.05rem]">{sentence.en}</p><p lang="tr" className="mt-1 text-soft">{sentence.tr}</p></blockquote></Section>}
    </>
  );
}

function Equipment({ e, locale, slug }: { e: NonNullable<FullItem["equipment"]>; locale: Locale; slug: string }) {
  const tr = translator(locale), specs = e.specs as unknown as Record<string, L>;
  return (
    <>
      <Section title={tr("specs")} action={<Link className="link text-sm" href={`/${locale}/equipment/compare?items=${slug}`}>{tr("compareEquipment")}</Link>}>
        <dl className="card divide-y">{Object.entries(SPEC_NAMES).filter(([k]) => specs[k]).map(([k, n]) => <div key={k} className="grid gap-1 px-4 py-2.5 sm:grid-cols-[11rem_1fr]"><dt className="text-soft">{n[locale]}</dt><dd>{specs[k]![locale]}</dd></div>)}</dl>
        <p className="mt-2 text-sm text-soft">{EQUIPMENT_GROUP_NAMES[e.group]?.[locale]}. {tr("specsNote")}</p></Section>
      <Section title={tr("safety")}><Bullets items={list(e.safety)} locale={locale} /></Section>
    </>
  );
}

function KpiBody({ item, locale }: { item: FullItem; locale: Locale }) {
  const tr = translator(locale);
  const kpi = item.kpi as unknown as Kpi & { improve: L[] };
  return (
    <>
      <Section title={tr("formula")}><p className="card overflow-x-auto p-4 text-lg"><span className="text-accent">{item.abbreviation ?? item.nameEn}</span> = {readable(kpi.expression, kpi.variables, locale)}</p></Section>
      <Section title={tr("calculator")} action={<span className="text-right text-xs text-soft">{tr("copied")}</span>}><Calculator kpi={{ unit: kpi.unit, direction: kpi.direction, expression: kpi.expression, target: kpi.target, reading: kpi.reading, variables: kpi.variables, constraints: kpi.constraints }} locale={locale} /></Section>
      <Section title={tr("howToImprove")}><Bullets items={kpi.improve} locale={locale} /></Section>
    </>
  );
}

async function ProcessBody({ item, locale }: { item: FullItem; locale: Locale }) {
  const tr = translator(locale);
  const d = item.process as unknown as Detail<typeof schema.process>;
  const refs = d.steps.flatMap((s) => s.ref ?? []);
  const cards = await getCards(refs);
  const measured = await db.relation.findMany({
    where: { type: "MEASURED_BY", from: { slug: { in: refs } }, to: { kind: "KPI", publishState: "PUBLISHED" } },
    select: { from: { select: { slug: true } }, to: { select: { slug: true, kind: true, nameEn: true } } },
  });
  const steps = d.steps.map((s) => {
    const card = s.ref ? cards.get(s.ref) : undefined;
    return { name: s.name, text: s.text, link: card && { href: href(locale, card), name: `${card.nameEn}: ${tr("termPage")}` }, kpis: measured.filter((m) => m.from.slug === s.ref).slice(0, 3).map((m) => ({ href: href(locale, m.to), name: m.to.nameEn })) };
  });
  const box = (title: string, items: L[]) => <div className="card p-4"><h3 className="mb-2 font-medium">{title}</h3><Bullets items={items} locale={locale} /></div>;
  return (
    <>
      <Section title={tr("steps")}><ProcessFlow steps={steps} locale={locale} /></Section>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="card p-4"><h3 className="mb-2 font-medium">{tr("owner")}</h3><p>{d.owner[locale]}</p></div>{box(tr("systems"), d.systems)}
        {box(tr("inputs"), d.inputs)}{box(tr("outputs"), d.outputs)}{box(tr("controls"), d.controls)}{box(tr("risks"), d.risks)}
      </div>
      <Section title={tr("opportunities")}><Bullets items={d.opportunities} locale={locale} /></Section>
      <Section title={tr("scenario")}><p className="max-w-3xl border-l-2 border-accent pl-4">{d.scenario[locale]}</p></Section>
    </>
  );
}

function MethodBody({ item, locale }: { item: FullItem; locale: Locale }) {
  const tr = translator(locale), d = item.method as unknown as Detail<typeof schema.method>;
  return (
    <>
      <Section title={tr("purpose")}><p className="max-w-3xl">{d.purpose[locale]}</p></Section>
      <Section title={tr("principles")}><Bullets items={d.principles} locale={locale} /></Section>
      <Section title={tr("howToApply")}><ol className="space-y-2">{d.steps.map((s, i) => <li key={i} className="card flex gap-3 px-4 py-3"><span className="font-semibold tabular-nums text-accent">{i + 1}</span><span>{s[locale]}</span></li>)}</ol></Section>
      {item.slug === "tpm" && <Link className="btn btn-main" href={`/${locale}/kpis/oee`}><CalcIcon className="size-4" aria-hidden />{tr("oeeLink")}</Link>}
      <Section title={tr("scenario")}><p className="max-w-3xl border-l-2 border-accent pl-4">{d.scenario[locale]}</p></Section>
      <div className="grid gap-6 sm:grid-cols-2"><Section title={tr("pros")}><Bullets items={d.pros} locale={locale} /></Section><Section title={tr("limits")}><Bullets items={d.limits} locale={locale} /></Section>
        <Section title={tr("tools")}><Bullets items={d.tools} locale={locale} /></Section><Section title={tr("outcomes")}><Bullets items={d.outcomes} locale={locale} /></Section></div>
      <Section title={tr("history")}><p className="max-w-3xl">{d.history[locale]}</p></Section>
    </>
  );
}

function ComparisonBody({ item, locale }: { item: FullItem; locale: Locale }) {
  const tr = translator(locale), c = item.comparison!;
  const d = c as unknown as Pick<Detail<typeof schema.comparison>, "rows" | "example" | "guidance">;
  const sides = [c.left, c.right];
  const name = (s: typeof c.left) => s.publishState === "PUBLISHED" ? <Link className="link" href={href(locale, s)}>{s.nameEn}</Link> : s.nameEn;
  return (
    <>
      <div className="grid gap-3 md:grid-cols-2">{sides.map((s) => <div key={s.id} className="card p-5"><h2 className="text-lg font-semibold">{name(s)}</h2><p className="text-sm text-accent">{s.nameTr}</p><p className="mt-2">{locale === "tr" ? s.definitionTr : s.definitionEn}</p></div>)}</div>
      <div className="card overflow-x-auto"><table className="w-full min-w-[36rem] text-left"><thead><tr className="border-b bg-sunken"><th className="w-1/5 px-4 py-2.5 font-medium text-soft">{tr("aspect")}</th>{sides.map((s) => <th key={s.id} className="px-4 py-2.5 font-semibold">{s.abbreviation ?? s.nameEn}</th>)}</tr></thead>
        <tbody>{d.rows.map((r, i) => <tr key={i} className="border-b align-top last:border-0"><th scope="row" className="px-4 py-2.5 font-medium text-soft">{r.aspect[locale]}</th><td className="px-4 py-2.5">{r.left[locale]}</td><td className="px-4 py-2.5">{r.right[locale]}</td></tr>)}</tbody></table></div>
      <div className="grid gap-6 md:grid-cols-2"><Section title={tr("example2")}><p>{d.example[locale]}</p></Section><Section title={tr("whenToUse")}><p>{d.guidance[locale]}</p></Section></div>
    </>
  );
}

async function CourseBody({ item, locale }: { item: FullItem; locale: Locale }) {
  const d = item.course as unknown as Detail<typeof schema.course>;
  const cards = await getCards([...d.cards, ...d.lessons.flatMap((l) => l.refs)]);
  const link = (slug: string) => { const c = cards.get(slug); return c ? [{ href: href(locale, c), name: c.nameEn, tr: c.nameTr, text: locale === "tr" ? c.definitionTr : c.definitionEn, slug }] : []; };
  const tr = translator(locale);
  return <><p className="-mt-4 text-soft">{LEVEL_NAMES[d.level]![locale]}, {d.minutes} {tr("minutes")}</p>
    <Course slug={item.slug} locale={locale} lessons={d.lessons.map((l) => ({ title: l.title, body: l.body, links: l.refs.flatMap(link) }))} cards={d.cards.flatMap(link)} quiz={d.quiz} /></>;
}
