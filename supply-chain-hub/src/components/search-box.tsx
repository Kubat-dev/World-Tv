"use client";
import { Clock, Search, TrendingUp, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { href, KIND_NAMES, translator } from "@/lib/i18n";
import type { Hit } from "@/lib/search";
import type { Locale } from "@/lib/text";
import { NO_SLUGS, pushRecent, useStored } from "./stored";

interface Reply { hits: Hit[]; senses: { expansionEn: string; expansionTr: string; sectorEn: string; sectorTr: string }[]; popular: string[] }

/** Fetches suggestions for a query, dropping answers that arrive out of order. */
export function useSuggestions(query: string, active: boolean, params = "") {
  const [reply, setReply] = useState<Reply | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!active) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(query)}${params}`, { signal: stop.signal });
        if (!r.ok) throw new Error();
        setReply(await r.json()); setFailed(false);
      } catch { if (!stop.signal.aborted) setFailed(true); }
    }, query ? 120 : 0);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [query, active, params]);
  return { reply, failed };
}

/** Search field with live suggestions. With `onPick` it becomes a chooser instead of navigating. */
export function SearchBox({ locale, big = false, initial = "", onPick, params, placeholder, label }: {
  locale: Locale; big?: boolean; initial?: string; onPick?: (hit: Hit) => void; params?: string; placeholder?: string; label?: string;
}) {
  const tr = translator(locale);
  const router = useRouter();
  const id = useId();
  const [query, setQuery] = useState(initial);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [recent, setRecent] = useStored("recent-searches", NO_SLUGS);
  const { reply, failed } = useSuggestions(query.trim(), open, params);
  const input = useRef<HTMLInputElement>(null);

  const hits = query.trim() ? (reply?.hits ?? []) : [];
  const words = query.trim() || onPick ? [] : [...recent.slice(0, 5).map((w) => ({ w, old: true })), ...(reply?.popular ?? []).filter((w) => !recent.includes(w)).slice(0, 5).map((w) => ({ w, old: false }))];
  const count = query.trim() ? hits.length + (onPick ? 0 : 1) : words.length;

  const go = (text: string) => {
    const q = text.trim();
    if (!q || onPick) return;
    setRecent((r) => pushRecent(r, q, 10));
    setOpen(false); input.current?.blur();
    router.push(`/${locale}/search?q=${encodeURIComponent(q)}`);
  };
  const choose = (hit: Hit) => {
    setOpen(false); setActive(-1);
    if (onPick) { onPick(hit); setQuery(""); return; }
    setRecent((r) => pushRecent(r, query.trim(), 10));
    input.current?.blur();
    router.push(href(locale, hit));
  };
  const select = (i: number) => {
    if (!query.trim()) { const w = words[i]; if (w) go(w.w); }
    else if (hits[i]) choose(hits[i]);
    else go(query);
  };

  return (
    <form role="search" className="relative w-full" onSubmit={(e) => { e.preventDefault(); if (active >= 0) select(active); else if (onPick) { if (hits[0]) choose(hits[0]); } else go(query); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <Search aria-hidden className={`pointer-events-none absolute left-3 text-soft ${big ? "top-4 size-5" : "top-3 size-4"}`} />
      <input ref={input} role="combobox" aria-expanded={open} aria-controls={id} aria-autocomplete="list" aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
        aria-label={label ?? tr("search")} autoComplete="off" maxLength={100} value={query} placeholder={placeholder ?? tr("searchPlaceholder")}
        className={`field text-ink ${big ? "!min-h-13 !pl-11 !pr-11 !text-base" : "!pl-9 !pr-9"}`}
        onFocus={() => setOpen(true)} onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(-1); }}
        onKeyDown={(e) => {
          if (e.key === "Escape") { setOpen(false); setActive(-1); }
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault(); setOpen(true);
            if (count) setActive((a) => (a + (e.key === "ArrowDown" ? 1 : a < 0 ? 0 : -1) + count) % count);
          }
        }} />
      {query && <button type="button" aria-label={tr("clear")} className={`absolute right-2 rounded p-1.5 text-soft hover:text-ink ${big ? "top-3" : "top-1.5"}`} onClick={() => { setQuery(""); input.current?.focus(); }}><X className="size-4" /></button>}
      {open && (count > 0 || failed || (reply && query.trim())) && (
        <div id={id} role="listbox" aria-label={tr("results")} className="card absolute inset-x-0 top-full z-50 mt-1 max-h-[26rem] overflow-y-auto p-1 text-left text-ink shadow-xl">
          {failed && <p className="p-3 text-sm text-bad">{tr("errorTitle")}</p>}
          {!query.trim() && words.map(({ w, old }, i) => (
            <button key={w} id={`${id}-${i}`} role="option" aria-selected={i === active} type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => go(w)}
              className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm ${i === active ? "bg-sunken" : "hover:bg-sunken"}`}>
              {old ? <Clock className="size-4 text-soft" aria-label={tr("recentSearches")} /> : <TrendingUp className="size-4 text-soft" aria-label={tr("popularSearches")} />}{w}
            </button>
          ))}
          {query.trim() && reply && !onPick && reply.senses.length > 1 && (
            <p className="border-b px-3 py-2 text-xs text-soft">{tr("abbrMeanings")}: {reply.senses.map((s) => `${locale === "tr" ? s.expansionTr : s.expansionEn} (${locale === "tr" ? s.sectorTr : s.sectorEn})`).join(" · ")}</p>
          )}
          {hits.map((h, i) => (
            <button key={h.slug} id={`${id}-${i}`} role="option" aria-selected={i === active} type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(h)}
              className={`block w-full rounded-md px-3 py-2 text-left ${i === active ? "bg-sunken" : "hover:bg-sunken"}`}>
              <span className="flex items-baseline justify-between gap-3"><span className="font-medium">{h.nameEn}{h.abbreviation && <span className="ml-1.5 text-accent">{h.abbreviation}</span>}</span><span className="shrink-0 text-xs text-soft">{KIND_NAMES[h.kind][locale]}</span></span>
              <span className="block truncate text-sm text-soft">{h.nameTr}</span>
            </button>
          ))}
          {query.trim() && reply && !hits.length && <p className="px-3 py-2 text-sm text-soft">{tr("noResults")} “{query}”</p>}
          {query.trim() && !onPick && (
            <button id={`${id}-${hits.length}`} role="option" aria-selected={active === hits.length} type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => go(query)}
              className={`w-full rounded-md px-3 py-2 text-left text-sm font-medium text-accent ${active === hits.length ? "bg-sunken" : "hover:bg-sunken"}`}>{tr("allResults")}</button>
          )}
        </div>
      )}
    </form>
  );
}
