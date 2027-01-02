/** Runs the site's own pages in the browser. Used by the single-file preview and by the PHP edition. */
import { type ReactElement, type ReactNode, cloneElement, Component, createElement, Fragment, isValidElement, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import Dashboard from "@/app/[locale]/page";
import Categories, * as categories from "@/app/[locale]/categories/page";
import CategoryPage, * as category from "@/app/[locale]/categories/[id]/page";
import Terms, * as terms from "@/app/[locale]/terms/page";
import Kpis, * as kpis from "@/app/[locale]/kpis/page";
import Processes, * as processes from "@/app/[locale]/processes/page";
import Excellence, * as excellence from "@/app/[locale]/excellence/page";
import Equipment, * as equipment from "@/app/[locale]/equipment/page";
import EquipmentCompare, * as equipmentCompare from "@/app/[locale]/equipment/compare/page";
import Compare, * as compare from "@/app/[locale]/compare/page";
import Learn, * as learn from "@/app/[locale]/learn/page";
import Daily, * as daily from "@/app/[locale]/daily/page";
import Graph, * as graph from "@/app/[locale]/graph/page";
import Standards, * as standards from "@/app/[locale]/standards/page";
import Search, * as search from "@/app/[locale]/search/page";
import Favorites, * as favorites from "@/app/[locale]/favorites/page";
import NotFoundPage from "@/app/[locale]/not-found";
import { GET as graphApi } from "@/app/api/graph/route";
import { GET as itemsApi } from "@/app/api/items/route";
import { GET as searchApi } from "@/app/api/search/route";
import { itemPage } from "@/components/item-page";
import { Shell } from "@/components/shell";
import type { ItemKind } from "@/generated/prisma/enums";
import type { Locale } from "@/lib/text";
import { NotFound, Redirect, router, useUrl } from "./next";

export type Page = { Page: (props: any) => any; generateMetadata?: (props: any) => Promise<{ title?: unknown }> };
const PAGES: Record<string, Page> = {
  "": { Page: Dashboard }, categories: { Page: Categories, ...categories }, "categories/*": { Page: CategoryPage, ...category }, terms: { Page: Terms, ...terms }, kpis: { Page: Kpis, ...kpis },
  processes: { Page: Processes, ...processes }, excellence: { Page: Excellence, ...excellence }, equipment: { Page: Equipment, ...equipment }, "equipment/compare": { Page: EquipmentCompare, ...equipmentCompare },
  compare: { Page: Compare, ...compare }, learn: { Page: Learn, ...learn }, daily: { Page: Daily, ...daily }, graph: { Page: Graph, ...graph }, standards: { Page: Standards, ...standards }, search: { Page: Search, ...search }, favorites: { Page: Favorites, ...favorites },
};
for (const [path, kind] of Object.entries({ terms: "TERM", kpis: "KPI", processes: "PROCESS", excellence: "METHOD", compare: "COMPARISON", learn: "COURSE" })) PAGES[`${path}/*`] = itemPage(kind as ItemKind);

/* The browser answers the site's own API addresses. */
type Handler = (r: Request) => Promise<Response>;
const api: Record<string, Handler> = { "/api/search": searchApi, "/api/items": itemsApi, "/api/graph": graphApi };
const realFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const u = new URL(String(input), "http://x"), handler = typeof input === "string" && input.startsWith("/api/") ? api[u.pathname] : undefined;
  if (!handler) return realFetch(input, init);
  const response = await handler(new Request(u));
  // A question that was replaced by a newer one must not answer late.
  if (init?.signal?.aborted) throw new DOMException("Aborted", "AbortError");
  return response;
};

/** Server components are async functions: run them first, leave interactive ones (marked by the build) to React. */
async function resolve(node: ReactNode): Promise<ReactNode> {
  if (Array.isArray(node)) return Promise.all(node.map(resolve));
  if (!isValidElement(node)) return node;
  const el = node as ReactElement<{ children?: ReactNode }>, type = el.type as any;
  if (typeof type === "function" && !type.client) return createElement(Fragment, { key: el.key }, await resolve(await type(el.props)));
  if (el.props.children === undefined) return el;
  const children = await resolve(el.props.children);
  return Array.isArray(children) ? cloneElement(el, undefined, ...children) : cloneElement(el, undefined, children);
}

async function load(url: string) {
  const { pathname, searchParams } = new URL(url, "http://x");
  const [, locale = "tr", ...rest] = pathname.split("/").map(decodeURIComponent), path = rest.join("/");
  const page = PAGES[path] ?? (rest.length > 1 ? PAGES[[...rest.slice(0, -1), "*"].join("/")] : undefined), last = rest.at(-1);
  const query: Record<string, string | string[]> = {};
  for (const k of new Set(searchParams.keys())) { const all = searchParams.getAll(k); query[k] = all.length > 1 ? all : all[0]!; }
  const props = { params: Promise.resolve({ locale, slug: last, id: last }), searchParams: Promise.resolve(query) };
  const name = "Supply Chain Knowledge Hub";
  try {
    if (!page) throw new NotFound();
    const title = (await page.generateMetadata?.(props))?.title;
    return { url, locale: locale as Locale, title: typeof title === "string" ? `${title} | ${name}` : name, body: await resolve(await page.Page(props)) };
  } catch (e) {
    if (!(e instanceof NotFound)) throw e;
    return { url, locale: locale as Locale, title: name, body: <NotFoundPage /> };
  }
}

class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  override render() { return this.state.failed ? <p role="alert">Bu sayfa açılamadı. / This page could not be opened.</p> : this.props.children; }
}

interface Options { pages: Record<string, Page>; api?: Record<string, Handler>; note?: Record<Locale, string> }
function App({ note }: { note?: Options["note"] }) {
  const { url, turn } = useUrl();
  const [view, setView] = useState<Awaited<ReturnType<typeof load>> | null>(null);
  const [busy, setBusy] = useState(true);
  useEffect(() => {
    let current = true;
    setBusy(true);
    load(url).then((v) => {
      if (!current) return;
      const path = (u?: string) => u?.split("?")[0];
      document.title = v.title; document.documentElement.lang = v.locale; setBusy(false);
      setView((old) => { if (old && path(old.url) !== path(url)) requestAnimationFrame(() => window.scrollTo(0, 0)); return v; });
    }).catch((e) => {
      if (!current) return;
      if (e instanceof Redirect) { router.replace(e.to); return; }
      console.error(e); setBusy(false);
      setView({ url, locale: url.startsWith("/en") ? "en" : "tr", title: "", body: <p role="alert">Bu sayfa açılamadı, yenileyip yeniden deneyin. / This page could not be opened, reload to try again.</p> });
    });
    return () => { current = false; };
  }, [url, turn]);
  if (!view) return null;
  // The key matches Next.js: another path is another page, a changed filter is the same one.
  return <>{busy && <div role="progressbar" aria-label="…" className="fixed inset-x-0 top-0 z-[80] h-0.5 animate-pulse bg-accent" />}
    <Shell locale={view.locale}>{note && <p className="-mt-2 mb-5 text-sm text-soft">{note[view.locale]}</p>}<Guard key={view.url.split("?")[0] + view.locale}>{view.body}</Guard></Shell></>;
}
export function start({ pages, api: more, note }: Options) {
  Object.assign(PAGES, pages); Object.assign(api, more);
  createRoot(document.getElementById("app")!).render(<App note={note} />);
}
