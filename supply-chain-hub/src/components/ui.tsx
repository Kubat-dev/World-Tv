import { Boxes, ChartNoAxesCombined, ChevronRight, CircleCheck, CircleDashed, CircleEllipsis, Coins, Cpu, Flag, Forklift, Handshake, Link2, type LucideIcon, RefreshCw, Route, ShieldCheck, Store, Target, Truck, Warehouse } from "lucide-react";
import Link from "next/link";
import type { Verification } from "@/generated/prisma/enums";
import { href, KIND_NAMES, STATUS_NAMES, translator } from "@/lib/i18n";
import type { Card as CardData } from "@/lib/items";
import type { L, Locale } from "@/lib/text";

const ICONS: Record<string, LucideIcon> = {
  link: Link2, truck: Truck, warehouse: Warehouse, forklift: Forklift, boxes: Boxes, store: Store, refresh: RefreshCw, target: Target, chart: ChartNoAxesCombined,
  route: Route, handshake: Handshake, cpu: Cpu, coins: Coins, shield: ShieldCheck, flag: Flag,
};
export const CATEGORY_ICONS = Object.keys(ICONS);
export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Link2;
  return <Icon className={className} aria-hidden />;
}

export function StatusBadge({ status, locale }: { status: Verification | string; locale: Locale }) {
  const s = status as Verification;
  const [Icon, style] = s === "VERIFIED" ? [CircleCheck, "bg-good-soft text-good"] : s === "DRAFT" ? [CircleDashed, "bg-sunken text-soft"] : [CircleEllipsis, "bg-warn-soft text-warn"];
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 text-xs font-medium ${style}`}><Icon className="size-3.5" aria-hidden />{STATUS_NAMES[s][locale]}</span>;
}

export type Crumb = [label: string, path?: string];
export function PageHeader({ locale, crumbs, title, intro, children }: { locale: Locale; crumbs: Crumb[]; title: React.ReactNode; intro?: React.ReactNode; children?: React.ReactNode }) {
  const tr = translator(locale);
  return (
    <header className="mb-6">
      <nav aria-label="Breadcrumb" className="no-print mb-2"><ol className="flex flex-wrap items-center gap-1 text-sm text-soft">
        {([[tr("home"), ""], ...crumbs] as Crumb[]).map(([label, path], i) => (
          <li key={i} className="flex items-center gap-1">{i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
            {path !== undefined ? <Link className="hover:text-ink hover:underline" href={`/${locale}${path && `/${path}`}`}>{label}</Link> : <span aria-current="page">{label}</span>}</li>
        ))}</ol></nav>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-3xl"><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>{intro && <div className="mt-1.5 text-soft">{intro}</div>}</div>
        {children}
      </div>
    </header>
  );
}

export function Section({ title, children, action, id }: { title: React.ReactNode; children: React.ReactNode; action?: React.ReactNode; id?: string }) {
  return <section id={id} className="scroll-mt-20"><div className="mb-3 flex items-baseline justify-between gap-3"><h2 className="text-lg font-semibold">{title}</h2>{action}</div>{children}</section>;
}
export const Bullets = ({ items, locale }: { items: L[]; locale: Locale }) => <ul className="bullets">{items.map((x, i) => <li key={i}>{x[locale]}</li>)}</ul>;

/** Entry names stay in English in both languages; the Turkish equivalent is the subtitle. */
export function ItemCard({ item, locale, showKind = false, extra }: { item: CardData; locale: Locale; showKind?: boolean; extra?: React.ReactNode }) {
  return (
    <Link href={href(locale, item)} className="card card-link flex flex-col p-4">
      <span className="flex items-start justify-between gap-2"><span className="font-semibold leading-snug">{item.nameEn}{item.abbreviation && item.abbreviation !== item.nameEn && <span className="ml-1.5 font-medium text-accent">{item.abbreviation}</span>}</span>{showKind && <span className="shrink-0 text-xs leading-5 text-soft">{KIND_NAMES[item.kind][locale]}</span>}</span>
      <span className="text-sm text-accent">{item.nameTr}</span>
      <span className="mt-1.5 line-clamp-3 text-sm text-soft">{locale === "tr" ? item.definitionTr : item.definitionEn}</span>
      <span className="mt-auto flex flex-wrap items-center gap-2 pt-3"><StatusBadge status={item.verification} locale={locale} />{extra}</span>
    </Link>
  );
}
export const CardGrid = ({ children }: { children: React.ReactNode }) => <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;

export function ItemRow({ item, locale, note }: { item: Pick<CardData, "slug" | "kind" | "nameEn" | "nameTr" | "abbreviation">; locale: Locale; note?: React.ReactNode }) {
  return (
    <Link href={href(locale, item)} className="-mx-2 flex items-baseline justify-between gap-3 rounded-md px-2 py-1.5 transition-colors hover:bg-sunken">
      <span className="min-w-0"><span className="font-medium">{item.nameEn}</span>{item.abbreviation && item.abbreviation !== item.nameEn && <span className="ml-1.5 text-sm text-accent">{item.abbreviation}</span>}<span className="block truncate text-sm text-soft">{item.nameTr}</span></span>
      {note && <span className="shrink-0 text-right text-xs text-soft">{note}</span>}
    </Link>
  );
}

export type Query = Record<string, string | string[] | undefined>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
export const withParams = (base: string, params: Record<string, string | number | undefined>) => {
  const q = new URLSearchParams(Object.entries(params).flatMap(([k, v]) => (v === undefined || v === "" ? [] : [[k, String(v)]])));
  return q.size ? `${base}?${q}` : base;
};
export function Pagination({ page, pages, locale, link }: { page: number; pages: number; locale: Locale; link: (page: number) => string }) {
  const tr = translator(locale);
  if (pages < 2) return null;
  return (
    <nav aria-label={tr("page")} className="mt-6 flex items-center justify-center gap-3 text-sm">
      {page > 1 ? <Link className="btn" rel="prev" href={link(page - 1)}>{tr("previous")}</Link> : null}
      <span>{tr("page")} {page} / {pages}</span>
      {page < pages ? <Link className="btn" rel="next" href={link(page + 1)}>{tr("next")}</Link> : null}
    </nav>
  );
}
export function Select({ name, label, value, options, all }: { name: string; label: string; value?: string; options: [string, string][]; all?: string }) {
  return <label className="min-w-0 flex-1 basis-40"><span className="label">{label}</span><select name={name} defaultValue={value ?? ""} className="field">{all && <option value="">{all}</option>}{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
}
export const Empty = ({ children }: { children: React.ReactNode }) => <div className="card p-8 text-center text-soft">{children}</div>;
