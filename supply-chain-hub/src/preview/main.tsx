/** Runs the site's own pages in the browser, from data inside the file. Built by scripts/preview.ts. */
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
import { NotFound, useUrl } from "./next";

type Page = { Page: (props: any) => any; generateMetadata?: (props: any) => Promise<{ title?: unknown }> };
const PAGES: Record<string, Page> = {
  "": { Page: Dashboard }, categories: { Page: Categories, ...categories }, "categories/*": { Page: CategoryPage, ...category }, terms: { Page: Terms, ...terms }, kpis: { Page: Kpis, ...kpis },
  processes: { Page: Processes, ...processes }, excellence: { Page: Excellence, ...excellence }, equipment: { Page: Equipment, ...equipment }, "equipment/compare": { Page: EquipmentCompare, ...equipmentCompare },
  compare: { Page: Compare, ...compare }, learn: { Page: Learn, ...learn }, daily: { Page: Daily, ...daily }, graph: { Page: Graph, ...graph }, standards: { Page: Standards, ...standards }, search: { Page: Search, ...search }, favorites: { Page: Favorites, ...favorites },
  admin: { Page: NoAdmin },
};
for (const [path, kind] of Object.entries({ terms: "TERM", kpis: "KPI", processes: "PROCESS", excellence: "METHOD", compare: "COMPARISON", learn: "COURSE" })) PAGES[`${path}/*`] = itemPage(kind as ItemKind);

async function NoAdmin({ params }: { params: Promise<{ locale: Locale }> }) {
  return (await params).locale === "tr"
    ? <div className="card p-6"><h1 className="text-xl font-semibold">Yönetim paneli ön izlemede yok</h1><p className="mt-2 max-w-2xl text-soft">Kayıt ekleme ve düzenleme için sunucu ve veritabanı gerekir. Panel, uygulamanın sunucuya kurulan sürümünde çalışır.</p></div>
    : <div className="card p-6"><h1 className="text-xl font-semibold">The admin panel is not in the preview</h1><p className="mt-2 max-w-2xl text-soft">Adding and editing entries needs a server and a database. The panel works in the version installed on a server.</p></div>;
}

/* The browser answers the site's own API addresses. */
const api: Record<string, (r: Request) => Promise<Response>> = { "/api/search": searchApi, "/api/items": itemsApi, "/api/graph": graphApi };
const realFetch = window.fetch.bind(window);
window.fetch = (input, init) => {
  const u = new URL(String(input), "http://x"), handler = typeof input === "string" && input.startsWith("/api/") ? api[u.pathname] : undefined;
  return handler ? handler(new Request(u)) : realFetch(input, init);
};
navigator.sendBeacon = () => true;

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
  const page = PAGES[path] ?? (rest.length === 2 ? PAGES[`${rest[0]}/*`] : undefined);
  const query: Record<string, string | string[]> = {};
  for (const k of new Set(searchParams.keys())) { const all = searchParams.getAll(k); query[k] = all.length > 1 ? all : all[0]!; }
  const props = { params: Promise.resolve({ locale, slug: rest[1], id: rest[1] }), searchParams: Promise.resolve(query) };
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

const NOTE = { tr: "Ön izleme: içerik ve hesaplayıcılar gerçek, yönetim paneli yok.", en: "Preview: content and calculators are real, without the admin panel." };
function App() {
  const url = useUrl();
  const [view, setView] = useState<Awaited<ReturnType<typeof load>> | null>(null);
  useEffect(() => {
    let current = true;
    load(url).then((v) => {
      if (!current) return;
      const path = (u?: string) => u?.split("?")[0];
      document.title = v.title; document.documentElement.lang = v.locale;
      setView((old) => { if (old && path(old.url) !== path(url)) requestAnimationFrame(() => window.scrollTo(0, 0)); return v; });
    }).catch((e) => { console.error(e); if (current) setView({ url, locale: "tr", title: "", body: <p role="alert">Bu sayfa açılamadı. / This page could not be opened.</p> }); });
    return () => { current = false; };
  }, [url]);
  if (!view) return null;
  // The key matches Next.js: another path is another page, a changed filter is the same one.
  return <Shell locale={view.locale}><p className="-mt-2 mb-5 text-sm text-soft">{NOTE[view.locale]}</p><Guard key={view.url.split("?")[0] + view.locale}>{view.body}</Guard></Shell>;
}
createRoot(document.getElementById("app")!).render(<App />);
