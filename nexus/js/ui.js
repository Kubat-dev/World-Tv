/* NEXUS UI kit: rendering loop, menus, modals, toasts, drag and drop, filters, field pickers, file export. */
(() => {
  const { t, html, icon, ui, on } = NX, D = NX.date, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  NX.$ = $; NX.$$ = $$;
  const layer = () => $('#layer');

  /* ---------- Paint: swap markup while keeping focus, caret, drafts and scroll ---------- */
  NX.paint = (root, markup) => {
    const a = document.activeElement, keep = a && root.contains(a) && a.id ? { id: a.id, s: a.selectionStart, e: a.selectionEnd } : null;
    const drafts = $$('[data-draft]', root).map(x => [x.id, x.value, x.dataset.draft]);
    const scroll = $$('[data-scroll]', root).map(x => [x.dataset.scroll, x.scrollLeft, x.scrollTop]);
    root.innerHTML = markup;
    drafts.forEach(([id, v, k]) => { const x = document.getElementById(id); if (x && x.dataset.draft === k) x.value = v; });
    scroll.forEach(([k, l, t]) => { const x = $(`[data-scroll="${k}"]`, root); if (x) { x.scrollLeft = l; x.scrollTop = t; } });
    if (keep) { const x = document.getElementById(keep.id); if (x) { x.focus({ preventScroll: true }); try { if (keep.s != null) x.setSelectionRange(keep.s, keep.e); } catch { /* not a text field */ } } }
    NX.hydrate(root);
  };

  /* ---------- Event delegation ---------- */
  let suppressClick = false;
  document.addEventListener('click', e => {
    if (suppressClick) { suppressClick = false; e.preventDefault(); e.stopPropagation(); return; }
    const el = e.target.closest('[data-act]');
    if (!el) return;
    if (el.tagName === 'A') e.preventDefault();
    NX.actions[el.dataset.act]?.(el, e);
  }, true);
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[data-act][tabindex]')) { e.preventDefault(); NX.actions[e.target.dataset.act]?.(e.target, e); }
  });
  for (const t of ['change', 'input', 'submit']) document.addEventListener(t, e => {
    const el = e.target.closest?.(`[data-${t}]`);
    if (!el) return;
    if (t === 'submit') e.preventDefault();
    NX.actions[el.dataset[t]]?.(el, e);
  });

  /* ---------- Toasts ---------- */
  NX.toast = (text, { action, run, kind = '', icon: ic } = {}) => {
    const box = $('#toasts'), el = document.createElement('div');
    el.className = 'toast ' + kind;
    el.innerHTML = html`${icon(ic || (kind === 'warn' ? 'triangle-alert' : 'circle-check'))}<span>${text}</span>${action && html`<button type="button">${action}</button>`}<button type="button" class="ib" aria-label="Dismiss">${icon('x')}</button>`;
    const kill = () => { el.classList.add('out'); setTimeout(() => el.remove(), 180); };
    const b = $$('button', el);
    b.pop().onclick = kill;
    if (action) b[0].onclick = () => { kill(); run(); };
    box.append(el);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(kill, action ? 7000 : 4200);
  };

  /* ---------- Menus ---------- */
  let menu = null;
  NX.closeMenu = (refocus) => { if (!menu) return; const m = menu; menu = null; m.el.remove(); m.anchor.removeAttribute?.('aria-expanded'); if (refocus) m.anchor.focus?.(); m.onClose?.(); };
  const place = (el, a) => {
    const r = a.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = NX.clamp(r.right - w > 8 && r.left + w > innerWidth - 8 ? r.right - w : r.left, 8, Math.max(8, innerWidth - w - 8)) + 'px';
    el.style.top = (r.bottom + 6 + h > innerHeight - 8 && r.top - h - 6 > 8 ? r.top - h - 6 : Math.max(8, Math.min(r.bottom + 6, innerHeight - h - 8))) + 'px';
  };
  /* items: {label, value, icon|lead, checked, hint, danger, run} | 'sep' | {head} ; or pass content for free-form popovers */
  NX.menu = (anchor, { items = [], onPick, multi, search, content, cls = '', onClose, foot }) => {
    const again = menu && menu.anchor === anchor;
    NX.closeMenu();
    if (again) return;
    const el = document.createElement('div');
    el.className = 'menu ' + cls;
    const showSearch = search ?? items.length > 8;
    const row = (it, k) => it === 'sep' ? html`<hr>` : it.head ? html`<h4>${it.head}</h4>` : html`<button type="button" role="${multi ? 'menuitemcheckbox' : 'menuitem'}" data-k="${k}" class="${it.danger ? 'danger' : ''}" ${it.checked != null && html`aria-checked="${String(!!it.checked)}"`}>${it.lead || (it.icon && icon(it.icon))}<span>${it.label}</span>${it.hint && html`<small>${it.hint}</small>`}${it.checked && icon('check', 'tick')}</button>`;
    const draw = (f = '') => {
      const k = NX.fold(f), vis = items.map((it, n) => [it, n]).filter(([it]) => !k || (it.label && NX.fold(it.label).includes(k)));
      $('.menu-list', el).innerHTML = vis.length ? vis.map(([it, n]) => row(it, n)).join('') : html`<p class="none">No matches</p>`;
    };
    el.innerHTML = content || html`${showSearch && html`<input type="search" class="menu-q" placeholder="Filter…" aria-label="Filter options">`}<div class="menu-list" role="menu"></div>${foot}`;
    layer().append(el);
    menu = { el, anchor, onClose };
    anchor.setAttribute?.('aria-expanded', 'true');
    if (!content) {
      draw();
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-k]'); if (!b) return;
        const it = items[b.dataset.k];
        if (multi) { it.checked = !it.checked; draw($('.menu-q', el)?.value); $(`[data-k="${b.dataset.k}"]`, el)?.focus(); onPick(items.filter(x => x.checked).map(x => x.value), it); }
        else { NX.closeMenu(true); it.run ? it.run() : onPick?.(it.value, it); }
      });
      $('.menu-q', el)?.addEventListener('input', e => draw(e.target.value));
    }
    el.addEventListener('keydown', e => {
      const bs = $$('.menu-list button', el), k = bs.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); bs[(k + 1) % bs.length]?.focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); bs[(k - 1 + bs.length) % bs.length]?.focus(); }
      if (e.key === 'Enter' && e.target.matches('.menu-q')) { e.preventDefault(); bs[0]?.click(); }
    });
    place(el, anchor);
    (($('.menu-q', el) || $('[aria-checked=true]', el) || $('button,input,select', el)))?.focus({ preventScroll: true });
    return el;
  };
  document.addEventListener('pointerdown', e => { if (menu && !menu.el.contains(e.target) && !menu.anchor.contains?.(e.target)) NX.closeMenu(); }, true);
  addEventListener('resize', () => NX.closeMenu());
  document.addEventListener('scroll', e => {
    if (!menu || menu.el.contains(e.target) || !e.target.contains?.(menu.anchor)) return;
    const r = menu.anchor.getBoundingClientRect?.();
    if (r && r.bottom > 0 && r.top < innerHeight) place(menu.el, menu.anchor); else NX.closeMenu();
  }, true);

  /* ---------- Modals ---------- */
  const stack = [];
  NX.modal = ({ title, body, foot, size = '', onClose, cls = '' }) => {
    NX.closeMenu();
    const back = document.activeElement, w = document.createElement('div');
    w.className = 'modal-wrap';
    w.innerHTML = html`<div class="modal ${size} ${cls}" role="dialog" aria-modal="true" aria-label="${title}">${title && html`<header><h2>${title}</h2><button type="button" class="ib" data-close aria-label="Close">${icon('x')}</button></header>`}<div class="modal-body">${body}</div>${foot && html`<footer>${foot}</footer>`}</div>`;
    layer().append(w);
    $('#app').inert = true;
    stack.forEach(s => { s.w.inert = true; });
    const close = () => {
      const k = stack.findIndex(s => s.w === w); if (k < 0) return;
      stack.splice(k, 1); w.remove();
      if (stack.length) stack[stack.length - 1].w.inert = false; else $('#app').inert = false;
      NX.closeMenu(); if (back?.isConnected) back.focus({ preventScroll: true }); onClose?.();
    };
    stack.push({ w, close });
    w.addEventListener('pointerdown', e => { if (e.target === w) close(); });
    w.addEventListener('click', e => { if (e.target.closest('[data-close]')) close(); });
    NX.hydrate(w);
    ($('[autofocus]', w) || $('input,select,textarea,button:not([data-close])', w) || $('[data-close]', w))?.focus();
    return { el: w, close };
  };
  NX.modalOpen = () => stack.length > 0;
  NX.escape = () => { if (menu) { NX.closeMenu(true); return true; } if (stack.length) { stack[stack.length - 1].close(); return true; } return false; };
  NX.confirm = ({ title, text, ok = t('Confirm'), danger, run }) => {
    const m = NX.modal({ title, size: 'sm', body: html`<p class="lead">${text}</p>`, foot: html`<button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn ${danger ? 'danger' : 'primary'}" id="ok" autofocus>${ok}</button>` });
    $('#ok', m.el).onclick = () => { m.close(); run(); };
  };
  /* Form modal with inline validation. fields: {id,label,type,value,opts,required,validate,hint,half} */
  const control = f => {
    const a = html`id="f-${f.id}" name="${f.id}" ${f.required && NX.raw('required aria-required="true"')} ${f.auto && NX.raw('autofocus')} aria-describedby="e-${f.id}"`;
    if (f.type === 'select') return html`<select ${a}>${f.opts.map(o => html`<option value="${o.id}" ${String(o.id) === String(f.value ?? '') && NX.raw('selected')}>${o.name}</option>`)}</select>`;
    if (f.type === 'textarea') return html`<textarea ${a} rows="${f.rows || 4}" placeholder="${f.ph}">${f.value}</textarea>`;
    if (f.type === 'chips') return html`<div class="chips" id="f-${f.id}">${f.opts.map(o => html`<label><input type="checkbox" name="${f.id}" value="${o.id}" ${(f.value || []).includes(o.id) && NX.raw('checked')}><span>${o.name}</span></label>`)}</div>`;
    return html`<input ${a} type="${f.type || 'text'}" value="${f.value}" placeholder="${f.ph}" ${f.min != null && html`min="${f.min}"`} ${f.max != null && html`max="${f.max}"`} autocomplete="off">`;
  };
  NX.fields = fs => html`<div class="form">${fs.map(f => html`<div class="field ${f.half ? 'half' : ''}"><label for="f-${f.id}">${f.label}${f.required && html`<em aria-hidden="true">*</em>`}</label>${control(f)}<p class="err" id="e-${f.id}" aria-live="polite">${f.hint}</p></div>`)}</div>`;
  NX.readForm = (root, fs) => {
    const v = {}; let bad = null;
    fs.forEach(f => { v[f.id] = f.type === 'chips' ? $$(`[name="${f.id}"]:checked`, root).map(x => x.value) : ($(`#f-${f.id}`, root)?.value ?? '').trim(); if (f.type === 'number') v[f.id] = v[f.id] === '' ? 0 : Number(v[f.id]); });
    fs.forEach(f => {
      const box = $(`#f-${f.id}`, root), e = $(`#e-${f.id}`, root); if (!box) return;
      let msg = f.required && (v[f.id] === '' || (Array.isArray(v[f.id]) && !v[f.id].length)) ? t`${f.label} is required` : '';
      if (!msg && f.type === 'number' && (isNaN(v[f.id]) || (f.min != null && v[f.id] < f.min) || (f.max != null && v[f.id] > f.max))) msg = t`Enter a number from ${f.min} to ${f.max}`;
      if (!msg && f.validate) msg = f.validate(v[f.id], v) || '';
      e.textContent = msg || f.hint || ''; e.classList.toggle('on', !!msg); box.setAttribute('aria-invalid', String(!!msg));
      if (msg && !bad) bad = box;
    });
    if (bad) { (bad.matches('div') ? $('input', bad) : bad)?.focus(); return null; }
    return v;
  };
  NX.form = ({ title, fields, ok = t('Save'), size = '', onSubmit, extra, after }) => {
    const m = NX.modal({ title, size, body: html`<form id="mform" novalidate>${NX.fields(fields)}${extra}<button type="submit" hidden></button></form>`, foot: html`<button type="button" class="btn" data-close>Cancel</button><button type="submit" form="mform" class="btn primary">${ok}</button>` });
    $('#mform', m.el).onsubmit = e => { e.preventDefault(); const v = NX.readForm(m.el, fields); if (v && onSubmit(v, m) !== false) m.close(); };
    $('#mform', m.el).addEventListener('input', e => { const f = e.target.closest('.field'); if (f && $('.err.on', f)) { $('.err', f).classList.remove('on'); $('.err', f).textContent = ''; e.target.setAttribute('aria-invalid', 'false'); } });
    after?.(m);
    return m;
  };

  /* ---------- Drag and drop (pointer based: mouse, pen, and long-press on touch) ----------
     Items carry data-drag="<type>" data-id; zones carry data-zone="<type>". Drops go to NX.drops[type](id, zone, beforeId, ids). */
  let drag = null;
  const startDrag = (x, y) => {
    const r = drag.item.getBoundingClientRect(), g = drag.item.cloneNode(true);
    g.className += ' dragghost'; g.style.width = r.width + 'px'; g.removeAttribute('id');
    drag.dx = x - r.left; drag.dy = y - r.top; drag.ghost = g; drag.on = true;
    drag.mark = document.createElement('div'); drag.mark.className = 'dropmark';
    layer().append(g); drag.item.classList.add('dragging'); document.body.classList.add('is-dragging');
    moveDrag(x, y); autoScroll();
  };
  const moveDrag = (x, y) => {
    drag.x = x; drag.y = y;
    drag.ghost.style.transform = `translate(${x - drag.dx}px,${y - drag.dy}px) rotate(1.2deg)`;
    const z = document.elementFromPoint(x, y)?.closest(`[data-zone~="${drag.type}"]`);
    if (drag.zone && drag.zone !== z) drag.zone.classList.remove('over');
    drag.zone = z; if (!z) { drag.mark.remove(); return; }
    z.classList.add('over');
    if (z.dataset.sort === undefined) return;
    const items = $$(`[data-drag="${drag.type}"]`, z).filter(i => i !== drag.item);
    drag.before = items.find(i => { const r = i.getBoundingClientRect(); return y < r.top + r.height / 2; }) || null;
    const host = drag.before?.parentNode || $('[data-list]', z) || z;
    if (drag.mark.parentNode !== host || drag.mark.nextSibling !== drag.before) host.insertBefore(drag.mark, drag.before || $('[data-tail]', host));
  };
  const autoScroll = () => {
    if (!drag?.on) return;
    let n = document.elementFromPoint(drag.x, drag.y);
    const edge = 60, sp = d => Math.ceil((edge - d) / 5);
    let doneX = false, doneY = false;
    for (; n && n !== document.documentElement; n = n.parentElement) {
      const s = getComputedStyle(n), r = n.getBoundingClientRect();
      if (!doneY && /auto|scroll/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) { doneY = true; if (drag.y < r.top + edge) n.scrollTop -= sp(Math.max(0, drag.y - r.top)); else if (drag.y > r.bottom - edge) n.scrollTop += sp(Math.max(0, r.bottom - drag.y)); }
      if (!doneX && /auto|scroll/.test(s.overflowX) && n.scrollWidth > n.clientWidth + 1) { doneX = true; if (drag.x < r.left + edge) n.scrollLeft -= sp(Math.max(0, drag.x - r.left)); else if (drag.x > r.right - edge) n.scrollLeft += sp(Math.max(0, r.right - drag.x)); }
    }
    requestAnimationFrame(autoScroll);
  };
  const endDrag = (drop) => {
    if (!drag) return;
    const d = drag; drag = null; clearTimeout(d.timer);
    if (!d.on) return;
    d.ghost.remove(); d.mark.remove(); d.item.classList.remove('dragging'); document.body.classList.remove('is-dragging'); d.zone?.classList.remove('over');
    if (d.mouse) { suppressClick = true; setTimeout(() => { suppressClick = false; }, 0); }
    if (drop && d.zone) NX.drops[d.type]?.(d.item.dataset.id, d.zone.dataset, d.before?.dataset.id || null, $$(`[data-drag="${d.type}"]`, d.zone).map(x => x.dataset.id), d.item.dataset);
  };
  document.addEventListener('pointerdown', e => {
    if (e.button || drag) return;
    const item = e.target.closest('[data-drag]');
    const ctl = e.target.closest('button,input,textarea,select,a');
    if (!item || (ctl && ctl !== item && !ctl.matches('[data-grip]'))) return;
    drag = { item, type: item.dataset.drag, x0: e.clientX, y0: e.clientY, mouse: e.pointerType === 'mouse', id: e.pointerId };
    if (!drag.mouse) drag.timer = setTimeout(() => { if (drag && !drag.on) { startDrag(drag.x0, drag.y0); navigator.vibrate?.(12); } }, 320);
  });
  document.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.on) return moveDrag(e.clientX, e.clientY);
    const far = Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6;
    if (far && drag.mouse) { getSelection()?.removeAllRanges(); startDrag(e.clientX, e.clientY); } else if (far) endDrag(false);
  });
  document.addEventListener('pointerup', () => endDrag(true));
  document.addEventListener('pointercancel', () => endDrag(false));
  document.addEventListener('touchmove', e => { if (drag?.on) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', e => { if (drag && !drag.mouse) e.preventDefault(); });
  document.addEventListener('selectstart', e => { if (drag?.mouse) e.preventDefault(); });
  NX.cancelDrag = () => { if (drag?.on) { endDrag(false); return true; } return false; };

  /* ---------- Filters, shared by board, backlog, issues, calendar, timeline ---------- */
  const q = NX.q;
  const blank = () => ({ q: '', project: [], type: [], assignee: [], priority: [], status: [], label: [], sprint: [], due: [] });
  NX.filter = scope => NX.prefs.filters[scope] = Object.assign(blank(), NX.prefs.filters[scope]);
  NX.setFilter = (scope, patch) => { NX.prefs.filters[scope] = Object.assign(blank(), patch); NX.savePrefs(); };
  const dueKey = i => !i.due ? 'none' : q.late(i) ? 'overdue' : i.due === D.today() ? 'today' : i.due > D.today() && D.diff(D.today(), i.due) <= 7 ? 'week' : 'later';
  const FILTERS = {
    project: { name: 'Project', get: i => i.project, opts: () => q.db.projects.map(p => ({ value: p.id, label: p.name, lead: html`<i class="dot" style="background:${p.color}"></i>` })) },
    type: { name: 'Type', get: i => i.type, opts: () => NX.list(NX.TYPE).map(x => ({ value: x.id, label: x.name, lead: ui.type(x.id) })) },
    assignee: { name: 'Assignee', get: i => i.assignee || 'none', opts: () => [...q.db.users.map(u => ({ value: u.id, label: u.name, lead: ui.avatar(u, 's') })), { value: 'none', label: t('Unassigned'), lead: ui.avatar(null, 's') }] },
    priority: { name: 'Priority', get: i => i.priority, opts: () => NX.list(NX.PRIORITY).map(x => ({ value: x.id, label: x.name, lead: ui.priority(x.id, false) })) },
    status: { name: 'Status', get: i => i.status, opts: () => NX.list(NX.STATUS).map(x => ({ value: x.id, label: x.name, lead: html`<i class="dot" style="background:${x.color}"></i>` })) },
    label: { name: 'Label', get: i => i.labels, opts: () => q.db.labels.map(l => ({ value: l, label: l })) },
    sprint: { name: 'Sprint', get: i => i.sprint || 'none', opts: () => [...q.db.sprints].reverse().map(s => ({ value: s.id, label: s.name, hint: s.state === 'active' ? t('Active') : s.state === 'planned' ? t('Planned') : t('Closed') })).concat({ value: 'none', label: t('No sprint') }) },
    due: { name: 'Due date', get: dueKey, opts: () => NX.list(NX.DUE).map(x => ({ value: x.id, label: x.name })) }
  };
  NX.local(FILTERS);
  NX.match = (i, f) => {
    if (f.q) { const k = NX.fold(f.q); if (!NX.fold(`${i.key} ${i.title} ${i.labels.join(' ')}`).includes(k)) return false; }
    return Object.entries(FILTERS).every(([k, d]) => { const s = f[k]; if (!s?.length) return true; const v = d.get(i); return Array.isArray(v) ? v.some(x => s.includes(x)) : s.includes(v); });
  };
  NX.filtering = f => !!f.q || Object.keys(FILTERS).some(k => f[k]?.length);
  NX.filterBar = (scope, keys, extra) => {
    const f = NX.filter(scope);
    return html`<div class="filters"><div class="fsearch">${icon('search')}<input id="fq-${scope}" type="search" data-input="filter-q" data-scope="${scope}" value="${f.q}" placeholder="Search issues" aria-label="Search issues in this view"></div>
      <div class="fchips">${keys.map(k => { const s = f[k], o = s.length === 1 && FILTERS[k].opts().find(x => x.value === s[0]); return html`<button type="button" class="chip ${s.length ? 'on' : ''}" data-act="filter-open" data-scope="${scope}" data-k="${k}">${FILTERS[k].name}${s.length > 0 && html`<b>${o ? o.label : s.length}</b>`}${icon('chevron-down')}</button>`; })}
      ${NX.filtering(f) && html`<button type="button" class="chip clear" data-act="filter-clear" data-scope="${scope}">${icon('x')}Clear</button>`}</div>${extra && html`<div class="fextra">${extra}</div>`}</div>`;
  };
  const refilter = NX.debounce(() => { NX.savePrefs(); NX.render(); }, 140);
  on('filter-q', el => { NX.filter(el.dataset.scope).q = el.value; NX.page = {}; refilter(); });
  on('filter-open', el => {
    const { scope, k } = el.dataset, f = NX.filter(scope);
    NX.menu(el, { multi: true, items: FILTERS[k].opts().map(o => ({ ...o, checked: f[k].includes(o.value) })), onPick: v => { f[k] = v; NX.page = {}; NX.savePrefs(); NX.render(); const a = $(`[data-act="filter-open"][data-scope="${scope}"][data-k="${k}"]`); if (a && menu) { menu.anchor = a; a.setAttribute('aria-expanded', 'true'); } } });
  });
  on('filter-clear', el => { NX.setFilter(el.dataset.scope, {}); NX.page = {}; NX.render(); });
  on('filter-toggle', el => { const f = NX.filter(el.dataset.scope), a = f[el.dataset.k], v = el.dataset.v; f[el.dataset.k] = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; NX.savePrefs(); NX.render(); });
  NX.page = {};

  /* ---------- Field picker: one editor for every issue attribute, used by tables, cards and the detail panel ---------- */
  NX.pick = (el, field, cur, cb, i = {}) => {
    const simple = (items) => NX.menu(el, { items: items.map(x => ({ ...x, checked: x.value === cur })), onPick: cb });
    const from = k => FILTERS[k].opts();
    switch (field) {
      case 'status': case 'priority': return simple(from(field));
      case 'type': return simple(from('type'));
      case 'project': return simple(from('project'));
      case 'assignee': return simple([...q.db.users.map(u => ({ value: u.id, label: u.name, lead: ui.avatar(u, 's'), hint: q.active() ? NX.pc(q.load(u.id).pct) : '' })), { value: null, label: t('Unassigned'), lead: ui.avatar(null, 's') }]);
      case 'reporter': return simple(from('assignee').slice(0, -1));
      case 'sprint': return simple([...q.db.sprints.filter(s => s.state !== 'done' || s.id === cur).map(s => ({ value: s.id, label: s.name, hint: s.state === 'active' ? t('Active') : D.range(s.start, s.end) })), { value: null, label: t('Backlog') }]);
      case 'points': return simple([0, 1, 2, 3, 5, 8, 13, 20].map(p => ({ value: p, label: p ? String(p) : t('Not estimated') })));
      case 'parent': return simple([...q.db.issues.filter(x => x.type === 'epic' && x.project === i.project && x.id !== i.id).map(x => ({ value: x.id, label: x.title, hint: x.key, lead: ui.type('epic') })), { value: null, label: t('No parent') }]);
      case 'labels': case 'components': {
        const all = field === 'labels' ? q.db.labels : q.project(i.project).components;
        return NX.menu(el, { multi: true, items: all.map(l => ({ value: l, label: l, checked: (cur || []).includes(l) })), onPick: cb });
      }
      case 'start': case 'due': {
        const m = NX.menu(el, { cls: 'date', content: html`<div class="datebox"><label for="dpick">${NX.fieldName(field)}</label><input id="dpick" type="date" value="${cur}"><div class="row">${[[t('Today'), 0], [t('Tomorrow'), 1], [t('In a week'), 7]].map(([l, k]) => html`<button type="button" class="chip" data-d="${D.add(D.today(), k)}">${l}</button>`)}</div><p class="err" id="derr"></p><div class="row end"><button type="button" class="btn sm" data-d="">Clear</button><button type="button" class="btn sm primary" data-ok>Apply</button></div></div>` });
        if (!m) return;
        const apply = v => {
          if (v && field === 'due' && i.start && v < i.start) return void (Object.assign($('#derr', m), { textContent: t`Must be on or after the start date, ${D.fmt(i.start)}` }).classList.add('on'));
          if (v && field === 'start' && i.due && v > i.due) return void (Object.assign($('#derr', m), { textContent: t`Must be on or before the due date, ${D.fmt(i.due)}` }).classList.add('on'));
          NX.closeMenu(true); cb(v || null);
        };
        m.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) apply(b.dataset.d); else if (e.target.closest('[data-ok]')) apply($('#dpick', m).value); });
        m.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'dpick') apply(e.target.value); });
      }
    }
  };
  on('edit-field', (el) => {
    const { id, field } = el.dataset, i = q.issue(id);
    NX.pick(el, field, i[field], v => {
      const blocked = field === 'status' && v === 'done' ? q.blockers(i) : [];
      NX.updateIssue(id, { [field]: v });
      if (blocked.length) NX.toast(t`${i.key} is done but still blocked by ${blocked.map(b => b.key).join(', ')}`, { kind: 'warn' });
      const a = menu && $(`[data-act="edit-field"][data-id="${id}"][data-field="${field}"]`); if (a) menu.anchor = a;
    }, i);
  });

  /* ---------- Files ---------- */
  NX.save = async (name, data, type = 'text/plain') => {
    const blob = data instanceof Blob ? data : new Blob([type === 'text/csv' ? '\ufeff' + data : data], { type: type + ';charset=utf-8' });
    try {
      if (window.claude?.use) { /* hosted preview: downloads go through the viewer */
        const d = await window.claude.use('downloads');
        if (d) { await d.save({ filename: name, data: blob }); return NX.toast(t`${name} saved`); }
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000); NX.toast(t`${name} downloaded`);
    } catch { NX.toast(t('The file was not saved'), { kind: 'warn' }); }
  };
  NX.copy = async (text, msg = t('Copied')) => {
    try { await navigator.clipboard.writeText(text); NX.toast(msg); }
    catch { const box = Object.assign(document.createElement('textarea'), { value: text }); document.body.append(box); box.select(); const ok = document.execCommand('copy'); box.remove(); NX.toast(ok ? msg : t('Copying is blocked in this browser'), { kind: ok ? '' : 'warn' }); }
  };
  /* Semicolons and a BOM open cleanly in Turkish-locale Excel; leading = + - @ are neutralised */
  NX.csv = (cols, rows) => [cols, ...rows].map(r => r.map(c => { let s = String(c ?? ''); if (/^[=+\-@]/.test(s) && isNaN(s)) s = "'" + s; return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(';')).join('\n');
  NX.exportMenu = (el, name, cols, rows, extra = []) => NX.menu(el, { items: [
    { label: t('Download CSV'), icon: 'download', run: () => NX.save(name + '.csv', NX.csv(cols, rows), 'text/csv') },
    { label: t('Download JSON'), icon: 'file-text', run: () => NX.save(name + '.json', JSON.stringify(rows.map(r => Object.fromEntries(cols.map((c, k) => [c, r[k]]))), null, 2), 'application/json') },
    { label: t('Copy table'), icon: 'copy', run: () => NX.copy([cols, ...rows].map(r => r.join('\t')).join('\n'), t('Table copied')) }, ...extra] });
})();
