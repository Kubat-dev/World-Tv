// Stüdyo: monitör duvarı, canlı önizleme ve dünya saatleri.
import { $, el, logo, countryName, store, toast } from './util.js';
import { tv, risky, closed } from './data.js';
import { player } from './player.js';
import { feed, stopFeed } from './multi.js';

// Türkiye için elle seçilmiş sıra; kapalı görünenler kendiliğinden atlanır
const PICKS = ['TRT1', 'ATV', 'ShowTV', 'NOW', 'KanalD', 'StarTV', 'TV8', 'TRTHaber', 'AHaber', 'HaberturkTV', 'CNNTurk', 'NTV', 'SozcuTV', 'HalkTV', 'TGRTHaber', 'BeyazTV', 'Kanal7', 'TRTSpor', 'ASpor', 'TRTBelgesel', 'DMAX', 'TRTCocuk', 'TRT2'].map(x => x + '.tr');
const KEYS = [['picks', 'Öne çıkan'], ['news', 'Haber'], ['sports', 'Spor'], ['kids', 'Çocuk'], ['music', 'Müzik'], ['entertainment', 'Eğlence'], ['general', 'Genel'], ['fav', 'Favoriler']];
const CITIES = [['TR', 'İstanbul', 'Europe/Istanbul'], ['GB', 'Londra', 'Europe/London'], ['US', 'New York', 'America/New_York'], ['JP', 'Tokyo', 'Asia/Tokyo']];
const TILES = 9, LIVE = 6;
let app, key = store.get('studio', 'picks'), live = false, feeds = [], observer, cc = '';

const same = (a, b) => a && b && a.kind === b.kind && a.id === b.id;
function channels(k) {
  if (k === 'fav') return app.favs();
  const here = tv.all.filter(c => c.cc === cc && !closed(c)), good = here.filter(c => !risky(c));
  if (k === 'picks') { const p = PICKS.map(id => tv.byId.get(id)).filter(c => c && c.cc === cc && !closed(c)); return p.length ? p : [...good].sort((a, b) => (b.logo ? 1 : 0) - (a.logo ? 1 : 0)); }
  return [...good, ...here.filter(risky)].filter(c => c.cats.includes(k));
}
function stopLive() { observer?.disconnect(); feeds.forEach(stopFeed); feeds = []; }
function startLive() {
  stopLive(); if (!live) return;
  // Yalnızca ekranda görünen ilk monitörler oynar; veri ve pil harcamasın
  const boxes = [...$('wall').children].filter(b => b.item.kind === 'tv').slice(0, LIVE);
  observer = new IntersectionObserver(es => es.forEach(e => {
    const b = e.target; b.feed ??= { video: b.querySelector('video'), run: 0, hls: null };
    if (e.isIntersecting && !b.playing) { b.playing = true; feeds.push(b.feed); feed(b.feed, b.item, s => b.classList.toggle('live', s === 'on'), true); }
    else if (!e.isIntersecting && b.playing) { b.playing = false; b.classList.remove('live'); stopFeed(b.feed); }
  }), { threshold: .3 });
  boxes.forEach(b => observer.observe(b));
}
export const studio = {
  init(a) {
    app = a;
    $('clocks').replaceChildren(...CITIES.map(([c, name, zone]) => { const b = el('button', { onclick: () => app.choose(c), title: countryName(c) + ' kanalları' }, el('strong'), el('span', { textContent: name })); b.fmt = new Intl.DateTimeFormat('tr', { hour: '2-digit', minute: '2-digit', timeZone: zone }); return b; }));
    const tick = () => { const n = new Date(); for (const b of $('clocks').children) b.firstChild.textContent = b.fmt.format(n); $('stageclock').textContent = n.toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); };
    tick(); setInterval(tick, 1000);
    $('livewall').onclick = () => { live = !live; $('livewall').setAttribute('aria-pressed', live); if (live) toast('Önizlemeler sessiz oynar ve internet kotandan harcar'); else for (const b of $('wall').children) b.classList.remove('live'); this.render(cc); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopLive(); else if (live && !$('studio').hidden) this.render(cc); });
  },
  // Sesli komut: türü seçer, o ülkede kanalı yoksa false döner
  pick(k, country) { cc = country; if (!channels(k).length) return false; key = k; return true; },
  // Listenin tamamını döndürür: önceki/sonraki tuşları bunun içinde gezer
  render(country) {
    stopLive(); cc = country; const lists = Object.fromEntries(KEYS.map(([k]) => [k, channels(k)]));
    if (!lists[key]) lists[key] = channels(key);
    let k = lists[key].length ? key : KEYS.map(x => x[0]).find(x => lists[x].length) || 'picks';
    $('keys-cat').replaceChildren(...KEYS.map(([id, name]) => el('button', { textContent: name, disabled: !lists[id].length, 'aria-pressed': id === k, onclick: () => { key = id; store.set('studio', id); app.render(); } })));
    const items = lists[k];
    $('walltitle').textContent = k === 'fav' ? 'Favorilerin' : countryName(cc);
    $('wall').replaceChildren(...items.slice(0, TILES).map(i => { const b = el('button', { className: 'mon', title: i.name, onclick: () => app.start(i) }, el('span', { className: 'glass' }, logo(i), el('video', { muted: true, playsInline: true, tabIndex: -1 })), el('span', { className: 'label', textContent: i.name })); b.item = i; return b; }));
    $('wallempty').hidden = items.length > 0; $('wallall').hidden = !items.length;
    $('wallall').onclick = () => app.showAll(k);
    $('wallall').textContent = k === 'fav' ? 'Tüm favoriler' : 'Tüm kanallar';
    this.marks(); startLive(); return items;
  },
  marks() { for (const b of $('wall').children) b.classList.toggle('on', same(b.item, player.item)); },
  leave() { stopLive(); },
};
