// Çoklu ekran: 2 ya da 4 TV kanalı yan yana, ses yalnızca seçili ekranda.
import { $, el, secure, toast } from './util.js';
import { loadHls } from './player.js';

let cells = [], active = 0, size = 0;

export function stopFeed(c) { c.run++; c.hls?.destroy(); c.hls = null; c.video.pause(); c.video.removeAttribute('src'); c.video.load(); }
const clear = stopFeed;
function select(n) {
  active = n;
  cells.forEach((c, i) => { c.video.muted = i !== n; c.box.classList.toggle('on', i === n); c.box.setAttribute('aria-pressed', i === n); });
}
// Bir yayını verilen video öğesinde oynatır. say('on' | 'lost' | 'fail') durumu bildirir; low en düşük kaliteyi seçer.
export async function feed(c, item, say, low) {
  stopFeed(c); const id = c.run; let Hls;
  try { Hls = await loadHls(); } catch { return say('fail'); }
  for (const s of item.src) {
    if (id !== c.run) return;
    const ok = await new Promise(done => {
      const timer = setTimeout(() => done(false), 15000), end = v => { clearTimeout(timer); done(v); }, url = secure(s.url);
      c.video.onplaying = () => end(true); c.video.onerror = () => { if (!c.hls) end(false); };
      const play = () => c.video.play().catch(e => { if (e.name === 'NotAllowedError') end(true); });
      if (!Hls.isSupported()) { c.video.src = url; play(); return; }
      const h = c.hls = new Hls({ capLevelToPlayerSize: true, maxBufferLength: low ? 6 : 15, backBufferLength: low ? 0 : 10, ...(low ? { startLevel: 0 } : {}) });
      let fixes = 0;
      h.on(Hls.Events.MANIFEST_PARSED, (_, d) => { if (low) h.autoLevelCapping = d.levels.reduce((m, l, i, a) => (l.bitrate < a[m].bitrate ? i : m), 0); play(); });
      h.on(Hls.Events.ERROR, (_, d) => { if (!d.fatal || h !== c.hls) return; if (fixes++ < 2 && d.type === Hls.ErrorTypes.MEDIA_ERROR) h.recoverMediaError(); else { end(false); say('lost'); } });
      h.loadSource(url); h.attachMedia(c.video);
    });
    if (id !== c.run) return;
    if (ok) return say('on');
    c.hls?.destroy(); c.hls = null;
  }
  say('fail');
}
function load(c, item) {
  c.item = item; c.name.textContent = item.name + ' · bağlanıyor…';
  feed(c, item, s => { c.name.textContent = item.name + (s === 'on' ? '' : s === 'lost' ? ' · yayın kesildi' : ' · açılamadı'); });
}
function build(n) {
  const old = cells.map(c => c.item); cells.forEach(clear); size = n;
  cells = Array.from({ length: n }, (_, i) => {
    const video = el('video', { playsInline: true, muted: true }), name = el('span', { textContent: 'Listeden kanal seç' });
    return { video, name, run: 0, hls: null, item: null, box: el('button', { className: 'cell', onclick: () => select(i) }, video, name) };
  });
  $('cells').dataset.n = n; $('cells').replaceChildren(...cells.map(c => c.box));
  $('multisize').textContent = n === 2 ? '4 ekran yap' : '2 ekran yap';
  return old;
}
export const multi = {
  get open() { return size > 0; },
  start(n, items) { build(n); items.slice(0, n).forEach((i, k) => load(cells[k], i)); $('multi').hidden = false; select(Math.min(items.length, n - 1)); if (items.length >= n) select(0); },
  put(item) {
    load(cells[active], item); select(active);
    const empty = cells.findIndex(c => !c.item); if (empty >= 0) { toast('Sıradaki ekran için bir kanal daha seç'); const heard = active; select(empty); cells[heard].video.muted = false; }
  },
  resize() { const items = build(size === 2 ? 4 : 2).filter(Boolean); this.start(size, items); },
  close() { cells.forEach(clear); cells = []; size = 0; $('multi').hidden = true; if (document.fullscreenElement) document.exitFullscreen(); },
};
$('multisize').onclick = () => multi.resize();
$('multifull').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else $('multi').requestFullscreen?.().catch(() => toast('Tam ekran açılamadı')); };
$('multiclose').onclick = () => multi.close();
