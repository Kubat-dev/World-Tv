/* Konu arama (Ctrl+K) ve filtrelenebilir konu kataloğu. */
(() => {
  const { esc, norm, $, $$, icon } = JA; let idx, sel = 0, hits = [];
  const build = () => idx ??= JA.topics.map(t => { const p = JA.plain(t); return { t, h: norm(t.title), m: norm(t.mod.title), p, b: norm(p) }; });
  JA.find = q => { const w = norm(q).split(/\s+/).filter(Boolean); if (!w.length) return [];
    return build().map(d => { let s = 0; for (const x of w) { const a = d.h.startsWith(x) ? 60 : d.h.split(/[^a-z0-9]+/).some(y => y.startsWith(x)) ? 40 : d.h.includes(x) ? 20 : 0, b = d.m.includes(x) ? 4 : 0, c = d.b.includes(x) ? 2 + Math.min(8, d.b.split(x).length - 1) : 0; if (!(a + b + c)) return null; s += a + b + c; } if (d.h === norm(q).trim()) s += 100; return { d, s }; }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 30).map(x => x.d); };
  const snip = (d, q) => { const w = norm(q).split(/\s+/)[0], k = norm(d.p).indexOf(w); const a = Math.max(0, k - 40); return (a ? '… ' : '') + esc(d.p.slice(a, a + 120)) + ' …'; };
  const dlg = document.createElement('dialog'); dlg.className = 'srch'; dlg.setAttribute('aria-label', 'Konu ara');
  dlg.innerHTML = `<div class="sb">${icon('search')}<input id="search-q" type="search" placeholder="Konu, kavram veya JQL ara" autocomplete="off" aria-controls="search-r" aria-label="Konu ara"><button type="button" aria-label="Aramayı kapat">${icon('close')}</button></div><div id="search-r" class="sr" role="listbox"></div>`;
  const draw = () => { const q = $('#search-q', dlg).value, box = $('#search-r', dlg); hits = JA.find(q); sel = 0;
    if (!q.trim()) { hits = JA.store.s.recent.map(i => JA.byId[i]).filter(Boolean).slice(0, 6).map(t => ({ t, p: JA.plain(t) })); box.innerHTML = hits.length ? '<p class="mut">Son görüntülenenler</p>' : '<p class="mut">Örneğin: “sprint”, “yetki”, “otomasyon”, “endOfDay”</p>'; }
    else box.innerHTML = hits.length ? '' : `<p class="empty">“${esc(q)}” için konu bulunamadı. Daha kısa bir kelime dene.</p>`;
    box.innerHTML += hits.map((d, i) => `<a role="option" href="#${d.t.id}" aria-selected="${i === 0}"><span class="key">${d.t.key}</span><span><b>${esc(d.t.title)}</b><small>${snip(d, q)}</small></span><em>${esc(d.t.mod.title)}</em></a>`).join(''); };
  JA.openSearch = () => { if (!dlg.isConnected) document.body.append(dlg); if (!dlg.open) dlg.showModal(); $('#search-q', dlg).value = ''; draw(); $('#search-q', dlg).focus(); };
  dlg.addEventListener('input', draw);
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('button,a')) dlg.close(); });
  dlg.addEventListener('keydown', e => { const a = $$('a', dlg); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(a.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); a.forEach((x, i) => x.setAttribute('aria-selected', i === sel)); a[sel]?.scrollIntoView({ block: 'nearest' }); } else if (e.key === 'Enter' && a[sel]) { e.preventDefault(); a[sel].click(); } });
  document.addEventListener('keydown', e => { if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))) { e.preventDefault(); JA.openSearch(); } });

  const f = { q: '', mod: '', lv: '', st: '' };
  JA.viewCatalog = (root, preset) => { Object.assign(f, { q: '', mod: '', lv: '', st: '' }, preset);
    root.innerHTML = `<div class="lab"><header class="lab-h"><h1>${preset?.st === 'fav' ? 'Favoriler' : 'Tüm konular'}</h1></header><div class="flt"><label>Ara<input id="cat-q" type="search" placeholder="Başlık veya içerik"></label><label>Kategori<select id="cat-mod"><option value="">Tümü</option>${JA.modules.map(m => `<option value="${m.id}">${m.title}</option>`).join('')}</select></label><label>Seviye<select id="cat-lv"><option value="">Tümü</option>${JA.LEVELS.map(l => `<option value="${l.n}">${l.name}</option>`).join('')}</select></label><label>Durum<select id="cat-st"><option value="">Tümü</option><option value="todo">Tamamlanmayan</option><option value="done">Tamamlanan</option><option value="fav">Favoriler</option><option value="note">Not aldıklarım</option></select></label></div><div id="cat-out"></div></div>`;
    for (const k in f) $('#cat-' + k, root).value = f[k];
    const go = () => { const S = JA.store; let l = f.q.trim() ? JA.find(f.q).map(d => d.t) : JA.topics; l = l.filter(t => (!f.mod || t.mod.id === f.mod) && (!f.lv || t.mod.level == f.lv) && (!f.st || (f.st === 'done' ? S.isDone(t.id) : f.st === 'todo' ? !S.isDone(t.id) : f.st === 'fav' ? S.isFav(t.id) : S.s.notes[t.id])));
      $('#cat-out', root).innerHTML = `<p class="mut">${l.length} konu</p>` + (l.length ? JA.topicList(l, true) : `<p class="empty">${f.st === 'fav' ? 'Henüz favorin yok. Bir konunun başındaki yıldıza basarak ekleyebilirsin.' : 'Bu filtrelerle eşleşen konu yok.'}</p>`); };
    root.oninput = e => { const k = e.target.id?.slice(4); if (k in f) { f[k] = e.target.value; go(); } }; go(); };
})();
