/** Follows every internal link from both home pages and reports pages that fail. Usage: tsx scripts/crawl.ts http://localhost:3000 */
const site = process.argv[2] ?? "http://localhost:3000";
const seen = new Map<string, string>([["/tr", "start"], ["/en", "start"]]);
const queue = [...seen.keys()], anchors: [string, string, string][] = [], ids = new Map<string, Set<string>>(), bad: string[] = [];
// Endless or repeated views of the same data: every combination of filters, days and map centres.
const skip = /^\/(tr|en)\/(admin|graph\?|daily\?|equipment\/compare\?)|[?&](letter|industry|q|page=\d{2})/;
let active = 0, slowest: [number, string] = [0, ""];

async function visit(path: string) {
  const t = performance.now(), r = await fetch(site + path), html = await r.text(), ms = performance.now() - t;
  if (ms > slowest[0]) slowest = [ms, path];
  if (!r.ok) bad.push(`${r.status} ${path} (linked from ${seen.get(path)})`);
  if (/\bundefined\b|\[object Object\]|\bNaN\b/.test(html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " "))) bad.push(`broken text on ${path}`);
  ids.set(path, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!)));
  for (const [, raw] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
    const href = raw!.replaceAll("&amp;", "&");
    if (/^(https?|mailto):/.test(href)) continue;
    const url = new URL(href, site + path), next = url.pathname + url.search;
    if (url.hash) anchors.push([path, next, url.hash.slice(1)]);
    if (!seen.has(next) && !skip.test(next)) { seen.set(next, path); queue.push(next); }
  }
}
await new Promise<void>((done) => {
  const pump = () => {
    if (!queue.length && !active) return done();
    while (queue.length && active < 8) { active++; const p = queue.shift()!; visit(p).catch((e) => bad.push(`${p}: ${e}`)).finally(() => { active--; pump(); }); }
  };
  pump();
});
for (const [from, to, id] of anchors) if (ids.has(to) && !ids.get(to)!.has(id)) bad.push(`missing #${id} on ${to} (linked from ${from})`);
console.log(`${seen.size} pages, slowest ${slowest[0].toFixed(0)} ms (${slowest[1]})`);
if (bad.length) { console.error([...new Set(bad)].slice(0, 50).join("\n")); process.exit(1); }
console.log("No broken links.");
export {};
