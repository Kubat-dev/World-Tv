import { $, el, fold, countryName, langName, num, CATS, TAGS, store, toast, copy, logo } from './util.js';
import { tv, loadTv, risky, closed, radioSearch, radioById, radioClick, radioCounts, PAGE, parseM3u, toM3u } from './data.js';
import { map } from './map.js';
import { player, describe } from './player.js';
import { multi } from './multi.js';
import { studio } from './studio.js';
import { initVoice } from './voice.js';
import './light.js';
import { theme } from './theme.js';
import { live as info } from './live.js';
import { initTools, tvMode, tvKey, enterFull, showInfo, tour, toolsResult, sendFavs, receiveFavs } from './tools.js';

const HOME = 'TR';   // adres boşken açılışta gelen ülke
const S = { tab: 'studio', cc: '', q: '', cat: '', lang: '', tag: '', tvSort: 'best', radioSort: 'clickcount', safe: store.get('safe', false) };
let favs = store.get('favs', []), recents = store.get('recents', []), mine = store.get('m3u', []), dead = store.get('dead', {});
let shown = [], cursor = 0, queue = [], radioCc = null, loadId = 0, more = null, sleepTimer;
const mode = () => (S.tab === 'radio' ? 'radio' : 'tv');
const collate = new Intl.Collator('tr', { numeric: true }).compare;
const same = (a, b) => a && b && a.kind === b.kind && a.id === b.id;
// Kaydedilen kopya sade kalsın; TV kayıtları açılırken güncel katalogdan tazelenir
const slim = ({ key, no, ...i }) => i;
const fresh = i => (i.kind === 'tv' && tv.byId.get(i.id)) || i;
const isFav = i => favs.some(f => same(f, i));

/* ---------- kanal numaraları: her favorinin kalıcı bir numarası vardır ---------- */
const freeNo = () => { const used = new Set(favs.map(f => f.no)); let n = 1; while (used.has(n)) n++; return n; };
const noOf = i => favs.find(f => same(f, i))?.no;
const byNo = () => favs.sort((a, b) => a.no - b.no);
for (const f of favs) f.no ??= freeNo();   // numaradan önce eklenmiş favoriler
byNo();
function setNo(i, n) {
  const f = favs.find(x => same(x, i)), other = favs.find(x => x.no === n);
  if (f && Number.isInteger(n) && n > 0 && n < 1000 && f !== other) { if (other) other.no = f.no; f.no = n; byNo(); store.set('favs', favs); }
  render(); marks();
}
let dialled = '', dialTimer;
function dial(d) {
  dialled = (dialled + d).slice(-3); $('dialled').textContent = dialled; toast(dialled); clearTimeout(dialTimer);
  dialTimer = setTimeout(() => {
    const n = +dialled, f = favs.find(x => x.no === n); dialled = ''; $('dialled').textContent = 'Numara tuşla';
    if (!f) return toast(favs.length ? `${n} numarada kanal yok.` : 'Önce yıldızla favori ekle; her favori bir numara alır.');
    $('pad').hidden = true; $('keys').setAttribute('aria-expanded', false); queue = favs.map(fresh); start(fresh(f), true);
  }, 1300);
}

/* ---------- liste ---------- */
const observer = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) more?.(); }, { root: $('list'), rootMargin: '500px' });
const DAY = 864e5;
function row(i) {
  const failedAt = dead[i.kind + i.id], star = el('button', { className: 'star', textContent: isFav(i) ? '★' : '☆', 'aria-label': i.name + ' favori', 'aria-pressed': isFav(i), title: 'Favori' });
  star.onclick = () => toggleFav(i);
  const note = failedAt && Date.now() - failedAt < DAY ? 'Son denemede açılmadı · ' : i.kind === 'tv' && closed(i) ? 'Kapalı olabilir · ' : '';
  const no = S.tab === 'fav' && noOf(i);
  const box = no ? el('input', { className: 'no', type: 'number', min: 1, max: 999, inputMode: 'numeric', value: no, title: 'Kanal numarası', 'aria-label': i.name + ' kanal numarası', onfocus: e => e.target.select(), onchange: e => setNo(i, +e.target.value) }) : null;
  const r = el('div', { className: 'row' + (same(i, player.item) ? ' on' : '') }, box, el('button', { className: 'go', onclick: () => start(i) }, logo(i), el('span', { className: 'txt2' }, el('span', { className: 'name', textContent: i.name }), el('span', { className: 'meta', textContent: note + describe(i) }))), star);
  r.item = i; return r;
}
function countryRow([cc, n], max) {
  const r = el('div', { className: 'row' }, el('button', { className: 'go', onclick: () => choose(cc) }, el('span', { className: 'txt2' }, el('span', { className: 'name', textContent: countryName(cc) }), el('span', { className: 'bar' })), el('span', { className: 'num', textContent: num(n) })));
  r.querySelector('.bar').style.width = Math.max(1, Math.sqrt(n / max) * 100) + '%'; return r;
}
const act = (textContent, onclick) => el('button', { className: 'act', textContent, onclick });
function message(text, ...acts) { observer.disconnect(); more = null; $('list').replaceChildren(el('div', { className: 'empty' }, el('p', { textContent: text }), ...acts)); }
const acts = (...a) => el('div', { className: 'acts' }, ...a);

function paged(items, head = [], tail = [], fetchMore = null) {
  shown = items; cursor = 0; const list = $('list'), sentinel = el('div'); sentinel.style.height = '1px';
  list.replaceChildren(...head, sentinel, ...tail); list.scrollTop = 0; let busy = false; const id = loadId;
  more = async () => {
    if (busy) return;
    if (cursor < shown.length) { sentinel.before(...shown.slice(cursor, cursor + 60).map(row)); cursor += 60; observer.unobserve(sentinel); observer.observe(sentinel); return; }
    if (!fetchMore) return;
    busy = true;
    try { const add = await fetchMore(shown.length); if (id !== loadId) return; if (add.length < PAGE) fetchMore = null; const have = new Set(shown.map(x => x.id)); shown.push(...add.filter(x => !have.has(x.id))); if (mode() === 'radio') { dotsFrom(shown); setCount(); } }
    catch { fetchMore = null; } finally { busy = false; }
    if (cursor < shown.length) more();
  };
  observer.disconnect(); more();
  function setCount() { $('count').textContent = num(shown.length) + (fetchMore ? '+' : '') + ' istasyon'; }
  if (mode() === 'radio' && S.tab === 'radio') setCount();
}
const countries = counts => { const q = fold(S.q); return [...counts].filter(([c]) => !q || fold(countryName(c)).includes(q)).sort((a, b) => b[1] - a[1]); };
const countryBlock = list => { const max = list[0]?.[1] || 1; return list.map(c => countryRow(c, max)); };
const worldwide = () => (S.cc && S.q ? [acts(act(`“${S.q}” için tüm dünyada ara`, () => choose('')))] : []);

function renderTv() {
  const q = fold(S.q).split(/\s+/).filter(Boolean), filtered = S.q || S.cat || S.lang;
  $('title').textContent = S.cc ? countryName(S.cc) : filtered ? 'Tüm dünya' : 'Ülkeler';
  if (!S.cc && !filtered) { const c = countries(tv.counts); shown = []; more = null; observer.disconnect(); $('count').textContent = num(c.length) + ' ülke'; $('list').replaceChildren(...countryBlock(c)); $('list').scrollTop = 0; return; }
  const items = tv.all.filter(c => (!S.cc || c.cc === S.cc) && (!S.cat || c.cats.includes(S.cat)) && (!S.lang || c.langs.includes(S.lang)) && (!S.safe || !risky(c)) && q.every(w => c.key.includes(w)));
  const recentlyDead = c => Date.now() - (dead['tv' + c.id] || 0) < DAY;
  // Türkçe harf duyarlı ad sırası katalogda hazır; "önerilen" açılma olasılığını öne alır
  if (S.tvSort === 'best') { const w = c => (closed(c) ? 8 : 0) + (recentlyDead(c) ? 4 : 0) + (risky(c) ? 2 : 0) + (q.length && !c.key.startsWith(q[0]) ? 1 : 0); items.sort((a, b) => w(a) - w(b)); }
  $('count').textContent = num(items.length) + ' kanal';
  const found = !S.cc && S.q ? countries(tv.counts).slice(0, 4) : [];
  if (!items.length && !found.length) return message('Bu aramaya uyan kanal yok.', ...worldwide(), act('Filtreleri temizle', resetFilters));
  paged(items, countryBlock(found), worldwide());
}
async function renderRadio() {
  const id = loadId; $('title').textContent = S.cc ? countryName(S.cc) : S.q || S.tag ? 'Tüm dünya' : 'Dünyada en çok dinlenenler'; $('count').textContent = '';
  message('İstasyonlar yükleniyor…');
  const query = { cc: S.cc, name: S.q.trim(), tag: S.tag, order: S.radioSort };
  try {
    const items = await radioSearch(query); if (id !== loadId) return;
    const found = !S.cc && S.q && radioCc ? countries(radioCc).slice(0, 4) : [];
    if (!items.length && !found.length) return message('Bu aramaya uyan istasyon yok.', ...worldwide(), act('Filtreleri temizle', resetFilters));
    paged(items, countryBlock(found), worldwide(), items.length < PAGE ? null : offset => radioSearch({ ...query, offset }));
    dotsFrom(items);
  } catch (e) { if (id === loadId) message(e.message + ' İnternet bağlantını denetleyip yeniden dene.', act('Yeniden dene', render)); }
}
let worldDots = [];
const dotsFrom = items => { if (S.tab === 'radio') map.setDots(S.cc || S.q || S.tag ? items : [...worldDots, ...items]); };
function renderSaved() {
  const fav = S.tab === 'fav', q = fold(S.q), all = (fav ? [...favs, ...mine.filter(m => !isFav(m))] : recents).map(fresh), items = all.filter(i => fold(i.name).includes(q));
  $('title').textContent = fav ? 'Favoriler' : 'Geçmiş'; $('count').textContent = items.length ? num(items.length) + ' yayın' : '';
  const tools = fav ? [act('M3U dosyası ekle', () => $('m3u').click()), ...(favs.length ? [act('Başka cihaza aktar', sendFavs), act('Favorileri M3U indir', exportFavs)] : []), ...(mine.length ? [act('Eklenen listeyi sil', () => { mine = []; store.set('m3u', mine); render(); })] : [])]
    : recents.length ? [act('Geçmişi temizle', () => { recents = []; store.set('recents', recents); render(); })] : [];
  if (!items.length) return message(S.q ? 'Eşleşen kayıt yok.' : fav ? 'Bir yayının yanındaki yıldıza dokun, burada dursun ve bir kanal numarası alsın. Kendi M3U listeni de ekleyebilirsin.' : 'Açtığın yayınlar burada görünür.', ...tools);
  paged(items, tools.length ? [acts(...tools)] : []);
}
function render() {
  info.country(S.cc || HOME); loadId++; const t = S.tab, live = t === 'tv' || t === 'radio', home = t === 'studio';
  $('studio').hidden = !home; $('list').hidden = $('heading').hidden = home; if (!home) studio.leave();
  for (const b of document.querySelectorAll('[data-tab]')) b.setAttribute('aria-selected', b.dataset.tab === t);
  $('back').hidden = !(live && S.cc); $('filters').hidden = !live; $('lang').hidden = t !== 'tv'; $('safewrap').hidden = t !== 'tv';
  $('search').placeholder = t === 'radio' ? 'İstasyon veya ülke ara' : live || home ? 'Kanal veya ülke ara' : 'Kayıtlarda ara';
  if (t !== 'radio') map.setDots([]);
  if (home) { observer.disconnect(); more = null; if (tv.all.length) shown = studio.render(S.cc || HOME); else $('wallempty').hidden = false; return; }
  if (t === 'tv') tv.all.length ? renderTv() : message(tvError || 'TV kataloğu yükleniyor…', ...(tvError ? [act('Yeniden dene', bootTv)] : [])); else if (t === 'radio') renderRadio(); else renderSaved();
}
function fillFilters() {
  const opts = (id, first, rows, val) => { $(id).replaceChildren(...(first ? [el('option', { value: '', textContent: first })] : []), ...rows.map(([value, textContent]) => el('option', { value, textContent }))); $(id).value = val; };
  if (S.tab === 'radio') { opts('cat', 'Tüm türler', Object.entries(TAGS), S.tag); opts('sort', '', [['clickcount', 'En çok dinlenen'], ['votes', 'En çok oy alan'], ['bitrate', 'Ses kalitesi'], ['name', 'Ada göre']], S.radioSort); return; }
  opts('cat', 'Tüm türler', Object.entries(CATS).sort((a, b) => collate(a[1], b[1])), S.cat); opts('sort', '', [['best', 'Önerilen'], ['name', 'Ada göre']], S.tvSort);
  const n = new Map(); for (const c of tv.all) if (!S.cc || c.cc === S.cc) for (const l of c.langs) n.set(l, (n.get(l) || 0) + 1);
  if (S.lang && !n.has(S.lang)) S.lang = '';
  opts('lang', 'Tüm diller', [...n.keys()].map(l => [l, langName(l)]).sort((a, b) => collate(a[1], b[1])), S.lang);
}
function resetFilters() { S.q = S.cat = S.lang = S.tag = ''; S.safe = $('safe').checked = false; $('search').value = ''; fillFilters(); render(); }

/* ---------- gezinme ---------- */
function choose(cc, name) {
  if (cc === '' && name) return toast(name + ' için ayrı bir yayın listesi yok.');
  if (S.tab === 'fav' || S.tab === 'recent') S.tab = 'tv';
  if (cc) { S.q = ''; $('search').value = ''; }
  S.cc = cc; map.select(cc); fillFilters(); render(); hash();
}
function setTab(tab) { S.tab = tab; S.q = $('search').value = ''; fillFilters(); paintCounts(); render(); hash(); }
async function paintCounts() {
  const radio = S.tab === 'radio'; $('legendlabel').textContent = radio ? 'çok istasyon' : 'çok kanal';
  if (!radio) return map.setCounts(tv.counts);
  if (radioCc) return map.setCounts(radioCc);
  try { radioCc = await radioCounts(); if (S.tab === 'radio') map.setCounts(radioCc); worldDots = await radioSearch({ geo: true, limit: 600 }); if (S.tab === 'radio' && !S.cc && !S.q && !S.tag) dotsFrom(shown); } catch { /* liste zaten hatayı gösteriyor */ }
}
let hashing = '';
function hash() {
  const p = new URLSearchParams(); if (S.tab !== 'studio') p.set('sekme', S.tab); if (S.cc) p.set('ulke', S.cc);
  if (player.item && !player.item.id.startsWith('m3u:')) p.set(player.item.kind === 'tv' ? 'kanal' : 'istasyon', player.item.id);
  hashing = p.toString() ? '#' + p : ''; history.replaceState(history.state, '', hashing || location.pathname + location.search);
}
async function fromHash(first) {
  const code = (location.hash.match(/^#aktar=([\w-]+)$/) || [])[1];
  if (code) { history.replaceState(null, '', location.pathname + location.search); hashing = ''; first = true; }
  const p = new URLSearchParams(location.hash.slice(1)), tab = p.get('sekme'), cc = p.get('ulke') || '';
  S.tab = ['tv', 'radio', 'fav', 'recent'].includes(tab) ? tab : 'studio'; S.cc = /^[A-Z]{2}$/.test(cc) ? cc : first && !location.hash ? HOME : '';
  if (code) receiveFavs(code);
  const ch = p.get('kanal'), st = p.get('istasyon');
  map.select(S.cc); fillFilters(); paintCounts(); render();
  let i = null; if (ch) i = tv.byId.get(ch); else if (st) i = await radioById(st).catch(() => null);
  if (i) { if (!same(i, player.item)) start(i); } else if (ch || st) toast('Bağlantıdaki yayın artık katalogda yok.');
}

/* ---------- oynatma ---------- */
const small = matchMedia('(max-width:860px)');
function view(v) { document.body.dataset.view = v; const big = v === 'cinema'; $('resize').textContent = big ? 'Harita' : 'Yayın'; $('resize').title = big ? 'Büyük ekrana haritayı al' : 'Büyük ekrana yayını al'; $('resize').setAttribute('aria-label', $('resize').title); }
let lastKind = '';
function start(i, keepQueue, auto) {
  if (!auto && tour.on) tour.stop();
  if (multi.open) { if (i.kind === 'tv') return multi.put(i); multi.close(); }
  if (keepQueue !== true && shown.some(x => same(x, i))) queue = shown;   // önceki/sonraki, açıldığı listede ilerler
  player.play(i);
  const opened = document.body.dataset.view === 'none';
  if (tvMode.on && i.kind === 'tv') { view('tvfull'); enterFull(); } else if (opened || i.kind !== lastKind) view(i.kind === 'tv' ? 'cinema' : 'dock');
  lastKind = i.kind;
  theme.playing(i); map.setActive(i); recents = [slim(i), ...recents.filter(r => !same(r, i))].slice(0, 60); store.set('recents', recents);
  if (i.kind === 'radio') radioClick(i.id);
  document.title = i.name + ' · Dünya Televizyonları'; marks(); hash();
}
function step(d) { const n = queue.findIndex(x => same(x, player.item)), nx = queue[(n + d + queue.length) % queue.length]; if (nx) start(nx, true); }
function marks() {
  studio.marks();
  for (const r of $('list').querySelectorAll('.row')) if (r.item) { r.classList.toggle('on', same(r.item, player.item)); const s = r.querySelector('.star'), f = isFav(r.item); s.textContent = f ? '★' : '☆'; s.setAttribute('aria-pressed', f); }
  const f = !!player.item && isFav(player.item); $('fav').textContent = f ? '★' : '☆'; $('fav').setAttribute('aria-pressed', f);
  const no = f && noOf(player.item); if (player.item) $('nowname').textContent = (no ? no + ' · ' : '') + player.item.name;
}
function toggleFav(i) {
  favs = isFav(i) ? favs.filter(f => !same(f, i)) : [...favs, { ...slim(i), no: freeNo() }]; byNo();
  if (!store.set('favs', favs)) toast('Tarayıcı depolamaya izin vermiyor; favori bu oturumla sınırlı.'); else if (isFav(i)) toast(`Favorilere eklendi, kanal numarası ${noOf(i)}`);
  marks(); if (S.tab === 'fav') render();
}
function exportFavs() { const u = URL.createObjectURL(new Blob([toM3u(favs.map(f => ({ ...fresh(f), no: f.no })))], { type: 'audio/x-mpegurl' })); el('a', { href: u, download: 'dunya-televizyonlari-favoriler.m3u' }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
async function random() {
  if (S.tab === 'radio') { const pool = shown.length ? shown : await radioSearch({}).catch(() => []); if (pool.length) start(pool[Math.floor(Math.random() * pool.length)]); return; }
  const pool = tv.all.filter(c => c.cc && !risky(c) && (!S.cc || c.cc === S.cc)); if (!pool.length) return toast('Uygun kanal bulunamadı.');
  const i = pool[Math.floor(Math.random() * pool.length)]; if (!S.cc) map.select(i.cc); start(i); if (!S.cc) map.select('', false);
}

/* ---------- olaylar ---------- */
for (const b of document.querySelectorAll('[data-tab]')) b.onclick = () => setTab(b.dataset.tab);
let typing; $('search').oninput = e => { S.q = e.target.value; if (S.tab === 'studio') { S.tab = 'tv'; fillFilters(); } clearTimeout(typing); typing = setTimeout(render, S.tab === 'radio' ? 350 : 120); };
$('cat').onchange = e => { S.tab === 'radio' ? S.tag = e.target.value : S.cat = e.target.value; render(); };
$('lang').onchange = e => { S.lang = e.target.value; render(); };
$('sort').onchange = e => { S.tab === 'radio' ? S.radioSort = e.target.value : S.tvSort = e.target.value; render(); };
$('safe').checked = S.safe; $('safe').onchange = e => { store.set('safe', S.safe = e.target.checked); render(); };
$('back').onclick = () => choose('');
$('zin').onclick = () => map.by(1.6); $('zout').onclick = () => map.by(1 / 1.6); $('zreset').onclick = () => map.reset();
$('globe').onclick = () => $('globe').setAttribute('aria-pressed', map.toggleGlobe()); $('random').onclick = random;
$('keypad').replaceChildren(...'1234567890'.split('').map(d => el('button', { textContent: d, onclick: () => dial(d) })));
$('padclose').onclick = () => { $('pad').hidden = true; $('keys').setAttribute('aria-expanded', false); };
$('keys').onclick = () => { $('pad').hidden = !$('pad').hidden; $('keys').setAttribute('aria-expanded', !$('pad').hidden); };
$('keys2').onclick = () => { $('more').open = false; $('pad').hidden = false; $('keys').setAttribute('aria-expanded', true); };
$('prev').onclick = () => step(-1); $('next').onclick = () => step(1); $('toggle').onclick = () => player.toggle();
$('fav').onclick = () => player.item && toggleFav(player.item);
$('resize').onclick = () => view(document.body.dataset.view === 'cinema' ? 'dock' : 'cinema');
function stop() { player.stop(); theme.playing(null); view('none'); map.setActive(null); document.title = 'Dünya Televizyonları'; marks(); hash(); }
$('close').onclick = () => { tour.stop(); stop(); };
$('full').onclick = () => player.fullscreen(); $('screen').ondblclick = () => player.fullscreen();
$('share').onclick = () => { hash(); copy(location.href, 'Bağlantı kopyalandı'); }; $('copyurl').onclick = () => copy(player.url, 'Yayın adresi kopyalandı');
$('sleep').onchange = e => { clearTimeout(sleepTimer); const m = +e.target.value; if (m) { toast(`${m} dakika sonra durdurulacak`); sleepTimer = setTimeout(() => { player.media.pause(); $('sleep').value = 0; }, m * 6e4); } };
document.addEventListener('click', e => { if (!$('more').contains(e.target)) $('more').open = false; });
$('m3u').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; const items = parseM3u(await f.text()); if (!items.length) return toast('Dosyada yayın bulunamadı.');
  const have = new Set(mine.map(m => m.id)); mine = [...mine, ...items.filter(i => !have.has(i.id) && have.add(i.id))];
  toast(store.set('m3u', mine) ? num(items.length) + ' yayın eklendi' : 'Liste büyük olduğu için yalnızca bu oturumda duracak.'); render();
};
addEventListener('keydown', e => {
  if (tvKey(e)) return e.preventDefault();
  if (document.querySelector('dialog[open]')) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') { $('more').open = false; if (e.target === $('search')) e.target.blur(); return; }
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.key === '/') { e.preventDefault(); return $('search').focus(); }
  if (/^\d$/.test(e.key)) return dial(e.key);
  if (!player.item) return; const k = e.key.toLowerCase();
  if (k === ' ' && !/BUTTON|SUMMARY/.test(e.target.tagName)) player.toggle(); else if (k === 'arrowdown') step(1); else if (k === 'arrowup') step(-1); else if (k === 'f' && player.item.kind === 'tv') player.fullscreen(); else if (k === 'm') toast(player.mute() ? 'Ses kapalı' : 'Ses açık'); else return;
  e.preventDefault();
});
addEventListener('hashchange', () => { if (location.hash !== hashing) fromHash(); });

/* ---------- açılış ---------- */
player.init({
  volume: store.get('volume', 1), onVolume: v => store.set('volume', v), step,
  result(i, ok) { const k = i.kind + i.id; if (ok) delete dead[k]; else dead[k] = Date.now(); dead = Object.fromEntries(Object.entries(dead).filter(([, t]) => Date.now() - t < DAY)); store.set('dead', dead); toolsResult(i, ok); if (!ok && document.body.dataset.view === 'dock') view('cinema'); if (ok && tvMode.on) showInfo(); },
});
initTools({
  start, step, stop, view, hash, favs: () => favs, recents: () => recents,
  back() { if (S.cc) choose(''); },
  visit(tab, cc) { if (S.tab !== tab && S.tab !== 'studio') { S.tab = tab; paintCounts(); } S.cat = S.lang = S.tag = ''; choose(cc); },
  multi(n) {
    const seen = new Set(), pool = [player.item, ...favs.map(fresh)].filter(i => i?.kind === 'tv' && !seen.has(i.id) && seen.add(i.id));
    tour.stop(); stop(); multi.start(n, pool); if (S.tab !== 'tv' && S.tab !== 'fav' && S.tab !== 'studio') setTab('tv');
  },
  importFavs(items, replace) {
    if (replace) favs = [];
    let n = 0;
    for (const i of items) if (!isFav(i)) { favs.push({ ...slim(i), no: favs.some(f => f.no === i.no) ? freeNo() : i.no }); n++; }
    byNo(); store.set('favs', favs); setTab('fav'); marks(); toast(n ? `${n} favori eklendi` : 'Bu favoriler zaten kayıtlıydı');
  },
});
studio.init({ start, choose, render, favs: () => favs.map(fresh), showAll(k) { S.q = $('search').value = ''; if (k === 'fav') return setTab('fav'); S.tab = 'tv'; S.cc ||= HOME; S.cat = k in CATS ? k : ''; S.lang = ''; fillFilters(); render(); hash(); } });
theme.init();
info.init({
  count: cc => tv.counts.get(cc), showMap() { if (document.body.dataset.view === 'cinema') view('dock'); },
  newsOf(cc) { S.tab = 'studio'; S.cc = cc; S.q = $('search').value = ''; map.select(cc); fillFilters(); paintCounts(); if (!studio.pick('news', cc)) toast(countryName(cc) + ' için haber kanalı yok, diğer kanalları gösteriyorum.'); render(); hash(); },
});
$('resume').onclick = () => { const r = recents.map(fresh)[0]; if (r) start(r); else if (shown[0]) start(shown[0]); };
{ const n = store.get('night', true); map.toggleNight(n); $('night2').setAttribute('aria-pressed', n); $('night2').onclick = () => { const v = map.toggleNight(); $('night2').setAttribute('aria-pressed', v); store.set('night', v); }; }
const setVolume = v => { $('volume').value = v; $('volume').oninput({ target: $('volume') }); };
initVoice({
  start, choose, favs: () => favs, media: () => player.media,
  radio(cc) { setTab('radio'); choose(cc); },
  number(n) { for (const d of String(n)) dial(d); },
  kind(k) { if (S.tab !== 'studio') { S.tab = 'studio'; } const ok = studio.pick(k, S.cc || HOME); render(); hash(); return ok; },
  step,
  volume(by) { player.media.muted = false; setVolume(Math.max(.05, Math.min(1, player.media.volume + by))); },
  search(q) { setTab('tv'); S.cc = ''; S.q = $('search').value = q; fillFilters(); render(); hash(); },
  theme: id => theme.set(id),
  act(k) {
    ({ tour: () => $('ktour').click(), tourstop: () => tour.stop(), mute: () => { player.media.muted = true; }, 'pause': () => { if (!player.media.paused) player.toggle(); }, resume: () => { if (!player.item) $('resume').click(); else if (player.media.paused) player.toggle(); },
      close: () => { tour.stop(); stop(); }, full: () => player.fullscreen(), map: () => { if (player.item) view('dock'); }, random, multi: () => $('kmulti').click(), fav: () => { if (player.item && !isFav(player.item)) toggleFav(player.item); } })[k]?.();
  },
});
let tvError = '';
async function bootTv() {
  tvError = ''; if (S.tab === 'tv' || S.tab === 'studio') render();
  try { await loadTv(); $('summary').textContent = `${num(tv.counts.size)} ülkeden ${num(tv.all.length)} TV kanalı. Katalog: ${tv.generated.toLocaleDateString('tr', { day: 'numeric', month: 'long', year: 'numeric' })}`; }
  catch (e) { tvError = e.message; $('summary').textContent = 'TV kataloğu yüklenemedi'; }
}
await Promise.all([bootTv(), map.init(choose, start, (cc, name) => { const n = (S.tab === 'radio' ? radioCc : tv.counts)?.get(cc); return (cc ? countryName(cc) : name) + (n ? ` · ${num(n)} ${S.tab === 'radio' ? 'istasyon' : 'kanal'}` : ' · yayın yok'); }).catch(e => toast(e.message))]);
{ const r = recents[0]; $('resume').textContent = r ? 'Devam et: ' + r.name : 'Yayını başlat'; }
await fromHash(true);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
