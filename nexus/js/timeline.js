/* NEXUS timeline: Gantt with draggable bars, dependencies, milestones, conflicts and critical path. */
(() => {
  const { t, html, icon, ui, on, q, $, $$ } = NX, D = NX.date;
  const ZOOM = { week: 26, month: 11, quarter: 4.6 };
  const dated = pid => q.db.issues.filter(i => (!pid || i.project === pid) && i.start && i.due);
  const deps = l => { const ids = new Set(l.map(i => i.id)); return l.flatMap(i => i.links.filter(x => x.type === 'blocks' && ids.has(x.to)).map(x => [i, q.issue(x.to)])); };
  const clash = ([a, b]) => b.start <= a.due && a.status !== 'done';

  /* Longest finish-to-start chain of open work in a project, measured in working duration */
  NX.criticalPath = pid => {
    const l = dated(pid).filter(i => i.type !== 'epic' && i.status !== 'done'), e = deps(l), memo = {};
    const best = (i, seen = []) => { if (memo[i.id]) return memo[i.id]; if (seen.includes(i.id)) return { days: 0, ids: [] }; let b = { days: 0, ids: [] }; e.filter(x => x[1].id === i.id).forEach(([p]) => { const r = best(p, [...seen, i.id]); if (r.days > b.days) b = r; }); return memo[i.id] = { days: b.days + D.diff(i.start, i.due) + 1, ids: [...b.ids, i.id] }; };
    return l.map(i => best(i)).sort((a, b) => b.days - a.days).find(r => r.ids.length > 1) || { days: 0, ids: [] };
  };

  NX.gantt = (scope, pid) => {
    const zoom = NX.tab('zoom', 'month'), px = ZOOM[zoom], crit = NX.tab('crit', false), depOn = NX.tab('deps', true), f = NX.filter(scope), ps = q.db.projects.filter(p => (!pid || p.id === pid) && (!f.project.length || f.project.includes(p.id)));
    if (!ps.length) return ui.empty('chart-gantt', t('No projects to show'), t('Change the filters to see the timeline.'));
    const from = D.monday(D.add(ps.map(p => p.start).sort()[0], -7)), last = [...ps.map(p => p.end), ...ps.flatMap(p => p.milestones.map(m => m.date)), ...dated(pid).map(i => i.due)].sort().pop(), to = D.add(last, 28), days = D.diff(from, to) + 1, W = days * px, X = d => D.diff(from, d) * px, today = D.today();
    const sub = { ...f, project: [] }, rows = []; let y = 0;
    const cp = {}; ps.forEach(p => { cp[p.id] = NX.criticalPath(p.id); });
    ps.forEach((p, n) => {
      const id = 'gt-' + p.id, shut = !pid && (NX.prefs.collapsed[id] ?? n > 1);
      rows.push({ p, y, h: 44, shut, id }); y += 44;
      if (!shut) dated(p.id).filter(i => NX.match(i, sub) && (NX.tab('gdone', false) || i.status !== 'done')).sort((a, b) => (a.type === 'epic' ? 0 : 1) - (b.type === 'epic' ? 0 : 1) || (a.start < b.start ? -1 : a.start > b.start ? 1 : 0)).forEach(i => { rows.push({ i, p, y, h: 36 }); y += 36; });
    });
    const at = Object.fromEntries(rows.filter(r => r.i).map(r => [r.i.id, r])), E = deps(rows.filter(r => r.i).map(r => r.i)), onPath = new Set(crit ? ps.flatMap(p => cp[p.id].ids) : []);
    const months = [], ticks = [];
    for (let d = from; d <= to;) { const m = D.parse(d), e = D.iso(new Date(m.getFullYear(), m.getMonth() + 1, 0)), z = e < to ? e : to; months.push({ x: X(d), w: (D.diff(d, z) + 1) * px, t: m.toLocaleDateString(NX.locale(), { month: zoom === 'quarter' ? 'short' : 'long', year: 'numeric' }) }); d = D.add(z, 1); }
    for (let d = from; d <= to; d = D.add(d, 7)) ticks.push(d);
    const path = ([a, b]) => { const A = at[a.id], B = at[b.id], x1 = X(a.due) + px, y1 = A.y + 18, x2 = X(b.start), y2 = B.y + 18, k = onPath.has(a.id) && onPath.has(b.id), c = clash([a, b]); const mid = x2 - x1 > 16 ? `H${x1 + 8}V${y2}H${x2 - 2}` : `H${x1 + 8}V${y1 + (y2 > y1 ? 18 : -18)}H${x2 - 10}V${y2}H${x2 - 2}`; return `<path class="dep ${c ? 'bad' : k ? 'crit' : ''}" data-a="${a.id}" data-b="${b.id}" d="M${x1},${y1}${mid}" marker-end="url(#ar${c ? 'b' : k ? 'c' : ''})"/>`; };
    const bar = r => { const i = r.i, x = X(i.start), w = Math.max(px, (D.diff(i.start, i.due) + 1) * px), c = i.type === 'epic' ? NX.TYPE.epic.color : r.p.color, pc = i.type === 'epic' ? NX.pct(q.children(i.id).filter(q.done).length, q.children(i.id).length) : i.status === 'done' ? 100 : NX.pct(i.subtasks.filter(s => s.done).length, i.subtasks.length); return html`<div class="gbar ${i.type === 'epic' ? 'epic' : ''} ${i.status === 'done' ? 'done' : ''} ${q.late(i) ? 'late' : ''} ${crit ? (onPath.has(i.id) ? 'on' : 'off') : ''}" style="left:${x}px;width:${w}px;top:${r.y + 7}px;--c:${c}" data-g="issue" data-id="${i.id}" tabindex="0" role="button" aria-label="${i.key} ${i.title}, ${D.range(i.start, i.due)}. Arrow keys move, Shift and arrow keys resize."><i style="width:${pc}%"></i><b data-h="l"></b><b data-h="r"></b><span class="${w < 90 ? 'out' : ''}">${i.key}</span></div>`; };
    const E2 = deps(dated(pid)).filter(clash);
    const main = ps.length === 1 ? cp[ps[0].id] : null;
    return html`<div class="gtools">${ui.seg('g-zoom', zoom, [['week', t('Weeks')], ['month', t('Months')], ['quarter', t('Quarters')]])}<button type="button" class="chip ${crit ? 'on' : ''}" data-act="g-tog" data-k="crit" aria-pressed="${String(crit)}">${icon('route')}Critical path</button><button type="button" class="chip ${depOn ? 'on' : ''}" data-act="g-tog" data-k="deps" data-d="1" aria-pressed="${String(depOn)}">${icon('git-branch')}Dependencies</button><button type="button" class="chip ${NX.tab('gdone', false) ? 'on' : ''}" data-act="g-tog" data-k="gdone" aria-pressed="${String(NX.tab('gdone', false))}">${icon('circle-check')}Completed work</button><span class="grow"></span>${E2.length > 0 && html`<button type="button" class="btn sm warnb" data-act="g-fix" data-p="${pid}">${icon('triangle-alert')}<span>Resolve ${NX.plural(E2.length, 'conflict')}</span></button>`}${ui.btn(t('Today'), 'g-today', { kind: 'sm' })}${ui.btn(t('Milestone'), 'g-mile', { kind: 'sm', icon: 'plus', data: { p: pid } })}</div>
      ${crit && html`<p class="note">${icon('route')}<span>${main ? (main.ids.length ? t`${NX.plural(main.ids.length, 'issue')} in sequence, ${main.days} days: ${main.ids.map(x => q.issue(x).key).join(' → ')}. A delay on any of them delays the last.` : t('No linked open work in this project.')) : t('Highlighted bars form the longest chain of dependent open work in each project. A delay there delays delivery.')}</span></p>`}
      <div class="gantt" data-scroll="gantt-${scope}-${zoom}" data-from="${from}" data-px="${px}" id="gantt"><div class="g-in" style="width:calc(var(--gl) + ${W}px)"><div class="g-head"><div class="g-corner">Work</div><div class="g-scale" style="width:${W}px">${months.map(m => html`<span class="gm" style="left:${m.x}px;width:${m.w}px"><em>${m.w > 50 && m.t}</em></span>`)}${zoom !== 'quarter' && ticks.map(d => html`<span class="gw" style="left:${X(d)}px">${D.parse(d).getDate()}</span>`)}</div></div>
      <div class="g-body" style="height:${y + 12}px"><div class="g-left">${rows.map(r => r.i ? html`<button type="button" class="g-name" style="height:36px" data-act="open-issue" data-id="${r.i.id}">${ui.type(r.i.type)}<span class="key">${r.i.key}</span><span class="t">${r.i.title}</span></button>` : html`<button type="button" class="g-name top" style="height:44px" data-act="g-fold" data-k="${r.id}" data-shut="${r.shut ? 1 : 0}" aria-expanded="${String(!r.shut)}">${!pid && icon(r.shut ? 'chevron-right' : 'chevron-down')}<i class="dot" style="background:${r.p.color}"></i><span class="t">${r.p.name}</span><small>${q.progress(r.p.id).pct}%</small></button>`)}</div>
      <div class="g-canvas" style="width:${W}px;background-size:${px * 7}px 100%">${q.db.sprints.map(s => s.end >= from && s.start <= to && zoom !== 'quarter' && html`<div class="g-sprint ${s.state}" style="left:${X(s.start)}px;width:${(D.diff(s.start, s.end) + 1) * px}px" title="${s.name}"></div>`)}${rows.map(r => html`<div class="g-row ${r.i ? '' : 'top'}" style="top:${r.y}px;height:${r.h}px"></div>`)}<div class="g-today" style="left:${X(today) + px / 2}px"><span>Today</span></div>
      <svg class="g-deps" width="${W}" height="${y}" aria-hidden="true"><defs>${NX.raw(['', 'b', 'c'].map(k => `<marker id="ar${k}" class="ar${k}" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L6,3L0,6z"/></marker>`).join(''))}</defs>${NX.raw(depOn ? E.map(path).join('') : '')}</svg>
      ${rows.map(r => r.i ? bar(r) : html`<div class="gproj" style="left:${X(r.p.start)}px;width:${(D.diff(r.p.start, r.p.end) + 1) * px}px;top:${r.y + 16}px;--c:${r.p.color}" data-g="project" data-id="${r.p.id}" title="${r.p.name}, ${D.range(r.p.start, r.p.end)}"><i style="width:${q.progress(r.p.id).pct}%"></i><b data-h="l"></b><b data-h="r"></b></div>${r.p.milestones.map(m => html`<button type="button" class="gmile ${m.date < today ? 'past' : ''}" style="left:${X(m.date) + px / 2}px;top:${r.y + 12}px;--c:${r.p.color}" data-g="mile" data-id="${r.p.id}" data-m="${m.id}" aria-label="Milestone ${m.name}, ${D.long(m.date)}" title="${m.name}, ${D.long(m.date)}"></button>`)}`)}</div></div></div></div>
      <div class="legend foot"><span><i class="mi"></i>Milestone, drag to move or click to edit</span><span><i style="--c:#94A3B8"></i>Drag a bar to move it, drag its edge to change length</span><span><i style="--c:#EF4444"></i>Red link: work starts before its dependency ends</span></div>`;
  };
  NX.views.timeline = {
    title: 'Timeline', wide: true,
    render: () => html`${ui.head(t('Timeline'), t('Every project, dependency and milestone on one plan. Dates change as you drag.'), html`${ui.btn(t('Export'), 'g-export', { icon: 'download' })}${ui.btn(t('Create issue'), 'create-issue', { icon: 'plus', kind: 'primary' })}`)}${NX.filterBar('timeline', ['project', 'assignee', 'priority', 'type'])}${NX.gantt('timeline')}`,
    after: () => centre()
  };
  /* Open on today unless the person already scrolled this view */
  const seen = new Set();
  const centre = force => { const g = $('#gantt'); if (!g) return; const k = g.dataset.scroll; if (seen.has(k) && !force) return; seen.add(k); const left = parseFloat(getComputedStyle(g).getPropertyValue('--gl')); g.scrollLeft = Math.max(0, D.diff(g.dataset.from, D.today()) * g.dataset.px - (g.clientWidth - left) * 0.3); };
  NX.ganttCentre = centre; NX.ganttReset = () => seen.clear();
  on('g-zoom', el => { NX.setTab('zoom', el.dataset.v); NX.render(); centre(true); });
  on('g-tog', el => { NX.setTab(el.dataset.k, !NX.tab(el.dataset.k, !!el.dataset.d)); NX.render(); });
  on('g-today', () => centre(true));
  on('g-fold', el => { NX.prefs.collapsed[el.dataset.k] = el.dataset.shut !== '1'; NX.savePrefs(); NX.render(); });
  on('g-export', el => NX.exportMenu(el, 'nexus-timeline', [t('Key'), t('Summary'), t('Project'), t('Type'), t('Status'), t('Start'), t('Due'), t('Blocks')], dated().map(i => [i.key, i.title, q.project(i.project).name, NX.TYPE[i.type].name, NX.STATUS[i.status].name, i.start, i.due, i.links.filter(l => l.type === 'blocks').map(l => q.issue(l.to)?.key).join(' ')])));
  on('g-fix', el => {
    const ch = {}, get = i => ch[i.id] || i, e = deps(dated(el.dataset.p || undefined)).filter(([a]) => a.status !== 'done'); let guard = 0, hit = true;
    while (hit && guard++ < 200) { hit = false; e.forEach(([a, b]) => { const A = get(a), B = get(b); if (B.start <= A.due) { const len = D.diff(B.start, B.due), s = D.add(A.due, 1); ch[b.id] = { start: s, due: D.add(s, len) }; hit = true; } }); }
    const n = Object.keys(ch).length; NX.mutate(() => Object.entries(ch).forEach(([id, v]) => NX.updateIssue(id, v)), { undo: t`${NX.plural(n, 'issue')} moved after their dependencies` });
  });
  const mileForm = (pid, m) => NX.form({ title: m ? t('Edit milestone') : t('Add milestone'), size: 'sm', ok: m ? t('Save') : t('Add milestone'), fields: [{ id: 'name', label: t('Name'), value: m?.name, required: true, auto: true }, ...(m ? [] : [{ id: 'project', label: t('Project'), type: 'select', opts: q.db.projects, value: pid }]), { id: 'date', label: t('Date'), type: 'date', value: m?.date || D.add(D.today(), 14), required: true }],
    extra: m && html`<button type="button" class="btn sm danger-t" id="mdel">${icon('trash-2')}<span>Delete milestone</span></button>`,
    after: x => { const b = $('#mdel', x.el); if (b) b.onclick = () => { x.close(); NX.mutate(() => { const p = q.project(pid); p.milestones = p.milestones.filter(k => k.id !== m.id); }, { undo: t('Milestone deleted') }); }; },
    onSubmit: v => NX.mutate(() => { if (m) Object.assign(m, v); else { q.project(v.project).milestones.push({ id: NX.uid('m'), name: v.name, date: v.date }); NX.log(`added milestone ${v.name}`, v.project); } }) });
  on('g-mile', el => mileForm(el.dataset.p || undefined));

  /* ---------- Bar dragging ---------- */
  let g = null;
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-g]'); if (!b || e.button) return;
    const box = b.closest('.gantt'), kind = b.dataset.g, id = b.dataset.id, o = kind === 'issue' ? q.issue(id) : q.project(id), m = kind === 'mile' && o.milestones.find(x => x.id === b.dataset.m);
    g = { b, kind, id, m, px: +box.dataset.px, mode: m ? 'move' : e.target.dataset.h || 'move', x: e.clientX, s: m ? m.date : o.start, e: m ? m.date : (kind === 'issue' ? o.due : o.end), left: parseFloat(b.style.left), w: parseFloat(b.style.width) || 0, d: 0, moved: false };
    b.setPointerCapture(e.pointerId); e.preventDefault(); b.focus({ preventScroll: true });
  });
  const shift = () => { const k = D.diff(g.s, g.e), d = g.mode === 'l' ? Math.min(g.d, k) : g.mode === 'r' ? Math.max(g.d, -k) : g.d; return [g.mode === 'r' ? g.s : D.add(g.s, d), g.mode === 'l' ? g.e : D.add(g.e, d), d]; };
  document.addEventListener('pointermove', e => {
    if (!g) return;
    if (Math.abs(e.clientX - g.x) > 4) g.moved = true; if (!g.moved) return;
    g.d = Math.round((e.clientX - g.x) / g.px); const [s, f, d] = shift();
    if (g.mode !== 'r') g.b.style.left = g.left + d * g.px + 'px';
    if (g.mode === 'l') g.b.style.width = g.w - d * g.px + 'px'; if (g.mode === 'r') g.b.style.width = g.w + d * g.px + 'px';
    const tip = $('#tip'); tip.textContent = g.m ? D.long(s) : `${D.range(s, f)} (${NX.plural(D.diff(s, f) + 1, 'day')})`; tip.hidden = false; tip.style.left = Math.min(innerWidth - 200, e.clientX + 12) + 'px'; tip.style.top = e.clientY - 44 + 'px';
  });
  const apply = (kind, id, m, s, f) => {
    if (kind === 'issue') { const i = q.issue(id); NX.updateIssue(id, { start: s, due: f }, { undo: t`${i.key} rescheduled to ${D.range(s, f)}` }); const bad = deps(dated(i.project)).filter(x => (x[0].id === id || x[1].id === id) && clash(x)); if (bad.length) NX.toast(t`${i.key} now overlaps ${bad.map(x => (x[0].id === id ? x[1] : x[0]).key).join(', ')}`, { kind: 'warn' }); }
    else if (kind === 'mile') NX.mutate(() => { q.project(id).milestones.find(x => x.id === m.id).date = s; }, { undo: t`${m.name} moved to ${D.long(s)}` });
    else NX.mutate(() => { Object.assign(q.project(id), { start: s, end: f }); NX.log(`rescheduled ${q.project(id).name}`, id); }, { undo: t`${q.project(id).name} now runs ${D.range(s, f)}` });
  };
  const end = ok => {
    if (!g) return; const x = g, [s, f, d] = shift(); g = null; $('#tip').hidden = true;
    if (ok && x.moved && d) return apply(x.kind, x.id, x.m, s, f);
    if (x.moved) return NX.render();
    if (!ok) return;
    if (x.kind === 'issue') NX.openIssue(x.id); else if (x.kind === 'mile') mileForm(x.id, x.m); else if (NX.route.name === 'timeline') NX.go(`project-${x.id}-overview`);
  };
  document.addEventListener('pointerup', () => end(true));
  document.addEventListener('pointercancel', () => end(false));
  document.addEventListener('keydown', e => {
    const b = e.target.closest?.('[data-g]'); if (!b) return;
    if (e.key === 'Enter') { e.preventDefault(); if (b.dataset.g === 'issue') NX.openIssue(b.dataset.id); else if (b.dataset.g === 'mile') mileForm(b.dataset.id, q.project(b.dataset.id).milestones.find(x => x.id === b.dataset.m)); return; }
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || b.dataset.g !== 'issue') return;
    e.preventDefault(); const i = q.issue(b.dataset.id), s = e.shiftKey ? i.start : D.add(i.start, d), f = D.add(i.due, d);
    if (f >= s) { apply('issue', i.id, null, s, f); $(`[data-g="issue"][data-id="${i.id}"]`)?.focus({ preventScroll: true }); }
  });
})();
