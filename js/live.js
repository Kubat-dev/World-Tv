// Canlı bilgi: haber bandı, depremler ve hava durumu.
import { $, el, countryName, num, store } from './util.js';
import { map } from './map.js';

const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const on = { news: true, quakes: true, weather: true, ...store.get('live', {}) };
const json = async (u, ms = 12000) => { const r = await fetch(u, { signal: AbortSignal.timeout?.(ms) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
const ago = t => { const m = Math.max(1, Math.round((Date.now() - t) / 6e4)); return m < 60 ? `${m} dakika önce` : `${Math.round(m / 60)} saat önce`; };
let app, country = '';

/* ---------- haber bandı ---------- */
// Başlıkları GitHub her saat "haber" dalına yazar. Adres siteden türetilir; hesap adı değişse de çalışır.
const newsUrl = () => { const m = location.hostname.match(/^([\w-]+)\.github\.io$/), repo = location.pathname.split('/')[1]; return m && repo ? `https://raw.githubusercontent.com/${m[1]}/${repo}/haber/news.json` : 'data/news.json'; };
let stopped = still;
async function news() {
  if (!on.news) return showNews([]);
  try { const d = await json(newsUrl()); showNews(Date.now() - Date.parse(d.generated) < 12 * 36e5 ? d.items : []); } catch { if (!$('band').children.length) showNews([]); }
}
let lastNews = '';
function showNews(items) {
  const has = items.length > 0; $('ticker').hidden = !has; document.body.classList.toggle('hasnews', has);
  const sig = JSON.stringify(items); if (sig === lastNews) return; lastNews = sig;
  const run = copy => { const d = el('div', { className: 'run' }, ...items.filter(i => /^https:/.test(i.u)).map(i => el('a', { href: i.u, target: '_blank', rel: 'noopener noreferrer', tabIndex: copy ? -1 : 0 }, el('b', { textContent: i.s }), i.t))); if (copy) d.setAttribute('aria-hidden', 'true'); return d; };
  $('band').replaceChildren(...(has ? still ? [run()] : [run(), run(true)] : []));
  if (has) $('band').style.setProperty('--dur', Math.round($('band').firstChild.scrollWidth / 55) + 's');
}
function paintStop() { $('ticker').classList.toggle('stopped', stopped); $('bandstop').textContent = stopped ? '▶' : '❚❚'; $('bandstop').setAttribute('aria-label', stopped ? 'Haber bandını yürüt' : 'Haber bandını durdur'); $('bandstop').title = $('bandstop').getAttribute('aria-label'); }

/* ---------- depremler ---------- */
let quakes = [];
const TR_DIR = { N: 'kuzeyi', S: 'güneyi', E: 'doğusu', W: 'batısı', NE: 'kuzeydoğusu', NW: 'kuzeybatısı', SE: 'güneydoğusu', SW: 'güneybatısı', NNE: 'kuzeydoğusu', ENE: 'kuzeydoğusu', NNW: 'kuzeybatısı', WNW: 'kuzeybatısı', SSE: 'güneydoğusu', ESE: 'güneydoğusu', SSW: 'güneybatısı', WSW: 'güneybatısı' };
function where(place) { const m = (place || '').match(/^(\d+) km ([NSEW]{1,3}) of (.+)$/); return m ? `${m[3].split(',')[0]}, ${m[1]} km ${TR_DIR[m[2]] || ''}` : place || ''; }
const mag = q => q.mag.toLocaleString('tr', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
async function loadQuakes() {
  if (!on.quakes) { quakes = []; return paintQuakes(); }
  try {
    const d = await json('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson');
    quakes = d.features.filter(f => f.properties.type === 'earthquake' && Number.isFinite(f.properties.mag)).map(f => ({ id: f.id, mag: f.properties.mag, time: f.properties.time, place: where(f.properties.place), lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], depth: f.geometry.coordinates[2] }));
  } catch { quakes = quakes.filter(q => Date.now() - q.time < 864e5); }
  paintQuakes();
}
function paintQuakes() {
  map.setQuakes(quakes); wake(); if (!quakes.length) $('quake').hidden = true;
  const top = [...quakes].sort((a, b) => b.mag - a.mag).slice(0, 5); $('quakebox').hidden = !top.length;
  $('quakelist').replaceChildren(...top.map(q => el('button', { onclick: () => { app.showMap(); map.fly([q.lon, q.lat]); showQuake(q); } }, el('strong', { textContent: mag(q) }), el('span', {}, el('b', { textContent: q.place }), el('small', { textContent: ago(q.time) })))));
}
function showQuake(q) {
  const cc = map.nearest([q.lon, q.lat]), n = cc && app.count(cc); $('quake').hidden = false;
  $('quake').replaceChildren(el('strong', { textContent: mag(q) }), el('span', {}, el('b', { textContent: q.place }), el('small', { textContent: `${ago(q.time)} · ${num(Math.max(0, Math.round(q.depth)))} km derinlik` })),
    ...(n ? [el('button', { textContent: countryName(cc) + ' haberleri', onclick: () => { $('quake').hidden = true; app.newsOf(cc); } })] : []), el('button', { className: 'x', textContent: '✕', 'aria-label': 'Deprem bilgisini kapat', onclick: () => { $('quake').hidden = true; } }));
}

/* ---------- hava durumu ---------- */
const CODES = [[[0], 'açık', 'sun'], [[1, 2], 'parçalı bulutlu', 'part'], [[3], 'kapalı', 'cloud'], [[45, 48], 'sisli', 'fog'], [[51, 53, 55, 56, 57], 'çiseleyen yağmur', 'rain'], [[61, 80], 'hafif yağmur', 'rain'], [[63, 81, 66], 'yağmurlu', 'rain'], [[65, 82, 67], 'kuvvetli yağmur', 'rain'], [[71, 85, 77], 'hafif kar', 'snow'], [[73], 'karlı', 'snow'], [[75, 86], 'yoğun kar', 'snow'], [[95, 96, 99], 'gök gürültülü sağanak', 'storm']];
const POWER = { 51: .3, 53: .4, 55: .5, 56: .4, 57: .5, 61: .45, 80: .5, 63: .75, 81: .8, 66: .7, 65: 1, 82: 1, 67: 1, 71: .4, 85: .5, 77: .4, 73: .7, 75: 1, 86: 1, 95: .9, 96: 1, 99: 1 };
const cloud = 'M7 19a4.500 4.500 0 0 1-.4-9A6 6 0 0 1 18 11.500a3.800 3.800 0 0 1-.5 7.500z', small = 'M7 15a4 4 0 0 1-.3-8A5.500 5.500 0 0 1 17 8.500a3.300 3.300 0 0 1-.4 6.500z';
const ICON = {
  sun: '<circle cx="12" cy="12" r="4.500" fill="#ffc94d"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="#ffc94d" stroke-width="2" stroke-linecap="round"/>',
  moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z" fill="#ffe3a0"/>',
  part: `<circle cx="16" cy="8" r="4.500" fill="#ffc94d"/><path d="${cloud}" fill="#e6eded"/>`, cloud: `<path d="${cloud}" fill="#c3cfd0"/>`,
  fog: '<path d="M4 8h16M2 12h16M6 16h16" stroke="#c3cfd0" stroke-width="2.200" stroke-linecap="round"/>',
  rain: `<path d="${small}" fill="#c3cfd0"/><path d="M8 17.500l-1 3M12.500 17.500l-1 3M17 17.500l-1 3" stroke="#7cc8ff" stroke-width="2" stroke-linecap="round"/>`,
  snow: `<path d="${small}" fill="#c3cfd0"/><g fill="#fff"><circle cx="7" cy="19" r="1.400"/><circle cx="12" cy="20.500" r="1.400"/><circle cx="17" cy="19" r="1.400"/></g>`,
  storm: `<path d="${small}" fill="#c3cfd0"/><path d="M13 13l-4 5h3l-1 4 4.500-5.500h-3z" fill="#ffc94d"/>`,
};
let caps, falling = null; const known = new Map();
async function weather() {
  const cc = country, hide = () => { if (cc !== country) return; $('weather').hidden = $('weatherline').hidden = true; falling = null; wake(); };
  if (!on.weather || !cc) return hide();
  try {
    caps ??= await json('data/capitals.json'); const c = caps[cc]; if (!c) return hide();
    let w = known.get(cc);
    if (!w || Date.now() - w.at > 15 * 6e4) { const d = (await json(`https://api.open-meteo.com/v1/forecast?latitude=${c[1]}&longitude=${c[2]}&current=temperature_2m,weather_code,is_day`)).current; if (!Number.isFinite(d?.temperature_2m)) throw 0; w = { at: Date.now(), deg: Math.round(d.temperature_2m), code: d.weather_code, day: d.is_day }; known.set(cc, w); }
    if (cc !== country || !on.weather) return;
    const [, text, icon] = CODES.find(([l]) => l.includes(w.code)) || [0, '', 'cloud'], deg = String(w.deg).replace(/^-0$/, '0').replace('-', '−') + '°';
    const pic = ICON[icon === 'sun' && !w.day ? 'moon' : icon];   // sabit çizim, dış veri içermez
    $('weather').hidden = $('weatherline').hidden = false; $('weathericon').innerHTML = pic; $('weatherdeg').textContent = deg; $('weathercity').textContent = c[0];
    $('weather').title = $('weatherline').textContent = `${c[0]} ${deg}${text ? ', ' + text : ''}`;
    falling = icon === 'rain' || icon === 'storm' ? { kind: 'rain', power: POWER[w.code] } : icon === 'snow' ? { kind: 'snow', power: POWER[w.code] } : null; wake();
  } catch { hide(); }
}

/* ---------- yağmur, kar ve deprem halkaları: tek hafif tuval ---------- */
const fx = $('fx'), c = fx.getContext('2d'), stage = $('stage'); let timer = null, drops = [], W = 0, H = 0;
const mapSeen = () => ['none', 'dock'].includes(document.body.dataset.view);
const wanted = () => !document.hidden && $('multi').hidden && document.body.dataset.view !== 'tvfull' && (falling && !still || quakes.length && mapSeen());
function wake() { if (!timer && wanted()) { timer = setInterval(frame, 45); frame(); } }
function frame() {
  if (!wanted()) { clearInterval(timer); timer = null; c.clearRect(0, 0, W, H); return; }
  const dpr = Math.min(devicePixelRatio || 1, 2), r = stage.getBoundingClientRect();
  if (fx.width !== Math.round(r.width * dpr) || fx.height !== Math.round(r.height * dpr)) { W = r.width; H = r.height; fx.width = Math.round(W * dpr); fx.height = Math.round(H * dpr); drops = []; }
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  if (quakes.length && mapSeen()) rings(r);
  if (falling && !still) fall();
}
function rings(r) {
  const m = $('map').getBoundingClientRect(), now = Date.now(); c.save(); c.beginPath(); c.rect(m.left - r.left, m.top - r.top, m.width, m.height); c.clip(); c.translate(m.left - r.left, m.top - r.top);
  quakes.forEach((q, i) => {
    const p = map.point([q.lon, q.lat]); if (!p || p[0] < -40 || p[1] < -40 || p[0] > m.width + 40 || p[1] > m.height + 40) return;
    const size = 3 + (q.mag - 2.5) * 2.2, big = 8 + (q.mag - 2.5) * 9, fresh = now - q.time < 36e5 * 3;
    c.strokeStyle = c.fillStyle = '#6ff3ff'; c.globalAlpha = fresh ? 1 : .8; c.beginPath(); c.arc(p[0], p[1], Math.max(2, size * .6), 0, 7); c.fill();
    if (q.mag < 4 && !fresh) return;   // küçükler nokta olarak kalır
    for (const k of still ? [.5] : [0, .5]) { const u = still ? k : (now / 2600 + i * .37 + k) % 1; c.globalAlpha = (1 - u) * .9; c.lineWidth = 2; c.beginPath(); c.arc(p[0], p[1], size * .6 + u * big, 0, 7); c.stroke(); }
  });
  c.restore(); c.globalAlpha = 1;
}
function fall() {
  const snow = falling.kind === 'snow', n = Math.round(Math.min(150, W * H / 6500) * falling.power);
  while (drops.length < n) drops.push({ x: Math.random() * W, y: Math.random() * H, s: .5 + Math.random() * .8, a: Math.random() * 7 }); drops.length = n;
  c.strokeStyle = 'rgba(170,215,245,.5)'; c.fillStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.3; c.beginPath();
  for (const d of drops) {
    if (snow) { d.a += .04; d.y += 2.2 * d.s; d.x += Math.sin(d.a) * .8; c.moveTo(d.x + 2 * d.s, d.y); c.arc(d.x, d.y, 2 * d.s, 0, 7); }
    else { d.y += 19 * d.s; d.x -= 2.5 * d.s; c.moveTo(d.x, d.y); c.lineTo(d.x + 2.2 * d.s, d.y - 15 * d.s); }
    if (d.y > H + 16) { d.y = -10; d.x = Math.random() * (W + 40); }
  }
  snow ? c.fill() : c.stroke();
}

export const live = {
  init(a) {
    app = a; map.onQuake(showQuake);
    const buttons = [['news', 'Haber bandı', news], ['quakes', 'Depremler', loadQuakes], ['weather', 'Hava durumu', weather]];
    $('livekeys').replaceChildren(...buttons.map(([k, name, go]) => { const b = el('button', { textContent: name, 'aria-pressed': on[k], onclick: () => { on[k] = !on[k]; store.set('live', on); b.setAttribute('aria-pressed', on[k]); go(); } }); return b; }));
    $('bandstop').onclick = () => { stopped = !stopped; paintStop(); }; paintStop();
    const every = (f, min) => { f(); let last = Date.now(); const due = () => { if (!document.hidden && Date.now() - last > min * 6e4) { last = Date.now(); f(); } }; setInterval(due, 6e4); document.addEventListener('visibilitychange', due); };
    every(news, 15); every(loadQuakes, 5); every(weather, 15);
    document.addEventListener('visibilitychange', wake); new MutationObserver(wake).observe(document.body, { attributeFilter: ['data-view'] }); new MutationObserver(wake).observe($('multi'), { attributeFilter: ['hidden'] });
  },
  country(cc) { if (cc !== country) { country = cc; weather(); } },
};
