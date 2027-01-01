import { PageHeader, Section } from "@/components/ui";
import { db } from "@/lib/db";
import { STATUS_NAMES, translator } from "@/lib/i18n";
import { totals } from "@/lib/items";
import { type PageProps, titled } from "@/lib/page";
import type { L } from "@/lib/text";

const TYPES: Record<string, L> = { standard: { en: "Standard", tr: "Standart" }, framework: { en: "Framework", tr: "Çerçeve" }, certification: { en: "Certification", tr: "Sertifika" }, publication: { en: "Publication", tr: "Yayın" } };
export const generateMetadata = titled("standards");
export default async function Standards({ params }: PageProps) {
  const { locale } = await params, tr = translator(locale);
  const [organizations, sources, counts] = await Promise.all([
    db.organization.findMany({ orderBy: { position: "asc" } }),
    db.source.findMany({ orderBy: { publisher: "asc" }, include: { _count: { select: { citations: { where: { item: { publishState: "PUBLISHED" } } } } } } }), totals(),
  ]);
  return (
    <>
      <PageHeader locale={locale} crumbs={[[tr("standards")]]} title={tr("standards")} />
      <div className="space-y-8">
        <div className="grid gap-4 md:grid-cols-2">
          <section className="card p-5"><h2 className="font-semibold">{tr("standardVsPractice")}</h2><p className="mt-2 text-sm">{tr("standardVsPracticeText")}</p></section>
          <section className="card p-5"><h2 className="font-semibold">{tr("statusTitle")}</h2><dl className="mt-2 grid grid-cols-3 gap-2">{(["VERIFIED", "SOURCE_PENDING", "DRAFT"] as const).map((s) => <div key={s}><dt className="text-sm text-soft">{STATUS_NAMES[s][locale]}</dt><dd className="text-2xl font-semibold tabular-nums">{counts.status(s)}</dd></div>)}</dl><p className="mt-2 text-sm text-soft">{tr("statusText")}</p></section>
        </div>
        <Section title={tr("organizations")}><div className="grid gap-3 md:grid-cols-2">{organizations.map((o) => (
          <section key={o.id} className="card p-5"><h3 className="font-semibold"><a className="link" href={o.url} target="_blank" rel="noopener noreferrer">{locale === "tr" ? o.nameTr : o.name}</a></h3><p className="mt-1 text-sm">{locale === "tr" ? o.aboutTr : o.aboutEn}</p>
            <dl className="mt-3 space-y-2 text-sm">{(o.frameworks as unknown as { name: string; type: string; text: L }[]).map((f) => <div key={f.name}><dt className="font-medium">{f.name} <span className="font-normal text-soft">({TYPES[f.type]?.[locale]})</span></dt><dd className="text-soft">{f.text[locale]}</dd></div>)}</dl></section>))}</div></Section>
        <Section title={tr("sources")}><div className="card overflow-x-auto"><table className="w-full min-w-[46rem] text-left text-sm"><thead><tr className="border-b bg-sunken">{[tr("sources"), tr("publisher"), tr("published"), tr("supports"), tr("citedBy")].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
          <tbody>{sources.map((s) => <tr key={s.id} className="border-b align-top last:border-0"><td className="px-4 py-2.5"><a className="link" href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></td><td className="px-4 py-2.5">{s.publisher}</td><td className="px-4 py-2.5 text-soft">{s.published ?? tr("notDated")}</td><td className="px-4 py-2.5">{locale === "tr" ? s.supportsTr : s.supportsEn}</td><td className="px-4 py-2.5 tabular-nums">{s._count.citations}</td></tr>)}</tbody></table></div></Section>
      </div>
    </>
  );
}
