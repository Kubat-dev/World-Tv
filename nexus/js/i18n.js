/* NEXUS languages. English source text is the key; each other language is a dictionary file (lang.tr.js).
   t('Save')                     plain text
   t`${key} moved to ${stage}`   key "{0} moved to {1}", so a translation can reorder the values
   t('Backlog|list')             text after | only tells two meanings of one word apart
   html`<b>Save</b>`             fixed text and title / aria-label / placeholder are translated by the template itself
   Values placed in a template are never translated, so anything people type stays as they wrote it. */
window.NX = window.NX || {};
(() => {
  NX.LANGS = { tr: { label: 'Türkçe', short: 'TR', locale: 'tr-TR' }, en: { label: 'English', short: 'EN', locale: 'en-GB' } };
  NX.DICT = {}; NX.MSG = {};
  let lang = 'en', dict = null, msgs = [], cache = new WeakMap();
  const bare = s => s.replace(/\|\w+$/, '');
  /* Turkish writes the sign first: %45 */
  const sign = s => lang === 'tr' ? s.replace(/(\{\d+\})%/g, '%$1') : s;
  const LETTER = /\p{L}/u;

  NX.t = (s, ...v) => {
    if (typeof s === 'string') return dict?.[s] ?? bare(s);
    if (!s?.raw) return s;
    const k = s.reduce((a, x, i) => a + `{${i - 1}}` + x);
    return (dict?.[k] ?? sign(k)).replace(/\{(\d+)\}/g, (_, i) => v[i] ?? '');
  };
  NX.pc = v => lang === 'tr' ? `%${v}` : `${v}%`;
  NX.num = (v, d = 0) => v.toLocaleString(NX.locale(), { minimumFractionDigits: d, maximumFractionDigits: d });
  NX.lower = s => s.toLocaleLowerCase(NX.locale());
  NX.locale = () => NX.LANGS[lang].locale;
  NX.plural = (c, one, many = one + 's') => `${c} ${dict ? NX.t(one) : c === 1 ? one : many}`;

  /* Domain objects keep their English text in .en and read .name, .desc … in the current language */
  NX.local = o => {
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (typeof v === 'string' && ['name', 'inv', 'desc'].includes(k)) { if (k === 'name') o.en = v; Object.defineProperty(o, k, { enumerable: true, get: () => NX.t(v) }); }
      else if (v && typeof v === 'object' && !Array.isArray(v)) NX.local(v);
    }
    return o;
  };

  /* History, notifications and rule logs are stored in English and translated when shown, so switching language covers old entries too */
  NX.say = s => {
    if (!dict || typeof s !== 'string') return s;
    for (const [re, to, deep] of msgs) { const m = re.exec(s); if (m) return to.replace('{0}', () => deep ? NX.t(m[1]) : m[1] ?? ''); }
    return s;
  };

  /* Compile a template once per language into [text, index, text, index …] */
  const segment = s => {
    const core = s.trim(); if (!core) return s;
    if (!LETTER.test(core.replace(/\{\d+\}/g, ''))) return sign(s);
    const ids = [], key = core.replace(/\{(\d+)\}/g, (_, d) => { if (!ids.includes(d)) ids.push(d); return `{${ids.indexOf(d)}}`; });
    const hit = dict[key];
    return hit == null ? sign(s) : s.replace(core, () => hit.replace(/\{(\d+)\}/g, (_, d) => `{${ids[d]}}`));
  };
  NX.compile = parts => {
    if (!dict) return null;
    let c = cache.get(parts);
    if (!c) {
      const src = parts.reduce((a, x, i) => a + `{${i - 1}}` + x), tag = /<[a-zA-Z/!](?:"[^"]*"|'[^']*'|[^'">])*>/g;
      let out = '', last = 0, m;
      while ((m = tag.exec(src))) { out += segment(src.slice(last, m.index)) + m[0].replace(/\b(title|aria-label|placeholder)="([^"]*)"/g, (_, a, v) => `${a}="${segment(v)}"`); last = tag.lastIndex; }
      c = (out + segment(src.slice(last))).split(/\{(\d+)\}/);
      cache.set(parts, c);
    }
    return c;
  };

  const chrome = () => {
    document.documentElement.lang = lang;
    const set = (sel, k, text) => { const e = document.querySelector(sel); if (e) k ? e.setAttribute(k, text) : e.textContent = text; };
    set('.skip', '', NX.t('Skip to content')); set('.scrim', 'aria-label', NX.t('Close menu'));
  };
  NX.lang = () => lang;
  NX.setLang = l => {
    lang = NX.LANGS[l] ? l : 'en'; dict = NX.DICT[lang] || null; cache = new WeakMap();
    msgs = Object.entries(NX.MSG[lang] || {}).map(([k, to]) => [new RegExp('^' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{[0t]\\\}/, '([\\s\\S]+)') + '$'), to.replace('{t}', '{0}'), k.includes('{t}')]);
    chrome();
  };
  /* First visit follows the browser; afterwards the saved choice wins */
  NX.firstLang = () => (navigator.languages || [navigator.language]).some(l => /^tr\b/i.test(l)) ? 'tr' : 'en';
})();
