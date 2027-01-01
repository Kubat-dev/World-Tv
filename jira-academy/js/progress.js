/* İlerleme, favori, son görüntülenen, not ve quiz kayıtları (LocalStorage). */
JA.store = (() => {
  const KEY = 'jira-academy-v1';
  const blank = () => ({ done: {}, fav: [], recent: [], notes: {}, quiz: {}, exam: {}, theme: '', hist: [], solved: [] });
  let s = blank(), ok = true;
  try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); if (o && typeof o === 'object') s = { ...s, ...o }; } catch (e) { ok = false; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); ok = true; } catch (e) { ok = false; } document.dispatchEvent(new Event('ja:change')); };
  const list = ts => { const d = ts.filter(t => s.done[t.id]).length; return { done: d, total: ts.length, pct: ts.length ? Math.round(d / ts.length * 100) : 0 }; };
  return {
    get s() { return s; }, get ok() { return ok; }, save,
    isDone: id => !!s.done[id], isFav: id => s.fav.includes(id),
    toggleDone(id, on = !s.done[id]) { if (on) s.done[id] = Date.now(); else delete s.done[id]; save(); return on; },
    toggleFav(id) { s.fav = s.fav.includes(id) ? s.fav.filter(x => x !== id) : [id, ...s.fav]; save(); return s.fav.includes(id); },
    visit(id) { s.recent = [id, ...s.recent.filter(x => x !== id)].slice(0, 12); save(); },
    note(id, t) { if (t.trim()) s.notes[id] = { t, at: Date.now() }; else delete s.notes[id]; save(); },
    all: () => list(JA.topics), mod: m => list(m.topics), level: n => list(JA.topics.filter(t => t.mod.level === n)),
    reset() { const th = s.theme; s = blank(); s.theme = th; save(); }
  };
})();
