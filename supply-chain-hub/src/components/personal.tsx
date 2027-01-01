"use client";
import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { translator } from "@/lib/i18n";
import type { Card } from "@/lib/items";
import type { Locale } from "@/lib/text";
import { NO_SLUGS, pushRecent, toggle, useStored } from "./stored";
import { CardGrid, ItemCard, ItemRow } from "./ui";

export function FavoriteButton({ slug, locale }: { slug: string; locale: Locale }) {
  const [favorites, update] = useStored("favorites", NO_SLUGS);
  const on = favorites.includes(slug);
  return <button className="btn no-print" aria-pressed={on} onClick={() => update((f) => toggle(f, slug))}><Star className={`size-4 ${on ? "fill-accent text-accent" : ""}`} aria-hidden />{translator(locale)(on ? "removeFavorite" : "addFavorite")}</button>;
}

/** Remembers the page in "recently viewed" and counts one visit per browser session. */
export function RecordVisit({ slug }: { slug: string }) {
  const [, update] = useStored("recent", NO_SLUGS);
  useEffect(() => {
    update((r) => pushRecent(r, slug, 24));
    try {
      if (sessionStorage.getItem(`seen:${slug}`)) return;
      sessionStorage.setItem(`seen:${slug}`, "1");
    } catch { return; }
    navigator.sendBeacon("/api/view", slug);
  }, [slug, update]);
  return null;
}

function useCards(slugs: string[]) {
  const [cards, setCards] = useState<Card[] | null>(null);
  const [failed, setFailed] = useState(false);
  const key = slugs.join(",");
  useEffect(() => {
    if (!key) { setCards([]); return; }
    const stop = new AbortController();
    fetch(`/api/items?slugs=${encodeURIComponent(key)}`, { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error()))).then((c) => { setCards(c); setFailed(false); })
      .catch(() => { if (!stop.signal.aborted) setFailed(true); });
    return () => stop.abort();
  }, [key]);
  return { cards, failed };
}

export function RecentList({ locale }: { locale: Locale }) {
  const tr = translator(locale);
  const [recent] = useStored("recent", NO_SLUGS);
  const { cards, failed } = useCards(recent.slice(0, 6));
  if (failed) return <p className="text-sm text-bad">{tr("errorText")}</p>;
  if (!cards) return <p className="text-sm text-soft">{tr("loading")}</p>;
  return cards.length ? <>{cards.map((c) => <ItemRow key={c.slug} item={c} locale={locale} />)}</> : <p className="text-sm text-soft">{tr("recentEmpty")}</p>;
}

export function FavoriteCards({ locale }: { locale: Locale }) {
  const tr = translator(locale);
  const [favorites] = useStored("favorites", NO_SLUGS);
  const { cards, failed } = useCards(favorites);
  if (failed) return <p role="alert" className="text-bad">{tr("errorText")}</p>;
  if (!cards) return <p className="text-soft">{tr("loading")}</p>;
  if (!cards.length) return <div className="card p-8 text-center text-soft">{tr("favoritesEmpty")}</div>;
  return <CardGrid>{cards.map((c) => <ItemCard key={c.slug} item={c} locale={locale} showKind />)}</CardGrid>;
}
