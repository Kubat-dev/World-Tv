/* Sol kategori ağacı, sağ içindekiler, önceki/sonraki geçişleri. */
JA.nav = (() => {
  const { esc, icon, $, $$ } = JA; const open = new Set(); let io;
  const ring = p => `<span class="ring" style="--p:${p}" title="%${p} tamamlandı"></span>`;
  function side(cur) {
    const box = $('#side'), S = JA.store, cm = cur && JA.byId[cur]?.mod.id; if (cm) open.add(cm);
    const y = box.scrollTop, a = S.all();
    box.innerHTML = `<div class="sp-all"><p><b>%${a.pct}</b> tamamlandı</p><div class="bar"><i style="width:${a.pct}%"></i></div><small>${a.done} / ${a.total} konu</small></div>
      <nav aria-label="Ana bölümler" class="s-top">${[['home', 'Ana sayfa'], ['konular', 'Tüm konular'], ['jql-playground', 'JQL Playground'], ['workflow-lab', 'İş Akışı Lab (Workflow Lab)'], ['calismalarim', 'Çalışmalarım']].map(([h, t]) => `<a href="#${h}"${(cur || 'home') === h ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
      <nav aria-label="Eğitim modülleri">${JA.LEVELS.map(l => `<p class="lv">${l.name}</p>${JA.modules.filter(m => m.level === l.n).map(m => { const o = open.has(m.id); return `<div class="m"><div><button type="button" data-m="${m.id}" aria-expanded="${o}">${icon('right')}<span>${m.title}</span></button>${ring(S.mod(m).pct)}</div>${o ? `<ul>${m.topics.map(t => `<li><a href="#${t.id}"${t.id === cur ? ' aria-current="page"' : ''}${S.isDone(t.id) ? ' class="dn"' : ''}>${esc(t.title)}${S.isDone(t.id) ? icon('check') : ''}</a></li>`).join('')}</ul>` : ''}</div>`; }).join('')}`).join('')}</nav>`;
    box.scrollTop = y; const c = $('ul [aria-current]', box); if (c && cur !== side.last) { const r = c.getBoundingClientRect(), b = box.getBoundingClientRect(); if (r.top < b.top || r.bottom > b.bottom) box.scrollTop += r.top - b.top - b.height / 3; } side.last = cur;
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { const m = b.dataset.m; open.has(m) ? open.delete(m) : open.add(m); side(JA.cur); $(`[data-m="${m}"]`)?.focus(); } });
  function toc(root) {
    const box = $('#toc'), hs = root ? $$('.doc h2', root) : []; io?.disconnect(); document.body.classList.toggle('has-toc', hs.length > 1);
    box.innerHTML = hs.length > 1 ? `<p>Bu sayfada</p>${hs.map(h => `<button type="button" data-h="${h.id}">${h.textContent}</button>`).join('')}` : ''; if (!hs.length) return;
    box.onclick = e => { const b = e.target.closest('[data-h]'); if (b) document.getElementById(b.dataset.h)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
    io = new IntersectionObserver(() => { let c = hs[0]; for (const h of hs) if (h.getBoundingClientRect().top < 140) c = h; $$('button', box).forEach(b => b.classList.toggle('on', b.dataset.h === c.id)); }, { rootMargin: '-90px 0px -60% 0px', threshold: [0, 1] }); hs.forEach(h => io.observe(h));
  }
  const near = t => { const i = JA.topics.indexOf(t); return [JA.topics[i - 1], JA.topics[i + 1]]; };
  const pager = t => { const [p, n] = near(t); return `<nav class="pager" aria-label="Konular arası geçiş">${p ? `<a href="#${p.id}">${icon('left')}<span><small>Önceki konu</small>${esc(p.title)}</span></a>` : '<span></span>'}${n ? `<a href="#${n.id}" class="nx"><span><small>Sonraki konu</small>${esc(n.title)}</span>${icon('right')}</a>` : ''}</nav>`; };
  return { side, toc, pager, near };
})();
