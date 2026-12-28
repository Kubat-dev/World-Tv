// iptv-org API verisini tarayıcı için tek, küçük bir kataloğa indirger.
// Bağımlılık yok: node scripts/build-catalog.mjs   (Node 18+)
// --check eklenirse yayın adreslerini de dener.
import { writeFileSync } from 'node:fs';
import { check, tally, DEAD, NOCORS } from './check-streams.mjs';
const API = 'https://raw.githubusercontent.com/iptv-org/api/gh-pages/';
const get = async f => {
  const r = await fetch(API + f + '.json');
  if (!r.ok) throw new Error(`${f}: HTTP ${r.status}`);
  return r.json();
};
const [streams, channels, feeds, logos, blocklist] =
  await Promise.all(['streams', 'channels', 'feeds', 'logos', 'blocklist'].map(get));

const chan = new Map(channels.map(c => [c.id, c]));
const blocked = new Set(blocklist.map(b => b.channel));
const feed = new Map(), mainFeed = new Map();
for (const f of feeds) { feed.set(f.channel + '@' + f.id, f); if (f.is_main) mainFeed.set(f.channel, f); }
const logo = new Map();
for (const l of logos) {
  if (l.feed && logo.has(l.channel)) continue;
  if (!logo.has(l.channel) || l.in_use) logo.set(l.channel, l.url);
}
const iso = c => (c === 'UK' ? 'GB' : c || '');   // iptv-org UK der, harita GB
const GEO = 1, PART = 2, HTTP = 4, HEAD = 8;       // js/util.js ile aynı bayraklar
const px = q => parseInt(q) || 0;

const out = new Map(), seen = new Set(), drop = { dash: 0, nsfw: 0, blocked: 0, dup: 0 };
for (const s of streams) {
  const c = chan.get(s.channel);
  if (/\.mpd($|\?)/i.test(s.url)) { drop.dash++; continue; }
  if (c?.is_nsfw || c?.categories.includes('xxx')) { drop.nsfw++; continue; }
  if (blocked.has(s.channel)) { drop.blocked++; continue; }
  if (seen.has(s.url)) { drop.dup++; continue; }
  seen.add(s.url);
  const key = c ? c.id : 'x:' + s.title;
  if (!out.has(key)) {
    const f = feed.get(s.channel + '@' + s.feed) || mainFeed.get(s.channel);
    out.set(key, { id: key, name: c?.name || s.title, cc: iso(c?.country), cats: c?.categories || [],
      langs: f?.languages || [], logo: logo.get(s.channel) || '', src: [] });
  }
  const fl = (s.labels.includes('Geo-blocked') ? GEO : 0) | (s.labels.includes('Not 24/7') ? PART : 0)
    | (s.url.startsWith('http:') ? HTTP : 0) | (s.user_agent || s.referrer ? HEAD : 0);
  out.get(key).src.push([s.url, px(s.quality), fl]);
}
if (process.argv.includes('--check')) {
  const all = [...out.values()].flatMap(c => c.src), res = await check(all.map(s => s[0]));
  const n = f => [...res.values()].filter(v => v === f).length;
  console.log({ denenen: all.length, sonuclanan: res.size, acik: n(0), kapali: n(DEAD), tarayiciyaKapali: n(NOCORS) });
  console.log(tally);
  // Sonuçların çoğu olumsuzsa sorun bizim ağdadır; hiçbir kanalı işaretleme
  if (n(DEAD) < res.size * .6) for (const s of all) s[2] |= res.get(s[0]) || 0;
  else console.log('Deneme güvenilir değil, işaretlenmedi.');
}
const cost = f => (f & DEAD ? 32 : 0) + (f & NOCORS ? 16 : 0) + (f & HEAD ? 8 : 0) + (f & HTTP ? 4 : 0) + (f & GEO ? 2 : 0) + (f & PART ? 1 : 0);
const rows = [...out.values()].map(c => {
  c.src.sort((a, b) => cost(a[2]) - cost(b[2]) || b[1] - a[1]);
  return [c.id, c.name, c.cc, c.cats.join(','), c.langs.join(','), c.logo, c.src];
}).sort((a, b) => a[1].localeCompare(b[1], 'tr'));

if (rows.length < 5000) throw new Error('Kaynak beklenenden küçük, katalog değiştirilmedi: ' + rows.length);
const json = `{"generated":"${new Date().toISOString()}","channels":[\n${rows.map(r => JSON.stringify(r)).join(',\n')}\n]}\n`;
writeFileSync(new URL('../data/tv.json', import.meta.url), json);
console.log({ kanal: rows.length, yayin: seen.size, ulke: new Set(rows.map(r => r[2]).filter(Boolean)).size,
  logolu: rows.filter(r => r[5]).length, ulkesiz: rows.filter(r => !r[2]).length, elenen: drop, MB: +(json.length / 1e6).toFixed(2) });
