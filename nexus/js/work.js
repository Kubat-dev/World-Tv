/* NEXUS work views: My Work, Issues table, Calendar and Activity log. */
(() => {
  const { t, html, icon, ui, on, q, $ } = NX, D = NX.date;

  /* ---------- My Work ---------- */
  NX.views['my-work'] = {
    title: 'My Work',
    render: () => {
      const me = q.db.me, tab = NX.tab('mywork', 'assigned'), w = q.db.issues.filter(i => i.type !== 'epic'), T = D.today(), ld = q.load(me), s = q.active();
      const sets = { assigned: w.filter(i => i.assignee === me && i.status !== 'done'), reported: w.filter(i => i.reporter === me && i.status !== 'done'), watching: w.filter(i => i.watchers.includes(me) && i.assignee !== me && i.status !== 'done'), done: w.filter(i => i.assignee === me && i.status === 'done').sort((a, b) => b.resolved - a.resolved).slice(0, 25) };
      const l = sets[tab], g = [[t('Overdue'), i => q.late(i)], [t('Today'), i => i.due === T], [t('Next 7 days'), i => i.due > T && D.diff(T, i.due) <= 7], [t('Later'), i => i.due && D.diff(T, i.due) > 7], [t('No due date'), i => !i.due]];
      const row = i => html`<div class="wrow">${tab !== 'done' ? html`<button type="button" class="tickb" data-act="complete" data-id="${i.id}" aria-label="Mark ${i.key} as done" title="Mark as done">${icon('check')}</button>` : icon('circle-check', 'okc')}<button type="button" class="wmain" data-act="open-issue" data-id="${i.id}">${ui.type(i.type)}<span class="key">${i.key}</span><span class="t">${i.title}</span></button><span class="proj sm"><i style="background:${q.project(i.project).color}"></i>${q.project(i.project).code}</span><button type="button" class="avb" data-act="edit-field" data-field="priority" data-id="${i.id}" aria-label="Change priority">${ui.priority(i.priority, false)}</button><button type="button" class="avb st" data-act="edit-field" data-field="status" data-id="${i.id}">${ui.status(i.status)}</button><button type="button" class="avb wd" data-act="edit-field" data-field="due" data-id="${i.id}" aria-label="Change due date">${ui.due(i)}</button><span class="pts">${i.points || '–'}</span></div>`;
      const mine = sets.assigned, wk = sets.done.filter(i => i.resolved > Date.now() - 7 * D.DAY);
      const ment = q.db.notifs.filter(n => n.user === me).slice(0, 6);
      return html`${ui.head(t('My Work'), s ? t`${s.name} ends ${D.rel(s.end)}. You have ${ld.open} points open.` : t('No sprint is running.'), ui.btn(t('Create issue'), 'create-issue', { icon: 'plus', kind: 'primary', data: { assignee: me } }))}
        <div class="stats">${[[t('Open'), mine.length, ''], [t('Overdue'), mine.filter(i => q.late(i)).length, 'bad'], [t('Due this week'), mine.filter(i => i.due >= T && D.diff(T, i.due) <= 7).length, ''], [t('Done in 7 days'), wk.length, ''], [t('Sprint load'), NX.pc(ld.pct), ld.pct > 100 ? 'bad' : '']].map(([a, v, c]) => html`<div class="stat"><small>${a}</small><b class="${v ? c : ''}">${v}</b></div>`)}</div>
        <div class="split"><div>${ui.tabs('mywork', tab, [['assigned', t('Assigned'), mine.length], ['reported', t('Reported'), sets.reported.length], ['watching', t('Watching'), sets.watching.length], ['done', t('Recently done'), sets.done.length]])}
          ${!l.length ? ui.empty('circle-check', t('Nothing here'), t('Issues appear as soon as they involve you.')) : tab === 'done' ? html`<section class="card flush">${l.map(row)}</section>` : g.map(([n, f], k) => { const x = l.filter(f).sort((a, b) => NX.PRIORITY[a.priority].rank - NX.PRIORITY[b.priority].rank); return x.length > 0 && html`<h3 class="gh ${k === 0 ? 'bad' : ''}">${n}<small>${x.length}</small></h3><section class="card flush">${x.map(row)}</section>`; })}</div>
        <aside>${ui.card(t('Updates for you'), ment.length ? html`<ol class="tl compact">${ment.map(n => { const i = q.issue(n.issue); return i && html`<li>${NX.whoAv(n.by, 's')}<div><p><b>${NX.who(n.by)}</b> ${NX.say(n.text)} <button type="button" class="link" data-act="open-issue" data-id="${i.id}">${i.key}</button><time>${D.ago(n.at)}</time></p></div></li>`; })}</ol>` : html`<p class="muted">No updates yet.</p>`)}
          ${ui.card(t('My points, last 6 sprints'), NX.chart({ type: 'bar', h: 180, label: t('My completed points'), x: q.finished().slice(-6).map(x => x.name.replace('Sprint ', 'S')), series: [{ name: t('Completed points'), color: '#6366F1', values: q.finished().slice(-6).map(x => NX.sum(w.filter(i => i.assignee === me && i.sprint === x.id && i.status === 'done'), i => i.points)) }] }))}</aside></div>`;
    }
  };
  on('mywork', el => { NX.setTab('mywork', el.dataset.v); NX.render(); });

  /* ---------- Issue table: filter, sort, select, bulk edit, paginate, save views, export ---------- */
  const sel = new Set();
  const COLS = [
    ['key', 'Key', i => +i.key.slice(4)], ['title', 'Summary', i => NX.fold(i.title)], ['status', 'Status', i => Object.keys(NX.STATUS).indexOf(i.status)], ['priority', 'Priority', i => NX.PRIORITY[i.priority].rank], ['assignee', 'Assignee', i => q.user(i.assignee)?.name || '~'],
    ['project', 'Project', i => q.project(i.project).name], ['sprint', 'Sprint', i => q.sprint(i.sprint)?.start || '9'], ['points', 'Points', i => i.points], ['due', 'Due', i => i.due || '9'], ['updated', 'Updated', i => i.history.reduce((m, h) => Math.max(m, h.at), 0)]
  ];
  const SIZES = [12, 25, 50];
  NX.issueTable = (scope, { project } = {}) => {
    const f = NX.filter(scope), so = NX.tab('sort-' + scope, { k: 'updated', d: -1 }), size = NX.tab('psize', 12), ep = NX.tab('epics', false) || f.type.includes('epic'), hid = NX.tab('hidecols', ['updated']);
    const cols = COLS.filter(c => !hid.includes(c[0]) && !(project && c[0] === 'project')), get = COLS.find(c => c[0] === so.k)[2];
    const l = q.db.issues.filter(i => (!project || i.project === project) && (ep || i.type !== 'epic') && NX.match(i, f)).sort((a, b) => { const x = get(a), y = get(b); return (x < y ? -1 : x > y ? 1 : 0) * so.d; });
    const pages = Math.max(1, Math.ceil(l.length / size)), pg = Math.min(NX.page[scope] || 1, pages), v = l.slice((pg - 1) * size, pg * size);
    [...sel].forEach(id => q.issue(id) || sel.delete(id));
    const views = NX.tab('saved', []), cell = (i, c) => {
      const e = (fd, b) => html`<button type="button" class="avb" data-act="edit-field" data-field="${fd}" data-id="${i.id}">${b}</button>`;
      switch (c) {
        case 'key': return html`<span class="who">${ui.type(i.type)}<button type="button" class="link key" data-act="open-issue" data-id="${i.id}">${i.key}</button></span>`;
        case 'title': return html`<button type="button" class="ttl" data-act="open-issue" data-id="${i.id}">${i.title}</button>`;
        case 'status': return e('status', ui.status(i.status)); case 'priority': return e('priority', ui.priority(i.priority));
        case 'assignee': return e('assignee', html`<span class="who">${ui.avatar(i.assignee, 's')}${q.user(i.assignee)?.name || t('Unassigned')}</span>`);
        case 'project': return html`<span class="proj" title="${q.project(i.project).name}"><i style="background:${q.project(i.project).color}"></i>${q.project(i.project).code}</span>`; case 'sprint': return i.type === 'epic' ? '' : e('sprint', q.sprint(i.sprint)?.name || html`<span class="muted">Backlog</span>`);
        case 'points': return i.points || html`<span class="muted">–</span>`; case 'due': return e('due', ui.due(i)); case 'updated': return html`<span class="muted nw">${D.ago(get2(i))}</span>`;
      }
    };
    return html`${NX.filterBar(scope, [...(project ? [] : ['project']), 'status', 'assignee', 'priority', 'type', 'label', 'sprint', 'due'], html`<button type="button" class="btn sm" data-act="views-menu" data-scope="${scope}">${icon('star')}<span>Views${views.length > 0 && ` (${views.length})`}</span></button>${ui.iconBtn('settings', 'cols-menu', t('Choose columns'))}${ui.iconBtn('download', 'issues-export', t('Export these issues'), { scope, p: project })}`)}
      ${sel.size > 0 && html`<div class="bulk"><b>${sel.size} selected</b>${[['status', t('Status')], ['priority', t('Priority')], ['assignee', t('Assignee')], ['sprint', t('Sprint')]].map(([k, n]) => html`<button type="button" class="btn sm" data-act="bulk" data-k="${k}"><span>${n}</span>${icon('chevron-down')}</button>`)}<button type="button" class="btn sm" data-act="bulk-del">${icon('trash-2')}<span>Delete</span></button><span class="grow"></span><button type="button" class="link" data-act="sel-none">Clear selection</button></div>`}
      ${!l.length ? ui.empty('list-checks', t('No issues match'), t('Loosen a filter or create a new issue.'), NX.filtering(f) ? html`<button type="button" class="btn primary" data-act="filter-clear" data-scope="${scope}">Clear filters</button>` : ui.btn(t('Create issue'), 'create-issue', { icon: 'plus', kind: 'primary', data: { project } })) : html`<div class="card flush"><div class="scroll" data-scroll="tbl-${scope}"><table class="tbl issues"><thead><tr><th class="ck"><input type="checkbox" data-change="sel-page" data-ids="${v.map(i => i.id).join(' ')}" aria-label="Select all on this page" ${v.every(i => sel.has(i.id)) && NX.raw('checked')}></th>${cols.map(([k, n]) => html`<th class="${k === 'points' ? 'num' : ''}" aria-sort="${so.k === k ? (so.d > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-act="sort" data-scope="${scope}" data-k="${k}">${t(n)}${so.k === k && icon(so.d > 0 ? 'arrow-up' : 'arrow-down')}</button></th>`)}<th></th></tr></thead>
        <tbody>${v.map(i => html`<tr class="${sel.has(i.id) ? 'sel' : ''} ${NX.drawer.id === i.id ? 'cur' : ''}"><td class="ck"><input type="checkbox" data-change="sel" data-id="${i.id}" aria-label="Select ${i.key}" ${sel.has(i.id) && NX.raw('checked')}></td>${cols.map(([k]) => html`<td class="c-${k} ${k === 'points' ? 'num' : ''}">${cell(i, k)}</td>`)}<td>${ui.iconBtn('ellipsis', 'issue-menu', t`Actions for ${i.key}`, { id: i.id }, 'xs')}</td></tr>`)}</tbody></table></div>
        <div class="tfoot"><label class="check"><input type="checkbox" data-change="epics" ${NX.tab('epics', false) && NX.raw('checked')}><span>Show epics</span></label><label class="psize">Rows <select data-change="psize">${SIZES.map(s => html`<option ${s === size && NX.raw('selected')}>${s}</option>`)}</select></label>${ui.pager('page', pg, pages, l.length, size)}</div></div>`}`;
  };
  const get2 = i => i.history.reduce((m, h) => Math.max(m, h.at), 0);
  NX.views.issues = { title: 'Issues', render: () => html`${ui.head(t('Issues'), t`${NX.plural(q.work().length, 'issue')} across ${NX.plural(q.db.projects.length, 'project')}. Select rows to change several at once.`, ui.btn(t('Create issue'), 'create-issue', { icon: 'plus', kind: 'primary' }))}${NX.issueTable('issues')}` };
  on('sort', el => { const k = 'sort-' + el.dataset.scope, s = NX.tab(k, { k: 'updated', d: -1 }); NX.setTab(k, { k: el.dataset.k, d: s.k === el.dataset.k ? -s.d : 1 }); NX.render(); });
  on('page', el => { const r = NX.route; NX.page[r.name === 'project' ? 'p-' + r.args[0] : r.name] = +el.dataset.v; NX.render(); });
  on('psize', el => { NX.setTab('psize', +el.value); NX.page = {}; NX.render(); });
  on('epics', el => { NX.setTab('epics', el.checked); NX.render(); });
  on('sel', el => { el.checked ? sel.add(el.dataset.id) : sel.delete(el.dataset.id); NX.render(); });
  on('sel-page', el => { el.dataset.ids.split(' ').forEach(id => el.checked ? sel.add(id) : sel.delete(id)); NX.render(); });
  on('sel-none', () => { sel.clear(); NX.render(); });
  NX.clearSelection = () => sel.size > 0 && (sel.clear(), true);
  on('bulk', el => NX.pick(el, el.dataset.k, undefined, v => { const n = sel.size; NX.mutate(() => [...sel].forEach(id => { if (el.dataset.k !== 'sprint' || q.issue(id).type !== 'epic') NX.updateIssue(id, { [el.dataset.k]: v }); }), { undo: t`${NX.plural(n, 'issue')} updated: ${NX.lower(NX.fieldName(el.dataset.k))} set to ${v == null && el.dataset.k === 'sprint' ? t('Backlog') : NX.fieldValue(el.dataset.k, v)}` }); }));
  on('bulk-del', () => NX.confirm({ title: t`Delete ${NX.plural(sel.size, 'issue')}?`, text: t('Comments, files and links on these issues will be removed too.'), ok: t('Delete issues'), danger: true, run: () => { const ids = [...sel]; sel.clear(); NX.deleteIssues(ids); } }));
  on('cols-menu', el => { const h = NX.tab('hidecols', ['updated']); NX.menu(el, { multi: true, search: false, items: COLS.slice(2).map(([k, n]) => ({ value: k, label: t(n), checked: !h.includes(k) })), onPick: v => { NX.setTab('hidecols', COLS.slice(2).map(c => c[0]).filter(k => !v.includes(k))); NX.render(); } }); });
  on('views-menu', el => {
    const sc = el.dataset.scope, me = q.db.me, s = q.active()?.id, sv = NX.tab('saved', []), set = p => { NX.setFilter(sc, structuredClone(p)); NX.page = {}; NX.render(); }, op = ['todo', 'progress', 'review', 'testing'];
    NX.menu(el, { search: false, items: [{ head: t('Standard') }, { label: t('My open work'), icon: 'user-check', run: () => set({ assignee: [me], status: op }) }, { label: t('Overdue'), icon: 'clock', run: () => set({ due: ['overdue'] }) }, { label: t('Open bugs'), icon: 'bug', run: () => set({ type: ['bug'], status: ['backlog', ...op] }) }, ...(s ? [{ label: t('Active sprint'), icon: 'target', run: () => set({ sprint: [s] }) }] : []), { label: t('Unassigned'), icon: 'user-plus', run: () => set({ assignee: ['none'] }) },
      { head: t('Saved') }, ...sv.map(x => ({ label: x.name, icon: 'star', run: () => set(x.f) })), { label: t('Save current filters'), icon: 'plus', run: () => NX.form({ title: t('Save view'), size: 'sm', fields: [{ id: 'name', label: t('View name'), required: true, auto: true }], onSubmit: v => { NX.setTab('saved', [...sv.filter(x => x.name !== v.name), { name: v.name, f: structuredClone(NX.filter(sc)) }]); NX.render(); NX.toast(t`View “${v.name}” saved`); } }) },
      ...(sv.length ? [{ label: t('Delete saved views'), icon: 'trash-2', danger: true, run: () => { NX.setTab('saved', []); NX.render(); NX.toast(t('Saved views deleted')); } }] : [])] });
  });
  NX.issueRows = l => [[t('Key'), t('Summary'), t('Type'), t('Status'), t('Priority'), t('Assignee'), t('Reporter'), t('Project'), t('Sprint'), t('Story points'), t('Start'), t('Due'), t('Labels'), t('Components'), t('Parent'), t('Created'), t('Resolved')], l.map(i => [i.key, i.title, NX.TYPE[i.type].name, NX.STATUS[i.status].name, NX.PRIORITY[i.priority].name, q.user(i.assignee)?.name, q.user(i.reporter)?.name, q.project(i.project).name, q.sprint(i.sprint)?.name, i.points, i.start, i.due, i.labels.join(', '), i.components.join(', '), q.issue(i.parent)?.key, D.iso(i.created), i.resolved && D.iso(i.resolved)])];
  on('issues-export', el => { const f = NX.filter(el.dataset.scope), l = q.db.issues.filter(i => (!el.dataset.p || i.project === el.dataset.p) && (NX.tab('epics', false) || i.type !== 'epic' || f.type.includes('epic')) && NX.match(i, f)); NX.exportMenu(el, 'nexus-issues', ...NX.issueRows(l)); });

  /* ---------- Calendar ---------- */
  let cur = null;
  NX.views.calendar = {
    title: 'Calendar', wide: true,
    render: () => {
      const mode = NX.tab('cal', 'month'), T = D.today(); cur = cur || T;
      const c = D.parse(cur), first = mode === 'month' ? D.iso(new Date(c.getFullYear(), c.getMonth(), 1)) : D.monday(cur), from = D.monday(first), end = mode === 'month' ? D.iso(new Date(c.getFullYear(), c.getMonth() + 1, 0)) : D.add(from, 6), days = D.days(from, D.add(D.monday(end), 6)), f = NX.filter('calendar');
      const by = NX.by(q.work().filter(i => i.due && NX.match(i, f)), i => i.due), ms = NX.by(q.db.projects.filter(p => !f.project.length || f.project.includes(p.id)).flatMap(p => p.milestones.map(m => ({ ...m, p }))), m => m.date), cap = mode === 'month' ? 3 : 30;
      const chip = i => html`<button type="button" data-grip class="cev ${i.status === 'done' ? 'done' : ''} ${q.late(i) ? 'late' : ''}" style="--c:${q.project(i.project).color}" data-act="open-issue" data-id="${i.id}" title="${i.key} ${i.title}"><b>${i.key}</b> ${i.title}</button>`;
      return html`${ui.head(t('Calendar'), t('Due dates, milestones and sprints. Drag an issue to another day to change its due date.'), ui.btn(t('Create issue'), 'create-issue', { icon: 'plus', kind: 'primary' }))}
        ${NX.filterBar('calendar', ['project', 'assignee', 'priority', 'status', 'type'])}
        <div class="card flush cal"><header><div class="calnav">${ui.iconBtn('chevron-left', 'cal-go', t('Previous'), { v: -1 })}${ui.iconBtn('chevron-right', 'cal-go', t('Next'), { v: 1 })}${ui.btn(t('Today'), 'cal-go', { kind: 'sm', data: { v: 0 } })}</div><h2>${mode === 'month' ? c.toLocaleDateString(NX.locale(), { month: 'long', year: 'numeric' }) : D.range(from, end)}</h2>${ui.seg('cal-mode', mode, [['month', t('Month')], ['week', t('Week')]])}</header>
        <div class="calscroll" data-scroll="cal"><div class="cgrid ${mode}"><div class="cdow">${[t('Mon'), t('Tue'), t('Wed'), t('Thu'), t('Fri'), t('Sat'), t('Sun')].map(d => html`<span>${d}</span>`)}</div>
        ${days.map(d => { const l = (by[d] || []).sort((a, b) => NX.PRIORITY[a.priority].rank - NX.PRIORITY[b.priority].rank), m = ms[d] || [], s = q.db.sprints.find(x => x.start === d || x.end === d), n = Math.max(0, cap - m.length), more = l.length > n ? l.length - Math.max(0, n - 1) : 0; return html`<div class="cday ${mode === 'month' && d.slice(0, 7) !== first.slice(0, 7) ? 'out' : ''} ${d === T ? 'today' : ''}" data-zone="cal" data-day="${d}"><div class="cd-h"><span>${D.parse(d).getDate()}</span>${s && html`<small title="${s.goal}">${s.start === d ? t`${s.name} starts` : t`${s.name} ends`}</small>`}<button type="button" class="ib xs" data-act="create-issue" data-due="${d}" aria-label="Create issue due ${D.fmt(d)}">${icon('plus')}</button></div>
          ${m.map(x => html`<button type="button" class="cev mile" style="--c:${x.p.color}" data-act="go" data-to="project-${x.p.id}-timeline" title="Milestone: ${x.name}">${icon('milestone')}${x.name}</button>`)}${(more ? l.slice(0, Math.max(0, n - 1)) : l).map(i => html`<div data-drag="cal" data-id="${i.id}">${chip(i)}</div>`)}${more > 0 && html`<button type="button" class="cmore" data-act="cal-more" data-d="${d}">${more} more</button>`}</div>`; })}</div></div></div>`;
    }
  };
  on('cal-go', el => { const v = +el.dataset.v, c = D.parse(cur); cur = !v ? D.today() : NX.tab('cal', 'month') === 'month' ? D.iso(new Date(c.getFullYear(), c.getMonth() + v, 1)) : D.add(cur, 7 * v); NX.render(); });
  on('cal-mode', el => { NX.setTab('cal', el.dataset.v); NX.render(); });
  on('cal-more', el => { const f = NX.filter('calendar'); NX.menu(el, { search: false, items: [{ head: D.long(el.dataset.d) }, ...q.work().filter(i => i.due === el.dataset.d && NX.match(i, f)).map(i => ({ label: `${i.key} ${i.title}`, lead: ui.type(i.type), run: () => NX.openIssue(i.id) }))] }); });
  NX.drops.cal = (id, z) => { const i = q.issue(id), d = z.day; if (i.due === d) return; NX.updateIssue(id, { due: d, ...(i.start && i.start > d ? { start: d } : {}) }, { undo: t`${i.key} is now due ${D.long(d)}` }); };

  /* ---------- Activity log ---------- */
  const KIND = { created: ['plus', 'Created'], status: ['refresh-cw', 'Status'], comment: ['message-square', 'Comments'], assignee: ['user-check', 'Assignment'], sprint: ['target', 'Sprint'], system: ['settings', 'Workspace'], other: ['pencil', 'Edits'] };
  const kindOf = a => KIND[a.kind] ? a.kind : 'other';
  NX.activityRow = a => { const i = a.issue && q.issue(a.issue); return html`<li>${NX.whoAv(a.by, 's')}<div><p><b>${NX.who(a.by)}</b> ${a.kind === 'comment' ? t('commented on') : a.kind === 'created' ? t('created') : a.kind === 'system' ? NX.say(a.text) : NX.describe(a.h)}${i && html` ${!['comment', 'created'].includes(a.kind) && t('on')} <button type="button" class="link" data-act="open-issue" data-id="${i.id}" title="${i.title}">${i.key}</button>`}<time title="${D.stamp(a.at)}">${D.ago(a.at)}</time></p>${a.kind === 'comment' && html`<div class="quote">${a.text}</div>`}</div></li>`; };
  NX.views.activity = {
    title: 'Activity Log',
    render: () => {
      const k = NX.tab('ak', 'all'), u = NX.tab('au', ''), p = NX.tab('ap', ''), from = NX.tab('afrom', ''), all = q.activity().filter(a => (!u || a.by === u) && (!p || a.project === p) && (!from || a.at >= D.parse(from).getTime())), l = all.filter(a => k === 'all' || kindOf(a) === k), size = 30, pages = Math.max(1, Math.ceil(l.length / size)), pg = Math.min(NX.page.activity || 1, pages), v = l.slice((pg - 1) * size, pg * size), g = NX.by(v, a => D.iso(a.at));
      const so = (id, val, none, o) => html`<select data-change="aset" data-k="${id}" aria-label="${none}"><option value="">${none}</option>${o.map(x => html`<option value="${x.id}" ${x.id === val && NX.raw('selected')}>${x.name}</option>`)}</select>`;
      return html`${ui.head(t('Activity Log'), t`${l.length.toLocaleString(NX.locale())} recorded changes. Every edit, move and comment is kept here.`, ui.btn(t('Export'), 'activity-export', { icon: 'download' }))}
        <div class="filters"><div class="fchips">${[['all', ['activity', t('All')]], ...Object.entries(KIND).map(([id, [ic, n]]) => [id, [ic, t(n)]])].map(([id, [ic, n]]) => html`<button type="button" class="chip ${k === id ? 'on' : ''}" data-act="ak" data-v="${id}" aria-pressed="${String(k === id)}">${icon(ic)}${n}</button>`)}</div><div class="fextra">${so('au', u, t('Everyone'), [...q.db.users, { id: 'automation', name: t('Automation') }])}${so('ap', p, t('All projects'), q.db.projects)}<input type="date" data-change="aset" data-k="afrom" value="${from}" aria-label="From date" title="Show activity from this date"></div></div>
        ${v.length ? html`${Object.entries(g).map(([d, a]) => html`<h3 class="gh">${d === D.today() ? t('Today') : d === D.add(D.today(), -1) ? t('Yesterday') : D.fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}</h3><section class="card"><ol class="tl">${a.map(NX.activityRow)}</ol></section>`)}<div class="card flush tfoot">${ui.pager('page', pg, pages, l.length, size)}</div>` : ui.empty('history', t('No activity matches'), t('Widen the filters to see more.'))}`;
    }
  };
  on('ak', el => { NX.setTab('ak', el.dataset.v); NX.page = {}; NX.render(); });
  on('aset', el => { NX.setTab(el.dataset.k, el.value); NX.page = {}; NX.render(); });
  on('activity-export', el => { const s = v => String(v).replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); NX.exportMenu(el, 'nexus-activity', [t('Time'), t('Person'), t('Issue'), t('Event')], q.activity().map(a => [new Date(a.at).toISOString(), NX.who(a.by), q.issue(a.issue)?.key, a.kind === 'comment' ? t`commented: ${a.text}` : a.kind === 'system' ? NX.say(a.text) : s(NX.describe(a.h))])); });
})();
