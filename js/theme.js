// Stüdyo temaları: renkler CSS'te, set çizimleri index.html'deki .only-* gruplarında.
import { $, el, store } from './util.js';
import { map } from './map.js';

export const THEMES = [['auto', 'Otomatik'], ['main', 'Ana stüdyo'], ['news', 'Haber merkezi'], ['sports', 'Spor arenası'], ['club', 'Gece kulübü'], ['retro', '1980’ler']];
const TV = [['news', ['news', 'business', 'legislative', 'weather']], ['sports', ['sports', 'outdoor', 'auto']], ['club', ['music']], ['retro', ['classic']]];
const RADIO = [['retro', /80s|70s|60s|oldies|classic hits|nostal/], ['sports', /sport/], ['news', /news|talk|haber/], ['club', /dance|electro|house|techno|club|disco|pop|hip.?hop/]];
let choice = store.get('theme', 'auto'), item = null;

function fitting() {
  if (!item) return 'main';
  if (item.kind === 'radio') { const t = (item.tags || []).join(' ').toLowerCase(); return RADIO.find(([, r]) => r.test(t))?.[0] || 'main'; }
  if (item.cats?.includes('general')) return 'main';
  return TV.find(([, c]) => item.cats?.some(x => c.includes(x)))?.[0] || 'main';
}
function paint() {
  const t = choice === 'auto' ? fitting() : choice; document.querySelectorAll('#themes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === choice));
  if (document.body.dataset.theme === t) return;
  document.body.dataset.theme = t; map.recolour();
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).getPropertyValue('--set').trim();
}
export const theme = {
  init() { if (!THEMES.some(([id]) => id === choice)) choice = 'auto'; $('themes').replaceChildren(...THEMES.map(([id, name]) => { const b = el('button', { textContent: name, onclick: () => theme.set(id) }); b.dataset.id = id; return b; })); paint(); },
  set(id) { choice = id; store.set('theme', id); paint(); },
  playing(i) { item = i; paint(); },
};
