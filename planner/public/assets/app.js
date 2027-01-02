'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const BASE = $('meta[name=base]').content, CSRF = $('meta[name=csrf]').content;
const main = $('#main'), statusEl = $('#status');

/* ---------- Sunucu ---------- */
async function api(method, path, body) {
  let r;
  try {
    r = await fetch(`${BASE}/api/${path}`, { method, keepalive: method !== 'GET' && JSON.stringify(body || '').length < 60000,
      headers: { 'X-CSRF-Token': CSRF, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  } catch { throw Object.assign(new Error('Bağlantı yok. Yazdıkların burada duruyor, internet gelince kaydedilecek.'), { offline: true }); }
  if (r.status === 401) { location.href = `${BASE}/giris`; throw new Error('Oturumun kapanmış.'); }
  const d = await r.json().catch(() => ({ error: 'Sunucudan beklenmeyen yanıt geldi.' }));
  if (!r.ok) throw new Error(d.error);
  return d;
}

// Kayıtlar tek sıradan geçer: aynı satır iki kez oluşturulamaz, eski değer yenisinin üstüne yazamaz.
let queue = Promise.resolve(), clearStatus;
function enqueue(fn) {
  statusEl.textContent = 'Kaydediliyor…';
  return queue = queue.then(fn).then(r => {
    statusEl.textContent = 'Kaydedildi';
    clearTimeout(clearStatus); clearStatus = setTimeout(() => statusEl.textContent = '', 2000);
    return r;
  }).catch(e => { statusEl.textContent = 'Kaydedilmedi'; toast(e.message); return null; });
}

function toast(msg, label, fn) {
  const t = document.createElement('div');
  t.className = 'toast'; t.append(msg);
  if (label) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { t.remove(); fn(); }; t.append(b); }
  $('#toasts').replaceChildren(t);
  setTimeout(() => t.remove(), label ? 8000 : 5000);
}

/* ---------- Sayfayı yerinde tazeleme ---------- */
async function fetchMain() {
  const r = await fetch(location.href);
  return new DOMParser().parseFromString(await r.text(), 'text/html');
}
async function refresh() {
  await flush();
  const next = $('#main', await fetchMain());
  if (next) { main.innerHTML = next.innerHTML; ready(); }
}
let liveT;
function live() {   // yalnızca toplamlar ve sayaçlar: yazı yazılan alanlara dokunmaz
  if (!$('[data-live]')) return;
  clearTimeout(liveT);
  liveT = setTimeout(async () => {
    const doc = await fetchMain().catch(() => null);
    if (doc) $$('[data-live]').forEach(el => { const n = $(`[data-live="${el.dataset.live}"]`, doc); if (n) el.replaceWith(n); });
  }, 250);
}

/* ---------- Kendiliğinden kaydeden alanlar ---------- */
const val = el => el.type === 'checkbox' ? el.checked : el.value;
const saved = el => '_saved' in el ? el._saved : el.type === 'checkbox' ? el.defaultChecked : el.defaultValue;
const dirty = el => val(el) !== saved(el);

function saveLine(line) {
  return enqueue(async () => {
    const fs = $$('[data-f]', line), ch = fs.filter(dirty);
    if (!ch.length || !line.isConnected) return;
    const id = line.dataset.id, res = line.dataset.res;
    const title = $('[data-f=title]', line);
    if (id && res !== 'notes' && title && !title.value.trim()) { title.value = saved(title); return; }   // silmek için × var
    if (!id && fs.some(f => (f.required || f.dataset.f === 'title') && !f.value.trim())) return;
    const snap = ch.map(f => [f, val(f)]);
    const body = Object.fromEntries((id ? ch : fs).map(f => [f.dataset.f, val(f)]));
    line.classList.add('unsaved');
    const row = id ? await api('PATCH', `${res}/${id}`, body) : await api('POST', res, { ...JSON.parse(line.dataset.new), ...body });
    line.classList.remove('unsaved');
    snap.forEach(([f, v]) => f._saved = v);
    if (!id) fs.forEach(f => { if (!snap.some(s => s[0] === f)) f._saved = val(f); });
    line.dataset.id = row.id;
    if (res !== 'notes') { line.dataset.row = JSON.stringify(row); addBlank(line); arm(line); }
    line.classList.toggle('done', !!row.done);
    if ('done' in body && row.next_id) toast('Sıradaki tekrar eklendi.');
    live();
  });
}
function addBlank(line) {
  const ul = line.parentElement, max = +ul.dataset.max || Infinity;
  if (!line.dataset.new || line.dataset.new === '{}' || $('.line[data-id=""]', ul) || ul.children.length >= max) return;
  const c = line.cloneNode(true);
  c.dataset.id = ''; delete c.dataset.row; c.className = line.className.replace(/\b(done|unsaved)\b/g, '');
  c.removeAttribute('draggable');
  const d = JSON.parse(c.dataset.new);
  $$('[data-f]', c).forEach(f => { f.value = f.dataset.f === 'date' ? line.querySelector('[data-f=date]').value || d.date : f.type === 'checkbox' ? f.value : ''; f.checked = false; f.defaultChecked = false; f.defaultValue = f.value; });
  ul.append(c);
}

const timers = new Map();
const store = el => {
  const d = el.dataset, v = el.value;
  return enqueue(async () => {
    if (!dirty(el)) return;
    if (d.slot) await api('POST', 'slot', { date: d.date, hour: d.slot, value: v });
    else if (d.day) await api('POST', 'day', { date: d.date, field: d.day, value: v });
    else await api('POST', 'text', { key: d.text, value: v });
    el._saved = v;
  });
};
const AUTO = '[data-slot],[data-day],[data-text]';
function commit(el) {
  clearTimeout(timers.get(el)); timers.delete(el);
  if (!dirty(el)) return queue;
  const line = el.closest('[data-res]');
  return line ? saveLine(line) : store(el);
}
function flush() { [...timers.keys()].forEach(commit); return queue; }

document.addEventListener('input', e => {
  const el = e.target;
  if (!el.matches(AUTO) && !(el.matches('[data-f]') && el.closest('[data-res=notes]'))) return;
  clearTimeout(timers.get(el)); timers.set(el, setTimeout(() => commit(el), 800));
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.matches(AUTO) || el.matches('[data-f]')) {
    const line = el.closest('.line');
    if (el.type === 'checkbox' && !line.dataset.id) { el.checked = false; $('.txt', line).focus(); return; }
    commit(el);
  } else if (el.matches('input[data-patch]')) patch(el);
  else if (el.name === 'start_date' && el.form.dataset.form) { const f = el.form.elements.end_date; if (!f.value || f.value < el.value) f.value = el.value; }
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing) return;
  const el = e.target;
  if (el.matches('[data-slot]')) { e.preventDefault(); const a = $$('[data-slot]'); a[a.indexOf(el) + 1]?.focus(); return; }
  const line = el.closest('.line');
  if (!line || !el.matches('input[data-f]:not([type=checkbox])')) return;
  e.preventDefault();
  commit(el).then(() => { const next = line.nextElementSibling; $('.txt', next || line)?.focus(); });
});
addEventListener('pagehide', flush);
addEventListener('online', () => { $$('[data-f],' + AUTO).filter(dirty).forEach(commit); });
addEventListener('beforeunload', e => { if (!navigator.onLine && $$('[data-f],' + AUTO).some(el => dirty(el) && el.value.trim())) e.preventDefault(); });

/* ---------- Tıklamalar ---------- */
const patch = el => enqueue(() => api('PATCH', el.dataset.patch, JSON.parse(el.dataset.body))).then(r => r && refresh());
const ACTIONS = {
  async habit(b) {
    const on = b.ariaPressed !== 'true';
    b.ariaPressed = on;
    const r = await enqueue(() => api('POST', 'habit-log', { habit: b.dataset.habit, date: b.dataset.date, on }));
    if (!r) b.ariaPressed = !on; else live();
  },
  async dots(b) {
    const box = b.parentElement, old = +box.dataset.value, n = +b.dataset.n === old ? old - 1 : +b.dataset.n;
    const paint = v => { box.dataset.value = v; $$('button', box).forEach(x => x.ariaPressed = +x.dataset.n <= v); };
    paint(n);
    if (!await enqueue(() => api('POST', 'day', { date: box.dataset.date, field: box.dataset.dots, value: n }))) paint(old);
  },
  async del(b) {
    const line = b.closest('[data-res]'), { res, id } = line.dataset;
    if (!id) return;
    const r = await enqueue(() => api('DELETE', `${res}/${id}`));
    if (!r) return;
    const undo = async () => { const n = await enqueue(() => api('POST', res, r.deleted)); if (n) b.dataset.go ? location.href = `${b.dataset.go}/${n.id}` : refresh(); };
    if (b.dataset.go) { history.replaceState(null, '', b.dataset.go); await refresh(); }
    else { addBlank(Object.assign(line)); line.remove(); live(); }
    toast('Silindi.', 'Geri al', undo);
  },
};
document.addEventListener('click', async e => {
  const b = e.target.closest('button,[data-close]');
  if (!b) return;
  const d = b.dataset;
  if (d.habit) return ACTIONS.habit(b);
  if (d.n && b.parentElement.dataset.dots) return ACTIONS.dots(b);
  if ('del' in d) return ACTIONS.del(b);
  if (d.open) return openDialog(d.open, JSON.parse(d.row || b.closest('[data-row]')?.dataset.row || '{}'));
  if ('close' in d) return b.closest('dialog').close();
  if ('dlgDel' in d) return dialogDelete(b.form);
  if ('skip' in d) { const r = b.form._row; if (await enqueue(() => api('POST', 'skip-event', { id: r.id, date: r.on }))) { b.closest('dialog').close(); refresh(); } return; }
  if (d.patch) return patch(b);
  if (d.action) { const r = await enqueue(() => api('POST', d.action, JSON.parse(d.body || '{}'))); if (r) { await refresh(); if (r.message) toast(r.message); } return; }
  if ('newNote' in d) { const r = await enqueue(() => api('POST', 'notes', { title: '' })); if (r) location.href = `${BASE}/notlar/${r.id}`; return; }
  if ('menuToggle' in d) { const o = $('#menu').classList.toggle('open'); b.ariaExpanded = o; return; }
  if (b.id === 'focus-btn') return focusToggle();
  if (b.id === 'notify') return askNotify();
});
document.addEventListener('focusin', e => { if (e.target.matches('.copy')) e.target.select(); });
document.addEventListener('submit', e => { const f = e.target; if (f.dataset.confirm && !confirm(f.dataset.confirm)) e.preventDefault(); else if (f.dataset.form) { e.preventDefault(); dialogSave(f); } });

/* ---------- Pencereler ---------- */
function openDialog(name, row) {
  const dlg = $(`#dlg-${name}`), f = $('form', dlg);
  f.reset(); f._row = row;
  for (const el of f.elements) {
    if (!el.name || !(el.name in row)) continue;
    const v = row[el.name] ?? '';
    if (el.type === 'checkbox') el.checked = !!+v;
    else if (el.type === 'radio') el.checked = el.value === v;
    else el.value = el.type === 'time' ? String(v).slice(0, 5) : v;
  }
  $('.err', f).hidden = true;
  $('[data-dlg-del]', f).hidden = !row.id;
  const skip = $('[data-skip]', f);
  if (skip) skip.hidden = !row.id || !row.on || row.repeat_every === 'none';
  dlg.showModal();
  if (!row.id) f.elements[0].focus();
}
async function dialogSave(f) {
  const body = {};
  for (const el of f.elements) if (el.name && (el.type !== 'radio' || el.checked)) body[el.name] = val(el);
  await flush();
  try {
    f._row.id ? await api('PATCH', `${f.dataset.form}/${f._row.id}`, body) : await api('POST', f.dataset.form, body);
    f.closest('dialog').close(); await refresh(); toast('Kaydedildi.');
  } catch (e) { const p = $('.err', f); p.textContent = e.message; p.hidden = false; }
}
async function dialogDelete(f) {
  const res = f.dataset.form, r = f._row;
  // Alt kayıtları da gidenler geri alınamaz, önce sorulur
  const hard = res === 'habits' || (res === 'events' && r.repeat_every !== 'none');
  if (hard && !confirm(res === 'habits' ? 'Alışkanlık ve tüm geçmişi silinecek. Yalnızca listeden kaldırmak için arşivleyebilirsin. Silinsin mi?' : 'Bu etkinliğin tüm tekrarları silinecek. Silinsin mi?')) return;
  const d = await enqueue(() => api('DELETE', `${res}/${r.id}`));
  if (!d) return;
  f.closest('dialog').close(); await refresh();
  hard ? toast('Silindi.') : toast('Silindi.', 'Geri al', async () => { if (await enqueue(() => api('POST', res, d.deleted))) refresh(); });
}

/* ---------- Sürükleyip başka güne taşıma ---------- */
function arm(line) { if (line.dataset.res === 'tasks' && line.dataset.id && $('[data-drop]')) line.draggable = true; }
let drag;
document.addEventListener('dragstart', e => { const l = e.target.closest?.('.line[draggable=true]'); if (!l) return; drag = l; l.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', $('.txt', l).value); });
document.addEventListener('dragend', () => { drag?.classList.remove('dragging'); drag = null; $$('.over').forEach(x => x.classList.remove('over')); });
document.addEventListener('dragover', e => { const z = drag && e.target.closest('[data-drop]'); $$('.over').forEach(x => x !== z && x.classList.remove('over')); if (z) { e.preventDefault(); z.classList.add('over'); } });
document.addEventListener('drop', e => {
  const z = drag && e.target.closest('[data-drop]'); if (!z) return;
  e.preventDefault();
  const id = drag.dataset.id;
  if (JSON.parse(drag.dataset.row).date !== z.dataset.drop) enqueue(() => api('PATCH', `tasks/${id}`, { date: z.dataset.drop })).then(r => r && refresh());
});

/* ---------- İpucu ---------- */
const tip = document.createElement('div'); tip.id = 'tip'; tip.hidden = true; document.body.append(tip);
const showTip = e => {
  const t = e.target.closest?.('[data-tip]'); tip.hidden = !t; if (!t) return;
  tip.textContent = t.dataset.tip;
  const r = t.getBoundingClientRect();
  tip.style.left = Math.max(6, Math.min(innerWidth - tip.offsetWidth - 6, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px';
  tip.style.top = (r.top > 50 ? r.top - tip.offsetHeight - 6 : r.bottom + 6) + 'px';
};
document.addEventListener('pointerover', showTip); document.addEventListener('focusin', showTip);

/* ---------- Klavye ---------- */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#menu').classList.contains('open')) return $('[data-menu-toggle]').click();
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input,textarea,select') || $('dialog[open]')) return;
  const go = u => { location.href = BASE + u; }, k = e.key.toLowerCase();
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (!e.target.closest('.scroll')) $(e.key === 'ArrowLeft' ? '[data-prev]' : '[data-next]')?.click(); }
  else if (k === 't') go('/'); else if (k === 'h') go('/hafta'); else if (k === 'a') go('/ay');
  else if (k === 'e') { e.preventDefault(); $('.top [data-open=event]').click(); }
  else if (k === '/') { e.preventDefault(); $('.find input').focus(); }
  else if (k === '?') $('#dlg-help').showModal();
});

/* ---------- Odak sayacı: sayfa değişse de sürer ---------- */
const FK = 'planner-odak';
const focusState = () => { try { return JSON.parse(localStorage.getItem(FK)); } catch { return null; } };
let focusBusy = false;
function focusDraw() {
  const s = focusState(), out = $('#focus-time');
  if (s && Date.now() >= s.end && !focusBusy) {
    focusBusy = true; localStorage.removeItem(FK);
    enqueue(() => api('POST', 'focus_sessions', { date: s.date, minutes: s.minutes })).then(() => { focusBusy = false; live(); });
    toast(`${s.minutes} dakikalık odak bitti. Kısa bir mola ver.`); notify('Odak bitti', 'Kısa bir mola ver.');
    return;
  }
  const left = s ? Math.max(0, Math.ceil((s.end - Date.now()) / 1000)) : 0;
  const t = s ? `${String(left / 60 | 0).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}` : '';
  document.title = (s ? `${t} · ` : '') + document.title.replace(/^\d\d:\d\d · /, '');
  if (!out) return;
  const m = $('#focus-min'); m.hidden = !!s;
  out.textContent = t || `${m.value}:00`; $('#focus-btn').textContent = s ? 'Durdur' : 'Başlat';
}
function focusToggle() {
  if (focusState()) localStorage.removeItem(FK);
  else { const n = +$('#focus-min').value, d = new Date(); localStorage.setItem(FK, JSON.stringify({ end: Date.now() + n * 60000, minutes: n, date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` })); }
  focusDraw();
}
setInterval(focusDraw, 1000);

/* ---------- Bildirimler ---------- */
async function notify(title, body, url) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const reg = await navigator.serviceWorker?.getRegistration();
  reg ? reg.showNotification(title, { body, icon: `${BASE}/assets/icon-192.png`, data: url }) : new Notification(title, { body });
}
async function askNotify() {
  if (!('Notification' in window)) return toast('Bu tarayıcı bildirimleri desteklemiyor.');
  const p = await Notification.requestPermission();
  toast(p === 'granted' ? 'Bildirimler bu cihazda açık.' : 'İzin verilmedi. Tarayıcının site ayarlarından açabilirsin.');
}
async function checkReminders() {
  if (!navigator.onLine) return;
  const l = await api('GET', 'reminders').catch(() => []), seen = JSON.parse(localStorage.getItem('planner-hatirlatma') || '[]');
  for (const r of l) if (!seen.includes(r.key)) { toast(`${r.title}: ${r.body}`, 'Aç', () => location.href = r.url); notify(r.title, r.body, r.url); seen.push(r.key); }
  localStorage.setItem('planner-hatirlatma', JSON.stringify(seen.slice(-100)));
}
checkReminders(); setInterval(checkReminders, 60000);

function ready() { $$('.line[data-id]').forEach(arm); focusDraw(); $('.months [aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); const h = $('.habits th.today'); if (h) h.closest('.scroll').scrollLeft = h.offsetLeft - 260; }
ready();
if ('serviceWorker' in navigator) navigator.serviceWorker.register(`${BASE}/sw.js`).catch(() => {});
