// Araçlar: televizyon görünümü, dünya turu, radyo alarmı ve favori aktarımı.
import { $, el, countryName, copy, toast, store } from './util.js';
import { tv, risky, radioSearch, radioCounts, radioByIds } from './data.js';
import { player } from './player.js';

let app;
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const two = n => String(n).padStart(2, '0');

/* ---------- televizyon görünümü ---------- */
const isTvDevice = /Tizen|Web0S|SmartTV|SMART-TV|BRAVIA|HbbTV|Android TV|GoogleTV|\bAFT/i.test(navigator.userAgent);
export const tvMode = {
  get on() { return document.body.classList.contains('tv'); },
  set(on, save = true) { document.body.classList.toggle('tv', on); $('tvmode').checked = on; if (save) store.set('tv', on); if (on) focusList(); else if (document.body.dataset.view === 'tvfull') app.view('cinema'); },
};
const visible = n => { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(n).visibility !== 'hidden'; };
function focus(n) { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); }
function focusList() { const n = $('list').querySelector('.row.on .go') || ($('studio').hidden ? $('list') : $('studio')).querySelector('button:not(:disabled)'); if (n) focus(n); }
function move(dx, dy) {
  const from = document.activeElement; if (!from || from === document.body || !visible(from)) return focusList();
  const root = document.querySelector('dialog[open]') || ($('night').hidden ? document : $('night')), a = from.getBoundingClientRect(); let best, score = Infinity;
  for (const n of root.querySelectorAll('button,input,select,summary')) {
    if (n === from || n.disabled || n.matches('.no') || !visible(n)) continue;
    const b = n.getBoundingClientRect();
    const main = dx ? (dx > 0 ? b.left - a.right : a.left - b.right) : (dy > 0 ? b.top - a.bottom : a.top - b.bottom);
    if (main < -4) continue;
    const side = dx ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right);
    const off = dx ? Math.abs(b.top + b.bottom - a.top - a.bottom) / 2 : Math.abs(b.left - a.left);
    const s = Math.max(0, main) + side * 4 + off * .3; if (s < score) { score = s; best = n; }
  }
  if (best) focus(best);
}
const ARROWS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const isBack = e => ['Escape', 'Backspace', 'GoBack', 'BrowserBack', 'XF86Back'].includes(e.key) || e.keyCode === 10009 || e.keyCode === 461;
let infoTimer;
export function showInfo() { document.body.classList.add('info'); clearTimeout(infoTimer); infoTimer = setTimeout(() => document.body.classList.remove('info'), 5000); }
function leaveFull() { app.view('cinema'); setTimeout(focusList); }
// true dönerse tuş burada işlendi
export function tvKey(e) {
  if (!tvMode.on) return false;
  const arrow = ARROWS[e.key], text = e.target.matches?.('input[type=search],input[type=time]'), dialog = document.querySelector('dialog[open]');
  if (document.body.dataset.view === 'tvfull' && !dialog) {
    if (arrow) { app.step(arrow[1] || arrow[0]); return true; }
    if (e.key === 'Enter' || isBack(e)) { leaveFull(); return true; }
    return false;
  }
  if (arrow) { if (e.target.type === 'range' && arrow[0] || text && arrow[0]) return false; move(...arrow); return true; }
  if (isBack(e) && !(text && e.key === 'Backspace')) { if (dialog) { dialog.close(); return true; } if (document.activeElement !== document.body) { app.back(); setTimeout(focusList, 50); return true; } }
  return false;
}
addEventListener('popstate', () => { const full = document.body.dataset.view === 'tvfull'; if (full) leaveFull(); if (full || tvMode.on && !location.hash.startsWith('#aktar=')) app.hash(); });   // kumandanın Geri tuşu
export function enterFull() { if (!history.state?.tv) history.pushState({ tv: 1 }, ''); showInfo(); }

/* ---------- dünya turu ---------- */
let trip = null, tripTimer, tripTick;
async function tripNext() {
  const t = trip; if (!t) return; clearTimeout(tripTimer);
  if (t.fails >= 8) { tour.stop(); return toast('Arka arkaya açılan yayın bulunamadı, tur durdu.'); }
  if (!t.left.length) t.left = [...t.all];
  const cc = t.left.splice(Math.floor(Math.random() * t.left.length), 1)[0]; let item;
  try {
    item = t.kind === 'tv' ? pickOne(tv.all.filter(c => c.cc === cc && !risky(c))) : pickOne(await radioSearch({ cc, limit: 15 }));
  } catch { /* istasyon gelmedi: sıradaki ülke */ }
  if (t !== trip) return;
  if (!item) { t.fails++; tripTimer = setTimeout(tripNext, 1500); return; }
  t.cc = cc; t.item = item; t.due = Date.now() + t.minutes * 6e4;
  app.visit(t.kind, cc); app.start(item, true, true);
  tripTimer = setTimeout(tripNext, t.minutes * 6e4); paintTrip();
}
function paintTrip() {
  $('tour').hidden = !trip; if (!trip?.cc) return; const s = Math.max(0, Math.round((trip.due - Date.now()) / 1000));
  $('tourtext').textContent = `Dünya turu: ${countryName(trip.cc)} · ${Math.floor(s / 60)}:${two(s % 60)}`;
}
export const tour = {
  get on() { return !!trip; },
  async start(kind, minutes) {
    let all = [];
    if (kind === 'tv') all = [...new Set(tv.all.filter(c => c.cc && !risky(c)).map(c => c.cc))];
    else try { all = [...await radioCounts()].filter(([, n]) => n > 4).map(([c]) => c); } catch (e) { return toast(e.message); }
    if (!all.length) return toast('Tur için yayın bulunamadı.');
    this.stop(); trip = { kind, minutes, all, left: [...all], fails: 0 }; tripTick = setInterval(paintTrip, 1000); $('tourtext').textContent = 'Dünya turu başlıyor…'; $('tour').hidden = false; tripNext();
  },
  stop() { trip = null; clearTimeout(tripTimer); clearInterval(tripTick); $('tour').hidden = true; },
  result(item, ok) { if (!trip || trip.item !== item) return; if (ok) trip.fails = 0; else { trip.fails++; clearTimeout(tripTimer); tripTimer = setTimeout(tripNext, 2500); } },
};

/* ---------- radyo alarmı ---------- */
let alarm = null, alarmTick, wake = null, audioCtx, beeper;
async function keepAwake() { try { wake = await navigator.wakeLock?.request('screen'); } catch { wake = null; } return !!wake; }
document.addEventListener('visibilitychange', () => { if (alarm && !document.hidden) keepAwake(); });
const warn = e => { e.preventDefault(); e.returnValue = ''; };
function beep(on) {
  clearInterval(beeper); if (!on || !audioCtx) return;
  beeper = setInterval(() => { const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.frequency.value = 880; g.gain.value = .25; o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + .35); }, 900);
}
function paintAlarm() {
  const n = new Date(); $('clock').textContent = `${two(n.getHours())}:${two(n.getMinutes())}`;
  if (!alarm) return; if (!alarm.ringing && Date.now() >= alarm.at) ring();
}
function ring() {
  alarm.ringing = true; $('night').hidden = false; $('nighttext').textContent = alarm.item.name; $('snooze').hidden = false; $('nightoff').textContent = 'Alarmı kapat';
  const m = $('audio'), target = +$('volume').value || 1; app.start(alarm.item, true, true); m.muted = false; m.volume = .1;
  const up = setInterval(() => { if (!alarm?.ringing) { clearInterval(up); m.volume = target; return; } m.volume = Math.min(target, m.volume + .05); if (m.volume >= target) clearInterval(up); }, 1500);
  // İstasyon bağlanana kadar ya da hiç bağlanamazsa bip sesi uyandırır
  alarm.guard = setTimeout(() => { if (alarm?.ringing && !alarm.playing) beep(true); }, 12000);
}
function setAlarm(at, item) {
  clearAlarm(); alarm = { at, item }; alarmTick = setInterval(paintAlarm, 1000); addEventListener('beforeunload', warn);
  audioCtx ??= new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume();
  const d = new Date(at); $('snooze').hidden = true; $('nightoff').textContent = 'Alarmı iptal et';
  $('nighttext').textContent = `Alarm ${two(d.getHours())}:${two(d.getMinutes())} · ${item.name}`; $('night').hidden = false; paintAlarm(); paintAlarmTool();
  keepAwake().then(ok => { $('nighthint').textContent = ok ? 'Ekran açık kalacak. Telefonu şarja tak ve sesini aç.' : 'Bu tarayıcı ekranı açık tutamıyor. Ekran kapanırsa alarm çalmayabilir.'; });
}
function clearAlarm() { clearInterval(alarmTick); clearTimeout(alarm?.guard); beep(false); alarm = null; wake?.release().catch(() => {}); wake = null; removeEventListener('beforeunload', warn); $('night').hidden = true; paintAlarmTool(); }
function paintAlarmTool() { const d = alarm && new Date(alarm.at); $('alarmset').textContent = alarm ? `${two(d.getHours())}:${two(d.getMinutes())} alarmını iptal et` : 'Alarmı kur'; }

/* ---------- favorileri aktarma ---------- */
const b64 = { enc: s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), dec: s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))) };
export function transferLink() {
  const rows = app.favs().map(f => f.id.startsWith('m3u:') ? [f.no, 'm', f.src[0].url, f.name] : [f.no, f.kind === 'tv' ? 't' : 'r', f.id]);
  return location.origin + location.pathname + '#aktar=' + b64.enc(JSON.stringify(rows));
}
export function sendFavs() { if (!app.favs().length) return toast('Önce birkaç yayını favorilere ekle.'); copy(transferLink(), 'Bağlantı kopyalandı. Diğer cihazda aç.'); }
export async function receiveFavs(code) {
  let rows; try { rows = JSON.parse(b64.dec(code)); if (!Array.isArray(rows)) throw 0; } catch { return toast('Aktarım bağlantısı eksik ya da bozuk.'); }
  rows = rows.filter(r => Array.isArray(r) && Number.isInteger(r[0]) && r[0] > 0 && r[0] < 1000 && typeof r[2] === 'string').slice(0, 500);
  const ids = rows.filter(r => r[1] === 'r' && /^[\w-]{1,64}$/.test(r[2])).map(r => r[2]); let radios = [];
  if (ids.length) try { radios = await radioByIds(ids); } catch { return toast('Radyo servisine ulaşılamadı; bağlantıyı birazdan yeniden aç.'); }
  const items = rows.map(([no, k, id, name]) => {
    if (k === 'm') return /^https?:\/\//i.test(id) ? { kind: 'tv', id: 'm3u:' + id, name: String(name || id).slice(0, 200), cc: '', logo: '', cats: [], langs: [], src: [{ url: id, height: 0, flags: 0 }], no } : null;
    const f = k === 't' ? tv.byId.get(id) : radios.find(r => r.id === id); return f ? { ...f, no } : null;
  }).filter(Boolean);
  if (!items.length) return toast('Bağlantıda bu katalogda bulunan yayın yok.');
  $('importtext').textContent = `Bağlantıda ${items.length} favori var.` + (items.length < rows.length ? ` ${rows.length - items.length} yayın artık bulunamadı.` : '') + (app.favs().length ? ` Bu cihazda ${app.favs().length} favorin zaten kayıtlı.` : '');
  $('importreplace').hidden = !app.favs().length;
  $('importadd').onclick = () => { app.importFavs(items, false); $('import').close(); };
  $('importreplace').onclick = () => { app.importFavs(items, true); $('import').close(); };
  $('import').showModal();
}

/* ---------- kurulum ---------- */
export function initTools(a) {
  app = a; const box = $('tools');
  const openTools = () => {
    const cur = player.item?.kind === 'radio' ? [player.item] : [], seen = new Set(), list = [...cur, ...app.favs(), ...app.recents()].filter(i => i.kind === 'radio' && !seen.has(i.id) && seen.add(i.id));
    $('alarmstation').replaceChildren(...(list.length ? list.map((i, n) => el('option', { value: n, textContent: i.name })) : [el('option', { value: '', textContent: 'Önce bir radyo aç' })]));
    box.stations = list; paintAlarmTool(); box.showModal();
  };
  $('toolsopen').onclick = openTools;
  for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => b.closest('dialog').close();
  for (const d of [box, $('import')]) d.onclick = e => { if (e.target === d) d.close(); };
  $('tvmode').onchange = e => { tvMode.set(e.target.checked); if (e.target.checked) box.close(); };
  for (const b of document.querySelectorAll('[data-multi]')) b.onclick = () => { box.close(); app.multi(+b.dataset.multi); };
  $('kmulti').onclick = () => app.multi(matchMedia('(max-width:860px)').matches ? 2 : 4); $('ktour').onclick = () => tour.start('tv', 3);
  $('tourstart').onclick = () => { box.close(); tour.start($('tourkind').value, +$('tourmin').value); };
  $('tourskip').onclick = tripNext; $('tourstop').onclick = () => tour.stop();
  $('send').onclick = sendFavs;
  $('alarmset').onclick = () => {
    if (alarm) { clearAlarm(); return toast('Alarm iptal edildi'); }
    const item = box.stations[$('alarmstation').value], [h, m] = $('alarmtime').value.split(':').map(Number);
    if (!item) return toast('Önce Radyo sekmesinden bir istasyon aç.'); if (!Number.isInteger(m)) return toast('Bir saat seç.');
    const d = new Date(); d.setHours(h, m, 0, 0); if (d <= Date.now()) d.setDate(d.getDate() + 1);
    store.set('alarmtime', $('alarmtime').value); box.close(); tour.stop(); player.media.pause(); setAlarm(+d, item);
  };
  $('alarmtime').value = store.get('alarmtime', '07:30');
  $('nightoff').onclick = () => { const r = alarm?.ringing; clearAlarm(); if (r) app.stop(); };
  $('snooze').onclick = () => { const i = alarm.item; app.stop(); setAlarm(Date.now() + 6e5, i); };
  $('nighthide').onclick = () => { $('night').hidden = true; if (alarm && !alarm.ringing) toast('Alarm kurulu. Sayfayı kapatma.'); };
  $('audio').addEventListener('playing', () => { if (alarm?.ringing) { alarm.playing = true; beep(false); } });
  tvMode.set(store.get('tv', isTvDevice), false);
}
export const toolsResult = (i, ok) => { tour.result(i, ok); if (!ok && alarm?.ringing) beep(true); };
