"use client";
import { ArrowLeftRight, BookOpen, CalendarDays, ChartNoAxesCombined, Forklift, GraduationCap, Landmark, LayoutDashboard, Languages, Library, type LucideIcon, Menu, Moon, Network, Star, Sun, Target, Workflow, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { type Key, translator } from "@/lib/i18n";
import type { Locale } from "@/lib/text";
import { Logo } from "./logo";
import { SearchBox } from "./search-box";

const NAV: { title?: Key; items: [string, Key, LucideIcon][] }[] = [
  { items: [["", "home", LayoutDashboard]] },
  { title: "navLearn", items: [["terms", "terms", BookOpen], ["categories", "categories", Library], ["equipment", "equipment", Forklift], ["learn", "learn", GraduationCap], ["daily", "daily", CalendarDays]] },
  { title: "navUnderstand", items: [["compare", "compare", ArrowLeftRight], ["graph", "graph", Network], ["standards", "standards", Landmark]] },
  { title: "navApply", items: [["processes", "processes", Workflow], ["kpis", "kpis", ChartNoAxesCombined], ["excellence", "excellence", Target]] },
];

function LanguageSwitch({ locale }: { locale: Locale }) {
  const pathname = usePathname(), query = useSearchParams().toString();
  const other: Locale = locale === "tr" ? "en" : "tr";
  // A full page load, so that <html lang> and every cached page change language together.
  return <a className="btn" hrefLang={other} href={`/${other}${pathname.slice(3)}${query ? `?${query}` : ""}`} onClick={() => { document.cookie = `locale=${other};path=/;max-age=31536000;samesite=lax`; }}>
    <Languages className="size-4" aria-hidden /><span className="max-sm:sr-only">{translator(locale)("language")}</span></a>;
}

export function Shell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const tr = translator(locale);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  const section = pathname.split("/")[2] ?? "";
  const theme = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch { /* storage may be blocked */ }
  };
  return (
    <div className="min-h-dvh lg:pl-64">
      <a href="#main" className="btn btn-main fixed left-2 top-2 z-[70] -translate-y-20 focus:translate-y-0">{tr("skip")}</a>
      {open && <div aria-hidden className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside id="menu" className={`no-print fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto bg-navy text-[#c9d5e1] transition-transform max-lg:invisible ${open ? "max-lg:!visible" : "max-lg:-translate-x-full"}`}>
        <div className="flex items-start justify-between p-4">
          <Link href={`/${locale}`} className="flex items-center gap-2.5 text-white"><Logo className="size-9 shrink-0" /><span className="text-[.95rem] font-semibold leading-tight">Supply Chain<br />Knowledge Hub</span></Link>
          <button aria-label={tr("close")} className="p-2 lg:hidden" onClick={() => setOpen(false)}><X className="size-5" /></button>
        </div>
        <nav aria-label={tr("menu")} className="flex-1 space-y-4 px-3 pb-4">
          {NAV.map(({ title, items }, i) => (
            <div key={i}>
              {title && <p className="px-3 pb-1 text-xs text-[#8fa3b8]">{tr(title)}</p>}
              {items.map(([path, key, Icon]) => (
                <Link key={path} href={`/${locale}${path && `/${path}`}`} aria-current={section === path ? "page" : undefined}
                  className="flex min-h-9 items-center gap-2.5 rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-white/8 hover:text-white aria-[current=page]:bg-white/12 aria-[current=page]:font-medium aria-[current=page]:text-white">
                  <Icon className={`size-4 ${section === path ? "text-[#4cc3d1]" : ""}`} aria-hidden />{tr(key)}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <p className="border-t border-white/10 p-4 text-xs leading-relaxed text-[#8fa3b8]">{tr("slogan")}</p>
      </aside>
      <header className="no-print sticky top-0 z-30 flex items-center gap-2 border-b bg-surface px-4 py-2.5 sm:px-6">
        <button aria-label={tr("menu")} aria-expanded={open} aria-controls="menu" className="btn !px-2.5 lg:hidden" onClick={() => setOpen(true)}><Menu className="size-5" /></button>
        <div className="min-w-0 max-w-xl flex-1">{section !== "" && section !== "search" && <SearchBox key={pathname} locale={locale} />}</div>
        <div className="ml-auto flex gap-2">
          <Link href={`/${locale}/favorites`} className="btn !px-2.5" aria-label={tr("favorites")}><Star className="size-4" /></Link>
          <button className="btn !px-2.5" aria-label={tr("theme")} onClick={theme}><Moon className="size-4 dark:hidden" /><Sun className="hidden size-4 dark:block" /></button>
          <Suspense><LanguageSwitch locale={locale} /></Suspense>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-6 outline-none sm:px-6 sm:py-8">{children}</main>
      <footer className="no-print mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-4 pb-8 text-sm text-soft sm:px-6"><span>Supply Chain Knowledge Hub. {tr("tagline")}</span><Link className="link" href={`/${locale}/admin`}>{tr("admin")}</Link></footer>
    </div>
  );
}
