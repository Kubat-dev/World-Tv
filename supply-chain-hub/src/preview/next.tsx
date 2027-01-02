/** The parts of Next.js that the pages use, for one page without a server. The address lives after the # sign. */
import { type AnchorHTMLAttributes, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const START = "/tr";
// "#tr--terms--reach-truck" stands for /tr/terms/reach-truck; filters stay out of the visible address.
const fromHash = () => (/^#(tr|en)(--|$)/.test(window.location.hash) ? `/${window.location.hash.slice(1).replaceAll("--", "/")}` : START);
const toHash = (url: string) => `#${new URL(url, "http://x").pathname.slice(1).replaceAll("/", "--")}`;
const stored = () => { const s = window.history.state; return s && typeof s.url === "string" && toHash(s.url) === window.location.hash ? (s.url as string) : fromHash(); };
let url = stored();
const move = (how: "pushState" | "replaceState", to: string) => { try { window.history[how]({ url: to }, "", toHash(to)); } catch { /* the frame may refuse; the page still works */ } };

export const route = {
  get url() { return url; },
  get search() { return new URL(url, "http://x").search; },
  get pathname() { return new URL(url, "http://x").pathname; },
  /** Keeps typed values in the address without drawing the page again. */
  replace: (_state: unknown, _title: string, to: string) => { const u = new URL(to, `http://x${url}`); url = u.pathname + u.search; move("replaceState", url); },
  subscribe: (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; },
};
const show = (to: string) => { url = to; listeners.forEach((l) => l()); };
const go = (how: "pushState" | "replaceState") => (to: string) => {
  const u = new URL(to, `http://x${url}`);
  move(how, u.pathname + u.search); show(u.pathname + u.search);
};
const router = { push: go("pushState"), replace: go("replaceState"), refresh: () => {} };
window.addEventListener("popstate", () => show(stored()));

// Plain links and filter forms work as on the site, without leaving the file.
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest?.("a"), to = a?.getAttribute("href");
  if (!to || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || /^[a-z]+:/i.test(to)) return;
  e.preventDefault();
  if (to.startsWith("#")) { const target = document.getElementById(to.slice(1)); target?.scrollIntoView(); target?.focus(); }
  else router.push(to);
});
document.addEventListener("submit", (e) => {
  if (e.defaultPrevented) return;
  e.preventDefault();
  const form = [...new FormData(e.target as HTMLFormElement)].map(([k, v]) => [k, String(v)]);
  router.push(`${route.pathname}?${new URLSearchParams(form)}`);
});

export const useUrl = () => useSyncExternalStore(route.subscribe, () => url);
export const usePathname = () => new URL(useUrl(), "http://x").pathname;
export const useSearchParams = () => new URL(useUrl(), "http://x").searchParams;
export const useRouter = () => router;
export const useParams = () => ({ locale: usePathname().split("/")[1] });

export class NotFound extends Error {}
export const notFound = (): never => { throw new NotFound(); };
export const redirect = notFound;

/** A plain anchor: the click handler above does the navigation. */
export default function Link({ prefetch: _p, scroll: _s, replace: _r, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: unknown; scroll?: unknown; replace?: unknown }) {
  return <a {...props} />;
}
