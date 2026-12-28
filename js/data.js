import { fold, countryName, HEAD, HTTP, GEO, DEAD, NOCORS } from './util.js';

/* ---------- TV: depodaki hazır katalog ---------- */
export const tv = { all: [], byId: new Map(), counts: new Map(), generated: null };
export async function loadTv() {
  const r = await fetch('data/tv.json');
  if (!r.ok) throw new Error('TV kataloğu alınamadı (HTTP ' + r.status + ')');
  const d = await r.json();
  tv.generated = new Date(d.generated);
  tv.all = d.channels.map(([id, name, cc, cats, langs, logo, src]) => ({
    kind: 'tv', id, name, cc, logo, cats: cats ? cats.split(',') : [], langs: langs ? langs.split(',') : [],
    src: src.map(([url, height, flags]) => ({ url, height, flags })), key: fold(name),
  }));
  for (const c of tv.all) { tv.byId.set(c.id, c); if (c.cc) tv.counts.set(c.cc, (tv.counts.get(c.cc) || 0) + 1); }
}
export const risky = c => (c.src?.[0]?.flags & (HEAD | HTTP | GEO | DEAD | NOCORS)) !== 0;
export const closed = c => (c.src?.[0]?.flags & (DEAD | NOCORS)) !== 0;   // en iyi kaynağı bile sabahki denemeyi geçemedi

/* ---------- Radyo: Radio Browser (canlı API, yansı sunuculu) ---------- */
let hosts = ['de1', 'fi1'].map(h => `https://${h}.api.radio-browser.info`);
let discovered;
const timed = (url, ms) => { const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms); return fetch(url, { signal: ac.signal }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).finally(() => clearTimeout(t)); };
function discover() {   // güncel sunucu listesini API'nin kendisinden al
  return discovered ??= timed('https://all.api.radio-browser.info/json/servers', 4000)
    .then(l => { const live = [...new Set(l.map(s => 'https://' + s.name))]; if (live.length) hosts = [...live, ...hosts.filter(h => !live.includes(h))]; })
    .catch(() => {});
}
async function api(path) {
  await discover();
  for (const h of [...hosts]) {
    try { const d = await timed(h + '/json' + path, 9000); hosts = [h, ...hosts.filter(x => x !== h)]; return d; }
    catch { /* sıradaki yansı */ }
  }
  throw new Error('Radio Browser sunucularına ulaşılamadı.');
}
export const PAGE = 100;
const toRadio = s => ({
  kind: 'radio', id: s.stationuuid, name: (s.name || '').trim() || 'İsimsiz istasyon', cc: s.countrycode || '', logo: s.favicon || '',
  tags: (s.tags || '').split(',').map(t => t.trim()).filter(Boolean).slice(0, 3), language: s.language || '', bitrate: s.bitrate || 0, codec: s.codec || '', votes: s.votes || 0,
  lat: s.geo_lat, lon: s.geo_long, src: [{ url: s.url_resolved || s.url, height: 0, flags: 0, hls: !!s.hls }],
});
export async function radioSearch({ cc = '', name = '', tag = '', order = 'clickcount', offset = 0, limit = PAGE, geo = false }) {
  const q = new URLSearchParams({ hidebroken: 'true', order, reverse: String(order !== 'name'), offset, limit });
  if (cc) q.set('countrycode', cc); if (name) q.set('name', name); if (tag) q.set('tag', tag); if (geo) q.set('has_geo_info', 'true');
  return (await api('/stations/search?' + q)).map(toRadio);
}
export const radioById = async id => (await api('/stations/byuuid/' + encodeURIComponent(id))).map(toRadio)[0];
export const radioByIds = async ids => (await api('/stations/byuuid?uuids=' + ids.map(encodeURIComponent).join(','))).map(toRadio);
export const radioClick = id => api('/url/' + encodeURIComponent(id)).catch(() => {});   // topluluk sıralamasına katkı
export async function radioCounts() {
  const m = new Map();
  for (const c of await api('/countrycodes?hidebroken=true')) if (/^[A-Z]{2}$/.test(c.name)) m.set(c.name, c.stationcount);
  return m;
}

/* ---------- Kullanıcının M3U dosyası ---------- */
export function parseM3u(text) {
  const out = []; let info = null;
  for (const raw of text.split(/\r?\n/)) {
    const l = raw.trim();
    if (l.startsWith('#EXTINF')) {
      const attr = k => (l.match(new RegExp(k + '="([^"]*)"')) || [])[1] || '';
      // başlık, tırnak dışındaki ilk virgülden sonradır
      const name = l.replace(/"[^"]*"/g, m => '\0'.repeat(m.length)).indexOf(',');
      info = { name: name < 0 ? '' : l.slice(name + 1).trim(), logo: attr('tvg-logo') };
    } else if (/^https?:\/\//i.test(l)) {
      out.push({ kind: 'tv', id: 'm3u:' + l, name: info?.name || l, cc: '', logo: info?.logo || '', cats: [], langs: [], src: [{ url: l, height: 0, flags: l.startsWith('http:') ? HTTP : 0 }] });
      info = null;
    } else if (l && !l.startsWith('#')) info = null;
  }
  return out;
}
export const toM3u = items => '#EXTM3U\n' + items.map(i => {
  const c = s => String(s).replace(/["\r\n]/g, ' ');
  return `#EXTINF:-1${i.no ? ` tvg-chno="${i.no}"` : ''} tvg-logo="${c(i.logo)}" group-title="${i.kind === 'tv' ? 'TV' : 'Radyo'}${i.cc ? ' - ' + countryName(i.cc) : ''}",${c(i.name)}\n${i.src[0].url}`;
}).join('\n') + '\n';
