/**
 * Addresses after the # sign, for a file without a server:
 * "#tr--terms--reach-truck" stands for /tr/terms/reach-truck. Filters stay out of it.
 */
const toHash = (url: string) => `#${new URL(url, "http://x").pathname.slice(1).replaceAll("/", "--")}`;
export function current(): string {
  const saved = window.history.state?.url, { hash } = window.location;
  if (typeof saved === "string" && toHash(saved) === hash) return saved;
  return /^#(tr|en)(--|$)/.test(hash) ? `/${hash.slice(1).replaceAll("--", "/")}` : "/tr";
}
export function commit(how: "pushState" | "replaceState", url: string): void {
  try { window.history[how]({ url }, "", toHash(url)); } catch { /* the frame may refuse; the page still works */ }
}
export const inside = (href: string) => href;
export const outside = (url: string) => url;
