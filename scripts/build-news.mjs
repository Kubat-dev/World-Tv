// Haber bandı: RSS başlıklarını tek dosyada toplar. Kullanım: node scripts/build-news.mjs cikti.json
import { writeFileSync } from 'node:fs';

const SOURCES = [
  ['TRT Haber', 'https://www.trthaber.com/sondakika_articles.rss', 'https://www.trthaber.com/sondakika.rss'],
  ['AA', 'https://www.aa.com.tr/tr/rss/default?cat=guncel'],
  ['BBC Türkçe', 'https://feeds.bbci.co.uk/turkce/rss.xml'],
  ['NTV', 'https://www.ntv.com.tr/gundem.rss', 'https://www.ntv.com.tr/son-dakika.rss'],
  ['DW Türkçe', 'https://rss.dw.com/rdf/rss-tur-all', 'https://rss.dw.com/xml/rss-tur-all'],
  ['Hürriyet', 'https://www.hurriyet.com.tr/rss/anasayfa'],
  ['Sözcü', 'https://www.sozcu.com.tr/feeds-rss-category-gundem', 'https://www.sozcu.com.tr/feeds-son-dakika'],
];
const EACH = 5, HOURS = 36;
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…' };
const decode = s => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) => { if (e[0] !== '#') return ENT[e.toLowerCase()] ?? m; const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; });
const tag = (x, n) => { const m = x.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i')); return m ? decode(decode(m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1'))).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() : ''; };
export function parse(xml, source, now = Date.now()) {
  const seen = new Set();
  return (xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || []).map(x => ({ s: source, t: tag(x, 'title').slice(0, 180), u: tag(x, 'link') || decode((x.match(/<link\b(?![^>]*rel=["'](?!alternate))[^>]*href=["']([^"']+)/i) || [])[1] || ''), d: Date.parse(tag(x, 'pubDate') || tag(x, 'dc:date') || tag(x, 'published') || tag(x, 'updated')) || 0 }))
    .filter(i => i.t.length > 12 && /^https?:\/\//.test(i.u) && (!i.d || now - i.d < HOURS * 36e5) && !seen.has(i.t) && seen.add(i.t))
    .sort((a, b) => b.d - a.d).slice(0, EACH).map(i => ({ ...i, u: i.u.replace(/^http:/, 'https:'), d: Math.min(i.d, now) }));
}
async function read([name, ...urls]) {
  let why = '';
  for (const u of urls) try {
    const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; rss-reader)', accept: 'application/rss+xml, application/xml, text/xml, */*' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const buf = new Uint8Array(await r.arrayBuffer()), head = new TextDecoder('latin1').decode(buf.slice(0, 200)), items = parse(new TextDecoder((head.match(/encoding=["']([\w-]+)/i) || [])[1] || 'utf-8').decode(buf), name);
    if (!items.length) throw new Error('başlık yok');
    console.log(`${name}: ${items.length} · ${items[0].t}`); return items;
  } catch (e) { why += ` ${u} → ${e.message};`; }
  console.log(`${name}: alınamadı.${why}`); return [];
}
if (process.argv[2]) {
  const lists = await Promise.all(SOURCES.map(read)), items = [];
  for (let i = 0; i < EACH; i++) for (const l of lists) if (l[i]) items.push(l[i]);   // kaynaklar sırayla dönsün
  if (!items.length) { console.error('Hiçbir kaynaktan başlık gelmedi; eski dosya korunuyor.'); process.exit(1); }
  writeFileSync(process.argv[2], JSON.stringify({ generated: new Date().toISOString(), items }));
}
