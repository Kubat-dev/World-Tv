/* NEXUS projects: portfolio list and the six-tab project workspace. */
(() => {
  const { t, html, icon, ui, on, q } = NX, D = NX.date;
  const team = p => html`<span class="stack-av">${p.team.slice(0, 5).map(u => ui.avatar(u, 's'))}${p.team.length > 5 && html`<span class="av av-s av-more">+${p.team.length - 5}</span>`}</span>`;
  NX.views.projects = {
    title: 'Projects',
    render: () => {
      const mode = NX.tab('pmode', 'cards'), hf = NX.tab('phealth', 'all'), k = NX.fold(NX.tab('pq', '')), all = q.db.projects.map(p => ({ p, h: q.health(p) })), sort = NX.tab('psort', 'end');
      const l = all.filter(x => (hf === 'all' || x.h.key === hf) && NX.fold(x.p.name + x.p.code + x.p.desc).includes(k)).sort((a, b) => sort === 'name' ? a.p.name.localeCompare(b.p.name, NX.locale()) : sort === 'progress' ? b.h.pct - a.h.pct : a.p.end < b.p.end ? -1 : 1);
      const card = ({ p, h }) => html`<article class="card pcard" data-act="go" data-to="project-${p.id}-overview" tabindex="0" aria-label="${p.name}" style="--c:${p.color}"><div class="pc-top"><span class="pcode">${p.code}</span>${ui.health(h.key)}<span class="grow"></span>${ui.iconBtn('ellipsis', 'project-menu', t`Actions for ${p.name}`, { id: p.id })}</div><h2>${p.name}</h2><p>${p.desc}</p>
        <div class="pc-prog"><b>${h.pct}%</b><div class="vs">${ui.bar(h.pct, p.color)}<i style="left:${h.time}%" title="${h.time}% of schedule used"></i></div></div>
        <dl class="facts"><div><dt>Issues</dt><dd>${h.total}</dd></div><div><dt>Completed</dt><dd>${h.done}</dd></div><div><dt>Overdue</dt><dd class="${h.late ? 'bad' : ''}">${h.late}</dd></div><div class="when"><dt>Dates</dt><dd>${D.range(p.start, p.end)}</dd></div></dl>
        <footer><span class="lead">${ui.avatar(p.lead, 's')}<span><small>Lead</small>${q.user(p.lead)?.name}</span></span>${team(p)}</footer></article>`;
      const row = ({ p, h }) => html`<tr data-act="go" data-to="project-${p.id}-overview" tabindex="0"><td>${ui.proj(p)}</td><td>${ui.health(h.key)}</td><td><div class="barcell">${ui.bar(h.pct, p.color)}<small>${h.pct}%</small></div></td><td class="num">${h.total}</td><td class="num">${h.done}</td><td class="num">${h.late}</td><td><span class="who">${ui.avatar(p.lead, 's')}${q.user(p.lead)?.name}</span></td><td class="nw">${D.range(p.start, p.end)}</td><td>${ui.iconBtn('ellipsis', 'project-menu', t`Actions for ${p.name}`, { id: p.id })}</td></tr>`;
      return html`${ui.head(t('Projects'), t`${NX.plural(all.length, 'project')}. ${all.filter(x => ['risk', 'off'].includes(x.h.key)).length} need attention.`, ui.btn(t('New project'), 'project-new', { icon: 'plus', kind: 'primary' }))}
        <div class="filters"><div class="fsearch">${icon('search')}<input id="pq" type="search" data-input="pq" value="${NX.tab('pq', '')}" placeholder="Search projects" aria-label="Search projects"></div>${ui.seg('phealth', hf, [['all', t('All')], ['good', t('On track')], ['risk', t('At risk')], ['off', t('Off track')]])}<div class="fextra"><select data-change="psort" aria-label="Sort projects">${[['end', t('Sort by end date')], ['name', t('Sort by name')], ['progress', t('Sort by progress')]].map(([v, n]) => html`<option value="${v}" ${v === sort && NX.raw('selected')}>${n}</option>`)}</select>${ui.seg('pmode', mode, [['cards', t('Cards'), 'layout-grid'], ['table', t('Table'), 'list']])}</div></div>
        ${!l.length ? ui.empty('folder-kanban', t('No projects match'), t('Try another search or health filter.')) : mode === 'cards' ? html`<div class="pgrid">${l.map(card)}<button type="button" class="pnew" data-act="project-new">${icon('plus')}<b>New project</b><span>Set a lead, a team and dates</span></button></div>` : html`<div class="card flush scroll"><table class="tbl"><thead><tr><th>Project</th><th>Health</th><th>Progress</th><th class="num">Issues</th><th class="num">Done</th><th class="num">Overdue</th><th>Lead</th><th>Dates</th><th></th></tr></thead><tbody>${l.map(row)}</tbody></table></div>`}`;
    }
  };
  on('pq', NX.debounce(el => { NX.setTab('pq', el.value); NX.render(); }, 140));
  for (const k of ['phealth', 'pmode']) on(k, el => { NX.setTab(k, el.dataset.v); NX.render(); });
  on('psort', el => { NX.setTab('psort', el.value); NX.render(); });

  const TABS = [['overview', 'Overview'], ['issues', 'Issues'], ['board', 'Board'], ['timeline', 'Timeline'], ['team', 'Team'], ['reports', 'Reports']];
  const TAB = {
    overview: p => {
      const h = q.health(p), w = q.work(p.id), ep = q.db.issues.filter(i => i.type === 'epic' && i.project === p.id), W = NX.weeks(8), cp = NX.criticalPath(p.id), last = cp.ids.length && q.issue(cp.ids[cp.ids.length - 1]), st = NX.list(NX.STATUS), risk = w.filter(i => q.late(i) || (i.status !== 'done' && q.blockers(i).length)).slice(0, 5);
      const verdict = h.key === 'done' ? t('All planned work is delivered.') : h.gap > 8 ? t`Delivery trails the schedule by ${h.gap} points: ${h.pct}% done with ${h.time}% of the time used.` : h.gap < -8 ? t`Delivery is ahead: ${h.pct}% done with ${h.time}% of the time used.` : t`Delivery matches the schedule: ${h.pct}% done with ${h.time}% of the time used.`;
      return html`<div class="grid">${ui.card(t('Status'), html`<div class="verdict">${NX.ring(h.pct, NX.HEALTH[h.key].color, 88)}<div>${ui.health(h.key)}<p>${verdict}</p><p class="muted">${last ? t`The longest dependent chain ends with ${last.key} on ${D.long(last.due)}.` + ' ' + (D.diff(last.due, p.end) >= 0 ? t`That leaves ${NX.plural(D.diff(last.due, p.end), 'day')} before the project end.` : t`That is ${NX.plural(-D.diff(last.due, p.end), 'day')} after the project end.`) : ''}</p></div></div><dl class="facts wide"><div><dt>Issues</dt><dd>${h.total}</dd></div><div><dt>Completed</dt><dd>${h.done}</dd></div><div><dt>Points</dt><dd>${h.donePts} / ${h.pts}</dd></div><div><dt>Overdue</dt><dd class="${h.late ? 'bad' : ''}">${h.late}</dd></div><div><dt>Days left</dt><dd>${Math.max(0, D.diff(D.today(), p.end))}</dd></div></dl>`, { cls: 's7' })}
        ${ui.card(t('Work by stage'), NX.chart({ type: 'donut', label: t('Issues by status'), unit: t('issues'), items: st.map(s => ({ label: s.name, color: s.color, value: w.filter(i => i.status === s.id).length })), onClick: k => { NX.setFilter('p-' + p.id, { status: [st[k].id] }); NX.go(`project-${p.id}-issues`); } }), { cls: 's5' })}
        ${ui.card(t('Epics'), html`<div class="epics">${ep.map(e => { const c = q.children(e.id), d = c.filter(q.done).length; return html`<button type="button" data-act="open-issue" data-id="${e.id}">${ui.type('epic')}<span class="main"><b>${e.title}</b><small>${d} of ${c.length} issues done, due ${D.fmt(e.due)}</small>${ui.bar(NX.pct(d, c.length), '#8B5CF6')}</span><em>${NX.pct(d, c.length)}%</em></button>`; })}${!ep.length && html`<p class="muted pad">No epics yet. Create an issue of type Epic to group work.</p>`}</div>`, { cls: 's4' })}
        ${ui.card(t('Milestones'), html`<ol class="miles">${[...p.milestones].sort((a, b) => a.date < b.date ? -1 : 1).map(m => html`<li class="${m.date < D.today() ? 'past' : ''}"><b>${m.name}</b><small>${D.long(m.date)}, ${D.rel(m.date)}</small></li>`)}${!p.milestones.length && html`<p class="muted">No milestones set.</p>`}</ol>`, { cls: 's4', tools: ui.btn(t('Add'), 'g-mile', { icon: 'plus', kind: 'sm ghost', data: { p: p.id } }) })}
        ${ui.card(t('Needs attention'), risk.length ? html`<div class="lines">${risk.map(i => NX.lineRow(i, q.late(i) ? ui.due(i) : html`<span class="flag">${icon('lock')}Blocked</span>`))}</div>` : ui.empty('circle-check', t('Nothing stuck'), t('No overdue or blocked issues.')), { cls: 's4' })}
        ${ui.card(t('Completed per week'), NX.chart({ type: 'bar', h: 220, label: t('Completed per week'), x: W.map(x => x.label), tips: W.map(x => D.range(x.a, x.b)), series: [{ name: t('Completed'), color: '#6366F1', values: W.map(x => NX.resolvedIn(x, w).length) }] }), { cls: 's7' })}
        ${ui.card(t('Recent activity'), html`<ol class="tl compact">${q.activity().filter(a => a.project === p.id).slice(0, 5).map(NX.activityRow)}</ol>`, { cls: 's5' })}</div>`;
    },
    issues: p => NX.issueTable('p-' + p.id, { project: p.id }),
    board: p => html`${NX.filterBar('pb-' + p.id, ['assignee', 'priority', 'label', 'sprint', 'type'], NX.boardTools('pb-' + p.id))}${NX.board({ scope: 'pb-' + p.id, project: p.id })}`,
    timeline: p => html`${NX.filterBar('pt-' + p.id, ['assignee', 'priority', 'type'])}${NX.gantt('pt-' + p.id, p.id)}`,
    team: p => { const o = p.team.map(q.user).filter(Boolean); return html`<div class="tgrid">${o.map(u => NX.memberCard(u, p))}<button type="button" class="pnew" data-act="project-edit" data-id="${p.id}">${icon('user-plus')}<b>Change team</b><span>Add or remove members</span></button></div>`; },
    reports: p => NX.reportCentre(p.id)
  };
  NX.views.project = {
    title: 'Project', nav: 'projects',
    render: ([id, tab = 'overview']) => {
      const p = q.project(id); if (!p) return ui.empty('folder-kanban', t('Project not found'), t('It may have been deleted.'), ui.btn(t('All projects'), 'go', { data: { to: 'projects' }, kind: 'primary' }));
      NX.route.title = p.name; if (!TAB[tab]) tab = 'overview';
      return html`<nav class="crumbs" aria-label="Breadcrumb"><button type="button" class="link" data-act="go" data-to="projects">Projects</button>${icon('chevron-right')}<span>${p.name}</span></nav>
        ${ui.head(html`<span class="pcode" style="--c:${p.color}">${p.code}</span>${p.name}`, p.desc, html`${team(p)}${ui.btn(t('Edit'), 'project-edit', { icon: 'pencil', data: { id: p.id } })}${ui.btn(t('Create issue'), 'create-issue', { icon: 'plus', kind: 'primary', data: { project: p.id } })}`)}
        <div class="tabs" role="tablist">${TABS.map(([k, l]) => html`<button type="button" role="tab" data-act="go" data-to="project-${p.id}-${k}" aria-selected="${String(k === tab)}">${t(l)}</button>`)}</div>${TAB[tab](p)}`;
    },
    after: () => NX.ganttCentre()
  };

  const form = p => {
    const day = D.today();
    NX.form({ title: p ? t`Edit ${p.name}` : t('New project'), size: 'lg', ok: p ? t('Save project') : t('Create project'), fields: [
      { id: 'name', label: t('Project name'), value: p?.name, required: true, auto: true, validate: v => v.length < 3 ? t('Use at least 3 characters') : q.db.projects.some(x => x.id !== p?.id && NX.fold(x.name) === NX.fold(v)) ? t('A project with this name exists') : '' },
      { id: 'code', label: t('Code'), value: p?.code, required: true, half: true, ph: t('e.g. LMD'), validate: v => !/^[A-Za-z]{2,5}$/.test(v) ? t('Use 2 to 5 letters') : q.db.projects.some(x => x.id !== p?.id && x.code === v.toUpperCase()) ? t('This code is taken') : '' },
      { id: 'lead', label: t('Project lead'), type: 'select', value: p?.lead || q.db.me, opts: q.db.users, half: true }, { id: 'desc', label: t('Description'), type: 'textarea', rows: 3, value: p?.desc, required: true, ph: t('What changes for the business when this is done?') },
      { id: 'start', label: t('Start date'), type: 'date', value: p?.start || day, required: true, half: true }, { id: 'end', label: t('End date'), type: 'date', value: p?.end || D.add(day, 90), required: true, half: true, validate: (v, a) => v <= a.start ? t('End date must be after the start date') : '' },
      { id: 'team', label: t('Team'), type: 'chips', value: p?.team || [q.db.me], opts: q.db.users, required: true },
      { id: 'components', label: t('Components'), value: (p?.components || []).join(', '), ph: t('Separate with commas'), hint: t('Parts of the project that issues can belong to') }
    ], onSubmit: v => {
      v.code = v.code.toUpperCase(); v.components = [...new Set(v.components.split(',').map(x => x.trim()).filter(Boolean))]; if (!v.team.includes(v.lead)) v.team.unshift(v.lead);
      if (p) { NX.mutate(() => { Object.assign(p, v); NX.log(`updated project ${v.name}`, p.id); }); return NX.toast(t`${v.name} updated`); }
      const id = NX.uid('p'); NX.mutate(db => { const used = db.projects.map(x => x.color); db.projects.push({ id, ...v, color: NX.CAT.find(c => !used.includes(c)) || '#64748B', created: Date.now(), milestones: [] }); NX.log(`created project ${v.name}`, id); }); NX.toast(t`${v.name} created`); NX.go(`project-${id}-overview`);
    } });
  };
  on('project-new', () => form());
  on('project-edit', el => form(q.project(el.dataset.id)));
  on('project-menu', el => { const p = q.project(el.dataset.id), n = q.db.issues.filter(i => i.project === p.id).length; NX.menu(el, { search: false, items: [...TABS.slice(1).map(([k, l]) => ({ label: t`Open ${NX.lower(t(l))}`, icon: { issues: 'list-checks', board: 'square-kanban', timeline: 'chart-gantt', team: 'users', reports: 'chart-column' }[k], run: () => NX.go(`project-${p.id}-${k}`) })), 'sep', { label: t('Edit project'), icon: 'pencil', run: () => form(p) }, { label: t('Delete project'), icon: 'trash-2', danger: true, run: () => q.db.projects.length === 1 ? NX.toast(t('Keep at least one project in the workspace'), { kind: 'warn' }) : NX.confirm({ title: t`Delete ${p.name}?`, text: t`The project and its ${NX.plural(n, 'issue')} will be removed.`, ok: t('Delete project'), danger: true, run: () => { NX.mutate(db => { const gone = db.issues.filter(i => i.project === p.id).map(i => i.id); db.issues = db.issues.filter(i => i.project !== p.id); db.issues.forEach(i => { i.links = i.links.filter(l => !gone.includes(l.to)); }); db.notifs = db.notifs.filter(x => !gone.includes(x.issue)); db.projects = db.projects.filter(x => x.id !== p.id); db.rules.forEach(r => { if (r.conditions.some(c => c.field === 'project' && c.value === p.id)) r.enabled = false; }); NX.log(`deleted project ${p.name}`); }, { undo: t`${p.name} deleted` }); NX.go('projects'); } }) }] }); });
})();
