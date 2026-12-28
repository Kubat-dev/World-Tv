// Sesli komut: tarayıcının Türkçe konuşma tanıması + sade kurallar.
import { $, fold, countryName, toast, CATS } from './util.js';
import { tv, risky, closed, radioSearch } from './data.js';

const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
const DIGITS = { sifir: 0, bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10 };
const ALIAS = { amerika: 'US', ingiltere: 'GB', britanya: 'GB', abd: 'US', kore: 'KR', 'guney kore': 'KR', cekya: 'CZ', emirlikler: 'AE', dubai: 'AE' };
const KINDS = { haber: 'news', spor: 'sports', cocuk: 'kids', muzik: 'music', eglence: 'entertainment', belgesel: 'documentary', film: 'movies', genel: 'general', favori: 'fav' };
const has = (t, ...w) => w.some(x => new RegExp(`(^| )${x}( |$)`).test(t));

export const clean = s => fold(s).replace(/['’`]\p{L}+/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const tight = s => clean(s).split(' ').map(w => DIGITS[w] ?? w).join('');
const bare = s => tight(s).replace(/tv$|televizyonu?$/, '');

export function findCountry(t) {
  let best = '', len = 0;
  const test = (name, code) => { if (name.length > len && (t === name || t.startsWith(name + ' ') || t.startsWith(name) && /^(y?[ae]|n?[iu]n|d[ae]|y?[iu])( |$)/.test(t.slice(name.length)))) { best = code; len = name.length; } };
  for (const c of tv.counts.keys()) test(clean(countryName(c)), c);
  for (const [n, c] of Object.entries(ALIAS)) test(n, c);
  return best;
}
export function findChannel(said, favs = []) {
  const q = tight(said), b = bare(said); if (b.length < 2 && !q) return null;
  const favIds = new Set(favs.map(f => f.id)); let best = null, score = 0;
  for (const c of tv.all) {
    const n = tight(c.name), nb = bare(c.name); if (!nb) continue;
    let s = n === q ? 100 : nb === b ? 92 : b.length > 2 && nb.startsWith(b) ? 70 - Math.min(20, nb.length - b.length) : b.length > 3 && nb.includes(b) ? 45 - Math.min(20, nb.length - b.length) : nb.length > 3 && b.startsWith(nb) && b.length - nb.length < 3 ? 60 : 0;
    if (!s) continue;
    s += (c.cc === 'TR' ? 12 : 0) + (favIds.has(c.id) ? 14 : 0) - (closed(c) ? 6 : risky(c) ? 2 : 0);
    if (s > score) { score = s; best = c; }
  }
  return best;
}
// Cümleyi bir işe çevirir. Test edilebilsin diye hiçbir şeyi kendisi çalıştırmaz.
export function parse(said, favs) {
  const t = clean(said); if (!t) return null;
  if (/dunya turu/.test(t)) return { do: has(t, 'durdur', 'bitir', 'kapat') ? 'tourstop' : 'tour' };
  if (/^(sesi?|ses) /.test(t) || t === 'sessiz' || t === 'sustur') { if (has(t, 'kapat', 'kes', 'sessiz', 'sustur')) return { do: 'mute' }; if (has(t, 'kis', 'azalt', 'dusur', 'alcalt')) return { do: 'vol', by: -.25 }; if (has(t, 'ac', 'yukselt', 'artir')) return { do: 'vol', by: .25 }; }
  if (/^(sonraki|siradaki|ileri)( |$)/.test(t)) return { do: 'step', by: 1 };
  if (/^(onceki|geri)( |$)/.test(t)) return { do: 'step', by: -1 };
  if (/^(dur|durdur|duraklat|bekle)$|^yayini? (durdur|duraklat)$/.test(t)) return { do: 'pause' };
  if (/^(oynat|devam|devam et|baslat|yayini baslat)$/.test(t)) return { do: 'resume' };
  if (/^(yayini kapat|televizyonu kapat|radyoyu kapat|kapat)$/.test(t)) return { do: 'close' };
  if (/^tam ekran/.test(t)) return { do: 'full' };
  { const m = [[/haber merkezi/, 'news'], [/spor (arenasi|sahasi)|stadyum/, 'sports'], [/gece kulubu|disko/, 'club'], [/seksenler|1980|80 ?ler|nostalji|eski televizyon/, 'retro'], [/ana studyo/, 'main'], [/otomatik tema|tema\p{L}* otomatik/u, 'auto']].find(([r]) => r.test(t)); if (m && !has(t, 'kanal', 'kanali', 'kanalini', 'radyo', 'radyosu')) return { do: 'theme', id: m[1] }; }
  if (/^harita/.test(t)) return { do: 'map' };
  if (/^(rastgele|sasirt)/.test(t)) return { do: 'random' };
  if (/^(coklu|dort) ekran/.test(t)) return { do: 'multi' };
  if (/^favori(lere|me|lerime)? ekle/.test(t)) return { do: 'fav' };
  let m = t.match(/^(?:kanal )?(\d{1,3}|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on)(?: ?(?:inci|nci|uncu|ncu))? ?(?:numara\p{L}*(?: kanal\p{L}*)?|kanal\p{L}*|)( ac)?$/u); if (m) return { do: 'number', n: DIGITS[m[1]] ?? +m[1] };
  if (has(t, 'radyo', 'radyosu', 'radyosunu', 'radyolari', 'radyoyu')) {
    const rest = t.replace(/\b(radyo\p{L}*|ac|cal|dinle|git|goster|istasyon\p{L}*)\b/gu, ' ').replace(/ +/g, ' ').trim(), cc = rest && findCountry(rest);
    return cc ? { do: 'radiocountry', cc } : { do: 'radio', name: rest };
  }
  const body = t.replace(/ (kanalini|kanalina|kanali|acar misin|acsana|acin|ac|izle|goster|gec|getir|cevir|bul)$/u, '').replace(/ (kanalini|kanalina|kanali)$/, '').trim();
  m = t.match(/^(haber|spor|cocuk|muzik|eglence|belgesel|film|genel|favori)(?:ler|leri|lerim|lerimi|lar|lari|i|u|)? ?(kanal\p{L}*)?( ac| goster| getir)?$/u); if (m) return { do: 'kind', key: KINDS[m[1]] };
  const cc = findCountry(t); if (cc && (has(t, 'git', 'gidelim', 'kanallari', 'kanallarini', 'televizyonlari', 'ulkesi') || clean(countryName(cc)) === body || ALIAS[body] === cc)) return { do: 'country', cc };
  const c = findChannel(body, favs); return c ? { do: 'channel', item: c } : { do: 'search', q: body };
}

export function initVoice(app) {
  const mic = $('mic'); if (!Rec) return; mic.hidden = false;
  let rec = null, before = null;
  const run = async said => {
    const c = parse(said, app.favs()); if (!c) return toast('Anlaşılamadı, yeniden dene.');
    const say = x => toast(`“${said}” · ${x}`);
    switch (c.do) {
      case 'channel': app.start(c.item); return say(c.item.name);
      case 'country': app.choose(c.cc); return say(countryName(c.cc));
      case 'radiocountry': app.radio(c.cc); return say(countryName(c.cc) + ' radyoları');
      case 'radio': { if (!c.name) { app.radio(''); return say('Radyo'); } const r = (await radioSearch({ name: c.name, limit: 10 }).catch(() => []))[0]; if (r) { app.start(r); return say(r.name); } return say('istasyon bulunamadı'); }
      case 'number': return app.number(c.n);
      case 'kind': if (!app.kind(c.key)) return say('kanal bulunamadı'); return say(c.key === 'fav' ? 'Favoriler' : CATS[c.key]);
      case 'step': return app.step(c.by);
      case 'vol': app.volume(c.by); return say(c.by > 0 ? 'Ses açıldı' : 'Ses kısıldı');
      case 'theme': app.theme(c.id); return say('stüdyo değişti');
      case 'search': app.search(c.q); return say('arama sonuçları');
      default: app.act(c.do); return say('tamam');
    }
  };
  const end = () => { if (before) { before.media.muted = before.muted; before = null; } rec = null; mic.setAttribute('aria-pressed', false); $('hear').hidden = true; };
  mic.onclick = () => {
    if (rec) return rec.stop();
    rec = new Rec(); rec.lang = 'tr-TR'; rec.interimResults = true; rec.maxAlternatives = 1; let last = '', bad = '';
    rec.onresult = e => { last = [...e.results].map(r => r[0].transcript).join(' ').trim(); $('heard').textContent = last; };
    rec.onerror = e => { bad = { 'not-allowed': 'Mikrofon izni verilmedi. Adres çubuğundaki site ayarlarından açabilirsin.', 'service-not-allowed': 'Bu tarayıcı sesli komuta izin vermiyor.', network: 'Konuşma servisine ulaşılamadı.', 'no-speech': 'Ses duyulmadı, yeniden dene.', 'audio-capture': 'Mikrofon bulunamadı.' }[e.error] || 'Sesli komut çalışmadı.'; };
    rec.onend = () => { end(); if (last) run(last); else if (bad) toast(bad); };
    // Dinlerken yayının sesi mikrofona karışmasın
    before = { media: app.media(), muted: app.media().muted }; before.media.muted = true;
    $('heard').textContent = 'Dinliyorum…'; $('hear').hidden = false; mic.setAttribute('aria-pressed', true);
    try { rec.start(); } catch { end(); toast('Sesli komut başlatılamadı.'); }
  };
  $('hearstop').onclick = () => rec?.abort();
}
