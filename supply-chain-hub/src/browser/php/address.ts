/** Ordinary addresses, below the folder the site was uploaded to. */
import { BASE } from "./rpc";

export const inside = (href: string) => (BASE && (href === BASE || href.startsWith(`${BASE}/`)) ? href.slice(BASE.length) || "/" : href);
export const outside = (url: string) => (url.startsWith("/") ? BASE + url : url);
export const current = () => inside(window.location.pathname) + window.location.search;
export const commit = (how: "pushState" | "replaceState", url: string) => window.history[how](null, "", BASE + url);
