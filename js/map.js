/* global d3, topojson */
import { $ } from './util.js';

const canvas = $('map'), ctx = canvas.getContext('2d');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let fine, coarse, W = 0, H = 0, dpr = 1, globe = false, rot = [-30, -25], t = d3.zoomIdentity, prev = t, moving = false, settle, frame, flatPaths;
let counts = new Map(), steps = () => 0, selected = '', dots = [], active = null, hover = null, pick = () => {}, pickDot = () => {}, quakes = [], pickQuake = () => {}, label = () => '';
let col = {};
const coarsePointer = matchMedia('(pointer:coarse)').matches;

const flat = d3.geoNaturalEarth1(), ortho = d3.geoOrthographic().clipAngle(90);
const colours = () => { const p = document.createElement('i'); document.body.append(p);
  for (const k of ['sea', 'sea2', 'l0', 'l1', 'l2', 'l3', 'l4', 'edge', 'hot', 'onsea']) { p.style.color = `var(--${k})`; col[k] = getComputedStyle(p).color; } p.remove(); };
const base = () => Math.min(W, H) / 2 * .84;

function resize() {
  const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return;
  W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = W * dpr; canvas.height = H * dpr;
  // Dar ekranda dünya küçülüp kaybolmasın: yüksekliğin en az %62'sini doldur
  const k = Math.max(W / 5.6, H * .62 / 2.75);
  flat.scale(Math.min(k, W / 3.2)).translate([W / 2, H / 2 + 4]);
  flatPaths = null; if (shade) shade.paths = null; zoom.extent([[0, 0], [W, H]]).translateExtent([[-W * .35, -H * .35], [W * 1.35, H * 1.35]]); draw();
}
const project = p => globe ? (d3.geoDistance(p, [-rot[0], -rot[1]]) < Math.PI / 2 ? ortho(p) : null) : t.apply(flat(p));
/* ---------- gece ve gündüz ---------- */
let night = true, shade = null, lights = [];
function sun(d = new Date()) {   // güneşin tepede olduğu nokta
  const day = (d - Date.UTC(2000, 0, 1, 12)) / 864e5, r = Math.PI / 180;
  const g = (357.529 + .98560028 * day) * r, q = 280.459 + .98564736 * day, l = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * r, e = 23.439 * r;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / r, dec = Math.asin(Math.sin(e) * Math.sin(l)) / r, gmst = (18.697374558 + 24.06570982441908 * day) * 15;
  return [((ra - gmst + 540) % 360 + 360) % 360 - 180, dec];
}
function shadeAt() {
  const now = Math.floor(Date.now() / 6e4); if (shade?.now === now) return shade;
  const s = sun(), dark = [s[0] > 0 ? s[0] - 180 : s[0] + 180, -s[1]];
  // Alacakaranlık: iç içe üç daire
  return shade = { now, dark, rings: [90, 84, 77].map(a => d3.geoCircle().center(dark).radius(a).precision(3)()), paths: null };
}
const isNight = (p, s) => d3.geoDistance(p, s.dark) < 84 * Math.PI / 180;
function paintNight() {
  const s = shadeAt(); ctx.fillStyle = 'rgba(3,10,22,.24)';
  if (globe) { const p = d3.geoPath(ortho, ctx); for (const c of s.rings) { ctx.beginPath(); p(c); ctx.fill(); } }
  else { if (!s.paths) { const p = d3.geoPath(flat); s.paths = s.rings.map(c => new Path2D(p(c) || '')); } ctx.save(); ctx.translate(t.x, t.y); ctx.scale(t.k, t.k); for (const c of s.paths) ctx.fill(c); ctx.restore(); }
  // Gece tarafındaki ülkelerin yayın ışıkları: kanal sayısı arttıkça büyür
  for (const l of lights) {
    if (!isNight(l.at, s)) continue; const q = project(l.at); if (!q || q[0] < -20 || q[1] < -20 || q[0] > W + 20 || q[1] > H + 20) continue;
    const r = l.r * Math.min(1.9, Math.sqrt(t.k)) * Math.max(.7, Math.min(1, W / 700)), g = ctx.createRadialGradient(...q, 0, ...q, r * 3.2);
    g.addColorStop(0, 'rgba(255,240,200,.95)'); g.addColorStop(.22, 'rgba(255,205,120,.42)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(...q, r * 3.2, 0, 7); ctx.fill();
  }
}
const light = () => { lights = fine ? [...counts].filter(([, n]) => n > 0).map(([c, n]) => ({ at: map.centre(c), r: .8 + Math.log10(n) * .95 })).filter(l => l.at) : []; };
setInterval(() => { if (night && !document.hidden) draw(); }, 6e4);
const fill = code => code === selected && code ? col.hot : col['l' + steps(code)];

function draw() { frame ??= requestAnimationFrame(() => { frame = null; paint(); }); }
function paint() {
  if (!fine || !W) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineJoin = 'round';
  if (globe) {
    ortho.rotate(rot).translate([W / 2, H / 2 + 8]).scale(base() * t.k);
    const p = d3.geoPath(ortho, ctx);
    ctx.beginPath(); p({ type: 'Sphere' }); ctx.fillStyle = col.sea2; ctx.fill();
    ctx.strokeStyle = col.edge; ctx.lineWidth = .7;
    for (const f of (moving ? coarse : fine)) { ctx.beginPath(); p(f); ctx.fillStyle = fill(f.id); ctx.fill(); ctx.stroke(); if (f === hover) { ctx.save(); ctx.strokeStyle = col.onsea; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); } }
  } else {
    // Yollar bir kez hesaplanır; kaydırma ve yakınlaştırma yalnızca dönüşümdür
    if (!flatPaths) { const p = d3.geoPath(flat); flatPaths = new Map(fine.map(f => [f, new Path2D(p(f) || '')])); }
    ctx.translate(t.x, t.y); ctx.scale(t.k, t.k); ctx.strokeStyle = col.edge; ctx.lineWidth = .7 / t.k;
    for (const [f, p] of flatPaths) { ctx.fillStyle = fill(f.id); ctx.fill(p); ctx.stroke(p); }
    if (hover && flatPaths.has(hover)) { ctx.strokeStyle = col.onsea; ctx.lineWidth = 2 / t.k; ctx.stroke(flatPaths.get(hover)); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  if (night) paintNight();
  if (dots.length) {
    ctx.fillStyle = col.hot; ctx.strokeStyle = col.l4; ctx.lineWidth = 1;
    const r = Math.min(5, 2.2 + t.k * .35);
    for (const d of dots) { const q = project([d.lon, d.lat]); if (!q || q[0] < -9 || q[1] < -9 || q[0] > W + 9 || q[1] > H + 9) continue; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.fill(); ctx.stroke(); }
  }
  const a = active && project(active);
  if (a) { ctx.strokeStyle = col.onsea; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(a[0], a[1], 11, 0, 7); ctx.stroke(); ctx.fillStyle = col.hot; ctx.beginPath(); ctx.arc(a[0], a[1], 6, 0, 7); ctx.fill(); }
}

const zoom = d3.zoom().scaleExtent([1, 14]).on('zoom', e => {
  t = e.transform;
  if (globe && e.sourceEvent && t.k === prev.k) {
    const s = 57.3 / (base() * t.k);
    rot = [rot[0] + (t.x - prev.x) * s, Math.max(-85, Math.min(85, rot[1] - (t.y - prev.y) * s))];
  }
  prev = t; moving = true; clearTimeout(settle); settle = setTimeout(() => { moving = false; draw(); }, 160); draw();
});
const sel = d3.select(canvas);

function at(x, y) {
  const near = dots.reduce((b, d) => { const q = project([d.lon, d.lat]); if (!q) return b; const m = Math.hypot(q[0] - x, q[1] - y); return m < b.m ? { m, d } : b; }, { m: 10 }).d;
  if (near) return { dot: near };
  const quake = quakes.reduce((b, d) => { const q = project([d.lon, d.lat]); if (!q) return b; const m = Math.hypot(q[0] - x, q[1] - y); return m < b.m ? { m, d } : b; }, { m: coarsePointer ? 18 : 11 }).d;
  if (quake) return { quake };
  if (globe && Math.hypot(x - W / 2, y - H / 2 - 8) > base() * t.k) return {};
  const p = globe ? ortho.invert([x, y]) : flat.invert(t.invert([x, y]));
  if (!p || !p.every(Number.isFinite)) return {};
  return { country: fine?.find(f => { const b = f.box ??= d3.geoBounds(f); const inLon = b[0][0] <= b[1][0] ? p[0] >= b[0][0] && p[0] <= b[1][0] : p[0] >= b[0][0] || p[0] <= b[1][0]; return inLon && p[1] >= b[0][1] && p[1] <= b[1][1] && d3.geoContains(f, p); }) };
}

export const map = {
  async init(onPick, onDot, onLabel) {
    pick = onPick; pickDot = onDot; label = onLabel; colours();
    const load = async r => { const x = await fetch(`data/world-${r}.json`); if (!x.ok) throw new Error('Harita verisi alınamadı'); const j = await x.json(); return topojson.feature(j, j.objects.countries).features.filter(f => f.id !== 'AQ'); };
    fine = coarse = await load('110m');           // önce hafif harita görünsün
    sel.call(zoom).on('dblclick.zoom', null); new ResizeObserver(resize).observe(canvas); resize();
    sel.on('click', e => { const r = at(e.offsetX, e.offsetY); if (r.dot) pickDot(r.dot); else if (r.quake) pickQuake(r.quake); else if (r.country) pick(r.country.id, r.country.properties.name); });
    sel.on('pointermove', e => {
      if (e.pointerType === 'touch' || e.buttons) { $('tip').hidden = true; return; }
      const r = at(e.offsetX, e.offsetY), tip = $('tip'), text = r.dot ? r.dot.name : r.quake ? `Deprem ${r.quake.mag.toLocaleString('tr', { maximumFractionDigits: 1 })} · ${r.quake.place}` : r.country ? label(r.country.id, r.country.properties.name) : '';
      tip.hidden = !text; tip.textContent = text; const half = tip.offsetWidth / 2 + 6; tip.style.left = Math.max(half, Math.min(W - half, e.offsetX)) + 'px'; tip.style.top = Math.max(50, e.offsetY) + 'px';
      canvas.style.cursor = text ? 'pointer' : ''; if (hover !== r.country) { hover = r.country; draw(); }
    }).on('pointerleave', () => { $('tip').hidden = true; hover = null; draw(); });
    load('50m').then(f => { fine = f; flatPaths = null; hover = null; light(); draw(); }).catch(() => {});
  },
  setCounts(m) {
    counts = m; const v = [...m.values()].filter(Boolean).sort(d3.ascending), q = [.35, .65, .88].map(p => d3.quantile(v, p));
    steps = c => { const n = counts.get(c); return !n ? 0 : 1 + q.filter(x => n > x).length; }; light(); draw();
  },
  setDots(d) { dots = d.filter(s => Number.isFinite(s.lat) && Number.isFinite(s.lon) && (s.lat || s.lon)); draw(); },
  setActive(item) {
    if (!item) active = null;
    else if (item.lat || item.lon) active = [item.lon, item.lat];
    else active = this.centre(item.cc);
    draw();
  },
  centre(cc) {   // çok parçalı ülkelerde (ABD, Fransa) en büyük parçanın merkezi
    const f = cc && fine?.find(x => x.id === cc); if (!f) return null;
    const polys = f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates.map(c => ({ type: 'Polygon', coordinates: c })) : [f.geometry];
    return d3.geoCentroid(d3.greatest(polys, p => d3.geoArea(p)));
  },
  select(cc, fly = true) {
    selected = cc; draw(); if (!fly || !W) return;
    const c = this.centre(cc), ms = still ? 0 : 650;
    if (!cc) return this.reset(); if (!c) return;
    if (globe) {
      const from = rot, to = [-c[0], -c[1]]; to[0] = from[0] + ((to[0] - from[0] + 540) % 360 + 360) % 360 - 180;
      if (!ms) { rot = to; return draw(); }
      const i = d3.interpolateArray(from.slice(), to), timer = d3.timer(e => { const u = Math.min(1, e / ms); rot = i(d3.easeCubicInOut(u)).slice(); moving = u < 1; draw(); if (u === 1) timer.stop(); });
    } else { const [x, y] = flat(c), k = Math.max(3, t.k); sel.transition().duration(ms).call(zoom.transform, d3.zoomIdentity.translate(W / 2, H / 2).scale(k).translate(-x, -y)); }
  },
  recolour() { colours(); draw(); },
  setQuakes(q) { quakes = q; }, onQuake(f) { pickQuake = f; }, point: p => W ? project(p) : null,
  // Denizdeki deprem için en yakın ülke; 600 km içinde yoksa boş
  nearest(p) {
    const hit = coarse?.find(f => d3.geoContains(f, p)); if (hit) return hit.id; let best = '', d = 600 / 6371;
    for (const f of coarse || []) for (const poly of f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates]) for (const q of poly[0]) { const m = d3.geoDistance(p, q); if (m < d) { d = m; best = f.id; } }
    return best;
  },
  fly(p) {
    if (globe) { rot = [-p[0], -p[1]]; return draw(); }
    const [x, y] = flat(p); sel.transition().duration(still ? 0 : 650).call(zoom.transform, d3.zoomIdentity.translate(W / 2, H / 2).scale(Math.max(3, t.k)).translate(-x, -y));
  },
  toggleNight(v) { night = v ?? !night; draw(); return night; },
  by(k) { sel.transition().duration(still ? 0 : 200).call(zoom.scaleBy, k); },
  reset() { sel.transition().duration(still ? 0 : 450).call(zoom.transform, d3.zoomIdentity); },
  toggleGlobe() {
    globe = !globe; const c = this.centre(selected); if (globe && c) rot = [-c[0], -c[1]];
    zoom.translateExtent(globe ? [[-Infinity, -Infinity], [Infinity, Infinity]] : [[-W * .35, -H * .35], [W * 1.35, H * 1.35]]);
    sel.call(zoom.transform, d3.zoomIdentity); moving = false; draw(); return globe;
  },
};
