/* NEXUS planning: prioritised backlog and the sprint lifecycle (create, plan, start, complete, review). */
(() => {
  const { t, html, icon, ui, on, q, $ } = NX, D = NX.date;
  const pts = l => NX.sum(l, i => i.points), ordered = l => l.sort((a, b) => a.order - b.order);
  const capacity = () => NX.sum(q.db.users, u => u.capacity);
  const open = l => l.filter(i => i.status !== 'done');

  NX.planRow = i => html`<div class="prow" data-drag="plan" data-id="${i.id}" data-act="open-issue" tabindex="0" aria-label="${i.key} ${i.title}">${icon('grip-vertical', 'grip')}${ui.type(i.type)}<span class="key">${i.key}</span><span class="t ${i.status === 'done' ? 'struck' : ''}">${i.title}</span><span class="tags">${i.labels.slice(0, 2).map(ui.tag)}</span><span class="proj sm"><i style="background:${q.project(i.project).color}"></i>${q.project(i.project).code}</span><button type="button" class="avb st" data-act="edit-field" data-field="status" data-id="${i.id}">${ui.status(i.status)}</button><button type="button" class="avb" data-act="edit-field" data-field="priority" data-id="${i.id}" aria-label="Change priority">${ui.priority(i.priority, false)}</button><button type="button" class="pts" data-act="edit-field" data-field="points" data-id="${i.id}" title="Story points">${i.points || '–'}</button><button type="button" class="avb" data-act="edit-field" data-field="assignee" data-id="${i.id}" aria-label="Change assignee">${ui.avatar(i.assignee, 's')}</button><button type="button" class="ib xs" data-act="issue-menu" data-id="${i.id}" aria-label="Actions for ${i.key}">${icon('ellipsis')}</button></div>`;
  NX.drops.plan = (id, z, before, ids) => {
    const i = q.issue(id), to = z.sprint || null, moved = (i.sprint || null) !== to;
    NX.mutate(() => { NX.reorder(id, before, ids); if (moved) NX.updateIssue(id, { sprint: to }); }, moved ? { undo: to ? t`${i.key} moved to ${q.sprint(to).name}` : t`${i.key} moved to the backlog` } : {});
  };
  const addForm = sid => html`<form class="inline padx" data-submit="plan-add" data-sprint="${sid}"><input id="pa-${sid || 'b'}" placeholder="${sid ? t`Add an issue to ${q.sprint(sid).name}` : t('Add an issue to the backlog')}" aria-label="New issue summary" maxlength="160"><button class="btn sm" type="submit">${icon('plus')}<span>Add</span></button></form>`;
  on('plan-add', el => {
    const box = $('input', el), v = box.value.trim(); if (v.length < 3) { box.focus(); return NX.toast(t('Use at least 3 characters for the summary'), { kind: 'warn' }); }
    box.value = ''; const f = NX.filter(NX.route.name === 'sprints' ? 'sprints' : 'backlog');
    const i = NX.createIssue({ title: v, sprint: el.dataset.sprint || null, type: 'story', project: f.project.length === 1 ? f.project[0] : q.db.projects[0].id });
    NX.toast(t`${i.key} created in ${q.project(i.project).name}`, { action: t('Open|verb'), run: () => NX.openIssue(i.id) }); document.getElementById('pa-' + (el.dataset.sprint || 'b'))?.focus();
  });
  const stageBar = l => { const all = pts(l); return html`<span class="stage" title="${NX.list(NX.STATUS).map(s => t`${s.name}: ${pts(l.filter(i => i.status === s.id))} pts`).join(', ')}">${['done', 'testing', 'review', 'progress', 'todo'].map(s => { const v = pts(l.filter(i => i.status === s)); return v > 0 && html`<i style="flex:${v};background:${NX.STATUS[s].color}"></i>`; })}${!all && html`<i style="flex:1"></i>`}</span>`; };
  const sprintActions = s => html`${s.state === 'planned' && ui.btn(t('Start sprint'), 'sprint-start', { data: { id: s.id }, kind: q.active() ? 'sm' : 'sm primary', icon: 'play' })}${s.state === 'active' && ui.btn(t('Complete sprint'), 'sprint-complete', { data: { id: s.id }, kind: 'sm primary', icon: 'check' })}${ui.iconBtn('ellipsis', 'sprint-menu', t`Actions for ${s.name}`, { id: s.id })}`;
  const block = (s, list, total) => {
    const id = 'bl-' + s.id, shut = NX.prefs.collapsed[id], cap = capacity(), p = pts(total);
    return html`<section class="card flush plan" data-zone="plan" data-sort data-sprint="${s.id}"><header><button type="button" class="ib" data-act="collapse" data-k="${id}" aria-expanded="${String(!shut)}" aria-label="Toggle ${s.name}">${icon(shut ? 'chevron-right' : 'chevron-down')}</button><div class="grow"><h2>${s.name}${s.state === 'active' && html`<span class="pill" style="--c:#10B981">Active</span>`}</h2><p>${D.range(s.start, s.end)}, ${NX.plural(total.length, 'issue')}${s.goal && html`. ${s.goal}`}</p></div>${stageBar(total)}<span class="cap ${p > cap ? 'over' : ''}" title="Planned points against total team capacity"><b>${p}</b> / ${cap} pts</span><div class="tools">${sprintActions(s)}</div></header>
      ${!shut && html`<div class="plist" data-list>${list.map(NX.planRow)}${!list.length && html`<p class="hollow">${total.length ? t('No issues match the filters.') : t('Drag issues here to plan this sprint.')}</p>`}<div data-tail></div></div>${addForm(s.id)}`}</section>`;
  };

  NX.views.backlog = {
    title: 'Backlog',
    render: () => {
      const f = NX.filter('backlog'), m = l => ordered(l.filter(i => NX.match(i, f))), w = q.work(), bl = w.filter(i => !i.sprint && i.status !== 'done'), list = m(bl), un = bl.filter(i => !i.points).length, v = q.velocity();
      return html`${ui.head(t('Backlog|list'), v ? t`${NX.plural(bl.length, t('unscheduled issue'))}, ${pts(bl)} points, about ${NX.num(pts(bl) / v, 1)} sprints of work at current velocity.` : t`${NX.plural(bl.length, t('unscheduled issue'))}, ${pts(bl)} points.`, html`${ui.btn(t('Create sprint'), 'sprint-new', { icon: 'target' })}${ui.btn(t('Create issue'), 'create-issue', { icon: 'plus', kind: 'primary' })}`)}
        ${NX.filterBar('backlog', ['assignee', 'priority', 'status', 'label', 'due', 'project', 'type'])}
        ${[q.active(), ...q.planned()].filter(Boolean).map(s => { const all = w.filter(i => i.sprint === s.id); return block(s, m([...all]), all); })}
        <section class="card flush plan" data-zone="plan" data-sort data-sprint=""><header><div class="grow"><h2>${t('Backlog|list')}</h2><p>Drag to prioritise. The top is what gets planned next. ${un > 0 && t`${un} not estimated yet.`}</p></div><span class="cap"><b>${pts(bl)}</b> pts</span><div class="tools">${ui.btn(t('Fill next sprint'), 'sprint-fill', { kind: 'sm', icon: 'sparkles', title: t('Add top backlog issues to the next planned sprint until velocity is reached') })}</div></header>
          <div class="plist" data-list>${list.map(NX.planRow)}${!list.length && html`<p class="hollow">${bl.length ? t('No issues match the filters.') : t('The backlog is empty. Everything is scheduled.')}</p>`}<div data-tail></div></div>${addForm('')}</section>`;
    }
  };

  const capTable = (s, l) => html`<div class="caprows">${q.db.users.map(u => { const p = pts(l.filter(i => i.assignee === u.id)), k = NX.pct(p, u.capacity); return html`<button type="button" data-act="member" data-id="${u.id}">${ui.avatar(u, 's')}<span>${u.name}</span>${ui.bar(k, k > 100 ? '#EF4444' : k > 85 ? '#F59E0B' : 'var(--primary)', t`${u.name} capacity`)}<small>${p} / ${u.capacity}</small></button>`; })}</div>`;
  const VIEW = {
    plan: () => {
      const s = q.sprint(NX.tab('sprint')) || q.active() || q.planned()[0], f = NX.filter('sprints'), w = q.work();
      if (!s || s.state === 'done') { const n = q.active() || q.planned()[0]; if (n) { NX.setTab('sprint', n.id); return VIEW.plan(); } return ui.empty('target', t('No sprint to plan'), t('Create a sprint to start scheduling work from the backlog.'), ui.btn(t('Create sprint'), 'sprint-new', { icon: 'plus', kind: 'primary' })); }
      const l = ordered(w.filter(i => i.sprint === s.id)), bl = ordered(w.filter(i => !i.sprint && i.status !== 'done' && NX.match(i, f))), v = q.velocity(), p = pts(l), left = D.diff(D.today(), s.end);
      return html`<div class="sprint-pick">${[q.active(), ...q.planned()].filter(Boolean).map(x => html`<button type="button" data-act="sprint-pick" data-v="${x.id}" aria-pressed="${String(x.id === s.id)}"><b>${x.name}</b><small>${x.state === 'active' && html`${t('Active')}, `}${D.range(x.start, x.end)}</small></button>`)}<button type="button" class="new" data-act="sprint-new">${icon('plus')}New sprint</button></div>
      <section class="card sprint-hero"><div><h2>${s.name}${s.state === 'active' && html`<span class="pill" style="--c:#10B981">Active</span>`}</h2><p class="goal">${icon('target')}${s.goal || t('No sprint goal yet.')} ${ui.btn(t('Edit'), 'sprint-edit', { kind: 'sm ghost', data: { id: s.id }, icon: 'pencil' })}</p></div>
        <dl class="facts"><div><dt>Dates</dt><dd>${D.range(s.start, s.end)}</dd></div><div><dt>${s.state === 'active' ? t('Time left') : t('Starts')}</dt><dd>${s.state === 'active' ? (left >= 0 ? NX.plural(left, 'day') : t`${-left} days over`) : D.due(s.start)}</dd></div><div><dt>Planned</dt><dd>${p} pts</dd></div><div><dt>${t('Done|count')}</dt><dd>${pts(l.filter(q.done))} pts</dd></div><div><dt>Velocity</dt><dd>${v} pts</dd></div></dl>
        <div class="tools">${sprintActions(s)}</div>
        <div class="meter"><div>${ui.bar(NX.pct(p, Math.max(p, v) || 1), p > v * 1.1 ? '#F59E0B' : 'var(--primary)', t('Planned against velocity'))}</div><small>${p > v * 1.1 ? t`${p - v} points above average velocity. Consider moving work out.` : p < v * 0.9 ? t`Room for about ${v - p} more points at average velocity.` : t('Planned load matches average velocity.')}</small></div></section>
      <div class="two"><section class="card flush plan" data-zone="plan" data-sort data-sprint=""><header><div class="grow"><h2>${t('Backlog|list')}</h2><p>${NX.plural(bl.length, 'issue')}, ${pts(bl)} pts</p></div></header><div class="padx">${NX.filterBar('sprints', ['project', 'priority', 'assignee'])}</div><div class="plist short" data-list data-scroll="spb">${bl.map(NX.planRow)}${!bl.length && html`<p class="hollow">Nothing unscheduled here.</p>`}<div data-tail></div></div></section>
        <section class="card flush plan" data-zone="plan" data-sort data-sprint="${s.id}"><header><div class="grow"><h2>${s.name}</h2><p>${NX.plural(l.length, 'issue')}, ${p} pts</p></div>${stageBar(l)}</header><div class="plist short" data-list data-scroll="sps">${l.map(NX.planRow)}${!l.length && html`<p class="hollow">Drag issues here from the backlog.</p>`}<div data-tail></div></div>${addForm(s.id)}</section></div>
      ${ui.card(t('Capacity by person'), capTable(s, l), { sub: t('Assigned points against each person’s capacity per sprint') })}`;
    },
    burndown: () => {
      const all = [...q.finished(), q.active()].filter(Boolean), s = all.find(x => x.id === NX.tab('bdown')) || q.active() || all[all.length - 1];
      if (!s) return ui.empty('trending-down', t('No sprint data yet'), t('Start a sprint to see its burndown.'));
      const b = q.burndown(s), l = q.work().filter(i => i.sprint === s.id);
      return html`${ui.card(t`${s.name} burndown`, NX.chart({ type: 'line', h: 340, label: t('Burndown'), x: b.days.map(d => D.fmt(d)), series: [{ name: t('Remaining points'), color: '#6366F1', values: b.left, fill: true }, { name: t('Ideal'), color: '#94A3B8', values: b.ideal, dashed: true }] }), { sub: s.goal, tools: html`<select data-change="bdown" aria-label="Sprint">${[...all].reverse().map(x => html`<option value="${x.id}" ${x.id === s.id && NX.raw('selected')}>${x.name}</option>`)}</select>` })}
      <div class="stats">${[[t('Scope'), t`${b.total} pts`], [t('Remaining'), t`${b.now} pts`], [t('Completed'), t`${pts(l.filter(q.done))} pts`], [t('Against ideal'), b.behind > 0 ? t`${b.behind} behind` : b.behind < 0 ? t`${-b.behind} ahead` : t('On line')]].map(([a, v]) => html`<div class="stat"><small>${a}</small><b>${v}</b></div>`)}</div>`;
    },
    velocity: () => {
      const f = q.finished().slice(-8), v = q.velocity();
      if (!f.length) return ui.empty('chart-column', t('No completed sprints yet'), t('Velocity appears once you complete a sprint.'));
      return html`${ui.card(t('Velocity'), NX.chart({ type: 'bar', h: 340, label: t('Velocity'), x: f.map(s => s.name), series: [{ name: t('Committed'), color: '#94A3B8', values: f.map(s => s.committed) }, { name: t('Completed'), color: '#6366F1', values: f.map(s => s.completed) }], refs: [{ label: t('Average'), value: v }], onClick: k => { NX.setTab('bdown', f[k].id); NX.setTab('sprints', 'burndown'); NX.render(); }, hint: t('Click for the burndown') }), { sub: t('Committed and completed points per sprint. Average covers the last three sprints.') })}`;
    },
    history: () => {
      const f = [...q.finished()].reverse();
      return f.length ? html`<div class="card flush scroll"><table class="tbl"><thead><tr><th>Sprint</th><th>Goal</th><th>Dates</th><th class="num">Committed</th><th class="num">Completed</th><th>Delivered</th><th class="num">Issues</th><th class="num">Carried over</th></tr></thead><tbody>${f.map(s => { const k = NX.pct(s.completed, s.committed); return html`<tr data-act="sprint-report" data-id="${s.id}" tabindex="0"><td><b>${s.name}</b></td><td class="wraptext">${s.goal}</td><td class="nw">${D.range(s.start, s.end)}</td><td class="num">${s.committed}</td><td class="num">${s.completed}</td><td><div class="barcell">${ui.bar(k, k >= 85 ? '#10B981' : '#F59E0B')}<small>${k}%</small></div></td><td class="num">${q.work().filter(i => i.sprint === s.id).length}</td><td class="num">${s.carried.length}</td></tr>`; })}</tbody></table></div>` : ui.empty('history', t('No sprint history'), t('Completed sprints are listed here with their results.'));
    }
  };
  NX.views.sprints = {
    title: 'Sprint Planning',
    render: () => { const tab = NX.tab('sprints', 'plan'); return html`${ui.head(t('Sprint Planning'), t('Plan against real velocity, then follow the sprint to completion.'), ui.btn(t('Create sprint'), 'sprint-new', { icon: 'plus', kind: 'primary' }))}${ui.tabs('sprints-tab', tab, [['plan', t('Planning')], ['burndown', t('Burndown')], ['velocity', t('Velocity')], ['history', t('History'), q.finished().length]])}${VIEW[tab]()}`; }
  };
  on('sprints-tab', el => { NX.setTab('sprints', el.dataset.v); NX.render(); });
  on('sprint-pick', el => { NX.setTab('sprint', el.dataset.v); NX.render(); });
  on('bdown', el => { NX.setTab('bdown', el.value); NX.render(); });
  on('sprint-report', el => { NX.setTab('bdown', el.dataset.id); NX.setTab('report', 'sprint'); NX.setTab('rsprint', el.dataset.id); NX.go('reports'); });

  /* ---------- Lifecycle ---------- */
  const sprintForm = (s) => {
    const last = q.db.sprints[q.db.sprints.length - 1], start = s?.start || (last && last.end >= D.today() ? D.add(last.end, 1) : D.today()), n = Math.max(0, ...q.db.sprints.map(x => +(x.name.match(/\d+/)?.[0] || 0))) + 1;
    const clash = (a, b) => q.db.sprints.find(x => x.id !== s?.id && a <= x.end && b >= x.start);
    NX.form({ title: s ? t`Edit ${s.name}` : t('Create sprint'), ok: s ? t('Save sprint') : t('Create sprint'), fields: [
      { id: 'name', label: t('Sprint name'), value: s?.name || `Sprint ${n}`, required: true, auto: true, validate: v => q.db.sprints.some(x => x.id !== s?.id && x.name === v) ? t('Another sprint already has this name') : '' },
      { id: 'goal', label: t('Sprint goal'), type: 'textarea', rows: 2, value: s?.goal, ph: t('The one outcome this sprint should deliver') },
      { id: 'start', label: t('Start date'), type: 'date', value: start, required: true, half: true }, { id: 'end', label: t('End date'), type: 'date', value: s?.end || D.add(start, q.db.settings.sprintDays - 1), required: true, half: true, validate: (v, a) => v <= a.start ? t('End date must be after the start date') : clash(a.start, v) ? t`Overlaps ${clash(a.start, v).name}` : '' }
    ], onSubmit: v => { NX.mutate(db => { if (s) Object.assign(s, v); else { const x = { id: NX.uid('s'), ...v, state: 'planned', carried: [], committed: 0, completed: 0, startedAt: null, completedAt: null }; db.sprints.push(x); db.sprints.sort((a, b) => a.start < b.start ? -1 : 1); NX.log(`created ${v.name}`); NX.setTab('sprint', x.id); } }); NX.toast(s ? t`${v.name} updated` : t`${v.name} created`); } });
  };
  on('sprint-new', () => sprintForm());
  on('sprint-edit', el => sprintForm(q.sprint(el.dataset.id)));
  on('sprint-menu', el => { const s = q.sprint(el.dataset.id), l = q.work().filter(i => i.sprint === s.id); NX.menu(el, { items: [
    { label: t('Edit sprint'), icon: 'pencil', run: () => sprintForm(s) }, { label: t('View on board'), icon: 'square-kanban', run: () => { NX.setFilter('board', { sprint: [s.id] }); NX.go('board'); } }, { label: t('Add issue'), icon: 'plus', run: () => NX.issueForm(null, { sprint: s.id, status: 'todo' }) },
    ...(s.state === 'planned' ? ['sep', { label: t('Delete sprint'), icon: 'trash-2', danger: true, run: () => NX.mutate(db => { l.forEach(i => NX.updateIssue(i.id, { sprint: null })); db.sprints = db.sprints.filter(x => x.id !== s.id); NX.log(`deleted ${s.name}`); }, { undo: t`${s.name} deleted, ${NX.plural(l.length, 'issue')} returned to the backlog` }) }] : [])] }); });
  on('sprint-start', el => {
    const s = q.sprint(el.dataset.id), a = q.active(), l = q.work().filter(i => i.sprint === s.id);
    if (a) return NX.toast(t`Complete ${a.name} before starting ${s.name}`, { kind: 'warn', action: t('Complete'), run: () => complete(a) });
    if (!l.length) return NX.toast(t('Add at least one issue before starting the sprint'), { kind: 'warn' });
    const len = D.diff(s.start, s.end), st = D.today();
    NX.form({ title: t`Start ${s.name}`, ok: t('Start sprint'), extra: html`<p class="muted">${NX.plural(l.length, 'issue')}, ${pts(l)} points. Average velocity is ${q.velocity()} points.</p>`, fields: [{ id: 'goal', label: t('Sprint goal'), type: 'textarea', rows: 2, value: s.goal, required: true, ph: t('The one outcome this sprint should deliver') }, { id: 'start', label: t('Start date'), type: 'date', value: st, required: true, half: true }, { id: 'end', label: t('End date'), type: 'date', value: D.add(st, len), required: true, half: true, validate: (v, x) => v <= x.start ? t('End date must be after the start date') : '' }],
      onSubmit: v => { NX.mutate(() => { Object.assign(s, v, { state: 'active', startedAt: Date.now(), committed: pts(l) });
        /* Later sprints slide so the calendar never overlaps */
        let end = v.end; q.planned().sort((a, b) => a.start < b.start ? -1 : 1).forEach(p => { if (p.start <= end) { const n = D.diff(p.start, p.end); p.start = D.add(end, 1); p.end = D.add(p.start, n); } end = p.end; });
        NX.log(`started ${s.name}`); }); NX.toast(t`${s.name} started`); } });
  });
  const complete = s => {
    const l = q.work().filter(i => i.sprint === s.id), rest = open(l), dn = l.filter(q.done), next = q.planned();
    NX.form({ title: t`Complete ${s.name}`, ok: t('Complete sprint'), extra: html`<div class="stats"><div class="stat"><small>Completed</small><b>${NX.plural(dn.length, 'issue')}</b><small>${pts(dn)} pts</small></div><div class="stat"><small>Unfinished</small><b>${NX.plural(rest.length, 'issue')}</b><small>${pts(rest)} pts</small></div></div>${rest.length > 0 && html`<div class="minis">${rest.slice(0, 5).map(NX.miniRow)}</div>${rest.length > 5 && html`<p class="muted">and ${rest.length - 5} more</p>`}`}`,
      fields: rest.length ? [{ id: 'to', label: t('Move unfinished issues to'), type: 'select', opts: [...next.map(n => ({ id: n.id, name: n.name })), { id: '', name: t('Backlog') }], value: next[0]?.id }] : [],
      onSubmit: v => { NX.mutate(() => {
        Object.assign(s, { state: 'done', completedAt: Date.now(), completed: pts(dn), committed: Math.max(s.committed, pts(l)), carried: rest.map(i => i.id), end: D.today() < s.end ? (D.today() > s.start ? D.today() : D.add(s.start, 1)) : s.end });
        /* Started work keeps its stage when it carries over; only the sprint changes */
        rest.forEach(i => NX.updateIssue(i.id, v.to ? { sprint: v.to } : { sprint: null, status: 'backlog' }));
        NX.log(`completed ${s.name}`);
      }, { undo: t`${s.name} completed with ${pts(dn)} points` }); NX.setTab('sprints', 'plan'); NX.setTab('sprint', q.planned()[0]?.id); NX.go('sprints'); } });
  };
  on('sprint-complete', el => complete(q.sprint(el.dataset.id)));
  on('sprint-fill', () => {
    const s = q.planned()[0], v = q.velocity(); if (!s) return NX.toast(t('Create a planned sprint first'), { kind: 'warn' });
    let room = v - pts(q.work().filter(i => i.sprint === s.id)); const pick = [];
    ordered(q.work().filter(i => !i.sprint && i.status !== 'done' && i.points)).forEach(i => { if (i.points <= room) { pick.push(i); room -= i.points; } });
    if (!pick.length) return NX.toast(t`${s.name} is already filled to velocity (${v} points)`);
    NX.mutate(() => pick.forEach(i => NX.updateIssue(i.id, { sprint: s.id })), { undo: t`${NX.plural(pick.length, 'issue')} added to ${s.name}, ${pts(pick)} points` });
  });
})();
