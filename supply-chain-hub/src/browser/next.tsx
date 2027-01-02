/** The parts of Next.js that the pages use, for pages drawn in the browser. ./address decides what the address bar shows. */
import { type AnchorHTMLAttributes, useSyncExternalStore } from "react";
import { commit, current, inside, outside } from "./address";

const listeners = new Set<() => void>();
/** `turn` counts refreshes, so that the same address can be loaded again. */
let state = { url: current(), turn: 0 };
const set = (next: typeof state) => { state = next; listeners.forEach((l) => l()); };
const absolute = (to: string) => { const u = new URL(to, `http://x${state.url}`); return u.pathname + u.search; };

/** Takes the place of `location` and `history` in the pages (see globals.ts). */
export const route = {
  get search() { return new URL(state.url, "http://x").search; },
  get pathname() { return new URL(state.url, "http://x").pathname; },
  /** Keeps typed values in the address without drawing the page again. */
  replace: (_state: unknown, _title: string, to: string) => { state.url = absolute(to); commit("replaceState", state.url); },
};
const go = (how: "pushState" | "replaceState") => (to: string) => { const url = absolute(to); commit(how, url); set({ ...state, url }); };
export const router = { push: go("pushState"), replace: go("replaceState"), refresh: () => set({ ...state, turn: state.turn + 1 }) };
window.addEventListener("popstate", () => set({ ...state, url: current() }));

// Plain links and filter forms work as on the site, without leaving the file.
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest?.("a"), to = a?.getAttribute("href");
  if (!to || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || /^[a-z]+:/i.test(to)) return;
  e.preventDefault();
  if (to.startsWith("#")) { const target = document.getElementById(to.slice(1)); target?.scrollIntoView(); target?.focus(); }
  else router.push(inside(to));
});
document.addEventListener("submit", (e) => {
  if (e.defaultPrevented) return;
  e.preventDefault();
  const form = [...new FormData(e.target as HTMLFormElement)].map(([k, v]) => [k, String(v)]);
  router.push(`${route.pathname}?${new URLSearchParams(form)}`);
});

export const useUrl = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state);
export const usePathname = () => new URL(useUrl().url, "http://x").pathname;
export const useSearchParams = () => new URL(useUrl().url, "http://x").searchParams;
export const useRouter = () => router;
export const useParams = () => ({ locale: usePathname().split("/")[1] });

export class NotFound extends Error {}
export class Redirect extends Error { constructor(public to: string) { super(to); } }
export const notFound = (): never => { throw new NotFound(); };
export const redirect = (to: string): never => { throw new Redirect(to); };

/** A plain anchor: the click handler above does the navigation. */
export default function Link({ prefetch: _p, scroll: _s, replace: _r, href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: unknown; scroll?: unknown; replace?: unknown }) {
  return <a href={href && outside(href)} {...props} />;
}
