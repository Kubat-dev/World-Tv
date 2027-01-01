/* NEXUS board: six-stage Kanban with swimlanes, WIP limits, filters and inline creation. */
(() => {
  const { t, html, icon, ui, on, q, $ } = NX;
  const COLS = Object.keys(NX.STATUS);
  let adding = null;

  const card = i => {
    const sd = i.subtasks.filter(s => s.done).length, p = q.project(i.project), blocked = i.status !== 'done' && q.blockers(i).length > 0;
    return html`<article class="kcard" data-drag="card" data-id="${i.id}" data-act="open-issue" tabindex="0" aria-label="${i.key} ${i.title}">
      <div class="kc-top"><i class="dot" style="background:${p.color}" title="${p.name}"></i><span class="key">${i.key}</span>${blocked && html`<span class="flag" title="Blocked by another issue">${icon('lock')}Blocked</span>`}<span class="grow"></span><button type="button" class="ib xs" data-act="issue-menu" data-id="${i.id}" aria-label="Actions for ${i.key}" title="Actions">${icon('ellipsis')}</button></div>
      <h3>${i.title}</h3>
      ${i.labels.length > 0 && html`<div class="tags">${i.labels.map(ui.tag)}</div>`}
      ${(i.subtasks.length > 0 || i.comments.length > 0 || i.files.length > 0) && html`<div class="kc-sub">${i.subtasks.length > 0 && html`${ui.bar(NX.pct(sd, i.subtasks.length), '#10B981', t('Subtasks'))}<span title="${sd} of ${i.subtasks.length} subtasks done">${sd}/${i.subtasks.length}</span>`}${i.comments.length > 0 && html`<span class="ct" title="Comments">${icon('message-square')}${i.comments.length}</span>`}${i.files.length > 0 && html`<span class="ct" title="Attachments">${icon('paperclip')}${i.files.length}</span>`}</div>`}
      <footer>${ui.type(i.type)}<button type="button" class="ib xs" data-act="edit-field" data-field="priority" data-id="${i.id}" title="Priority: ${NX.PRIORITY[i.priority].name}" aria-label="Change priority">${ui.priority(i.priority, false)}</button>${ui.due(i)}<span class="grow"></span>${i.points > 0 && html`<span class="pts" title="Story points">${i.points}</span>`}<button type="button" class="avb" data-act="edit-field" data-field="assignee" data-id="${i.id}" aria-label="Change assignee">${ui.avatar(i.assignee, 's')}</button></footer></article>`;
  };
  const LANES = {
    none: { name: 'No swimlanes', get: () => 'all', head: () => null, patch: () => ({}) },
    assignee: { name: 'Assignee', get: i => i.assignee || '', head: k => html`${ui.avatar(k || null, 's')}${k ? q.user(k).name : t('Unassigned')}`, patch: k => ({ assignee: k || null }) },
    project: { name: 'Project', get: i => i.project, head: k => ui.proj(q.project(k)), patch: () => ({}) },
    priority: { name: 'Priority', get: i => i.priority, head: k => ui.priority(k), patch: k => ({ priority: k }), order: k => NX.PRIORITY[k].rank }
  };

  NX.local(LANES);
  NX.board = ({ scope, project, sprint }) => {
    const f = NX.filter(scope), act = q.active();
    let list = q.work(project).filter(i => NX.match(i, f));
    /* With no sprint chosen the board shows the running sprint plus everything not yet scheduled */
    if (sprint) list = list.filter(i => i.sprint === sprint); else if (!f.sprint.length) list = list.filter(i => !i.sprint || i.sprint === act?.id);
    list.sort((a, b) => a.order - b.order);
    const laneBy = NX.tab('lane-' + scope, 'none'), L = LANES[laneBy], groups = NX.by(list, L.get), keys = Object.keys(groups).sort((a, b) => L.order ? L.order(a) - L.order(b) : 0), by = NX.by(list, i => i.status), wip = q.db.settings.wip;
    const shown = f.status.length ? COLS.filter(c => f.status.includes(c)) : COLS;
    const col = (c, items, lane, first) => html`<section class="kcol" data-zone="card" data-sort data-status="${c}" data-lane="${lane}" data-scope="${scope}" aria-label="${NX.STATUS[c].name}"><div class="klist" data-list ${laneBy === 'none' && html`data-scroll="col-${c}"`}>${items.map(card)}
      <div data-tail>${first && (adding?.c === c && adding.scope === scope ? html`<form class="kadd" data-submit="quick-add" data-c="${c}" data-scope="${scope}" data-project="${project}" data-sprint="${sprint}"><textarea id="qa" rows="2" placeholder="What needs to be done?" aria-label="New issue summary"></textarea><div class="row"><button class="btn sm primary" type="submit">Add</button><button type="button" class="btn sm ghost" data-act="quick-cancel">Cancel</button></div></form>` : html`<button type="button" class="kplus" data-act="quick-open" data-c="${c}" data-scope="${scope}">${icon('plus')}Add issue</button>`)}</div></div></section>`;
    const head = html`<div class="kheads">${shown.map(c => { const n = by[c]?.length || 0, lim = wip[c], over = lim && n > lim; return html`<div class="khead ${over ? 'over' : ''}"><i class="dot" style="background:${NX.STATUS[c].color}"></i><b>${NX.STATUS[c].name}</b><span class="n">${lim ? `${n} / ${lim}` : n}</span>${over && html`<span class="flag" title="More work in this stage than the limit of ${lim}">${icon('triangle-alert')}Over limit</span>`}<span class="grow"></span><small title="Story points">${NX.sum(by[c] || [], i => i.points)} pts</small></div>`; })}</div>`;
    return html`<div class="kboard ${laneBy === 'none' ? 'flat' : 'lanes'}" data-scroll="board-${scope}" style="--cols:${shown.length}">${head}${laneBy === 'none' ? html`<div class="krow">${shown.map(c => col(c, by[c] || [], 'all', true))}</div>`
      : keys.length ? keys.map((k, n) => { const s = NX.by(groups[k], i => i.status), id = `${scope}-${laneBy}-${k}`, shut = NX.prefs.collapsed[id]; return html`<div class="klane"><button type="button" class="klane-h" data-act="collapse" data-k="${id}" aria-expanded="${String(!shut)}">${icon(shut ? 'chevron-right' : 'chevron-down')}${L.head(k)}<small>${NX.plural(groups[k].length, 'issue')}, ${NX.sum(groups[k], i => i.points)} pts</small></button>${!shut && html`<div class="krow">${shown.map(c => col(c, s[c] || [], k, n === keys.length - 1))}</div>`}</div>`; }) : ui.empty('square-kanban', t('No issues match'), t('Change or clear the filters to see work here.'))}</div>`;
  };
  NX.boardTools = scope => html`<button type="button" class="btn" data-act="lane-menu" data-scope="${scope}">${icon('layers')}<span>${NX.tab('lane-' + scope, 'none') === 'none' ? t('Swimlanes') : t`Lanes: ${LANES[NX.tab('lane-' + scope)].name}`}</span>${icon('chevron-down')}</button>`;
  on('lane-menu', el => NX.menu(el, { items: Object.entries(LANES).map(([value, l]) => ({ value, label: l.name, checked: value === NX.tab('lane-' + el.dataset.scope, 'none') })), onPick: v => { NX.setTab('lane-' + el.dataset.scope, v); NX.render(); } }));
  on('collapse', el => { const c = NX.prefs.collapsed, k = el.dataset.k; c[k] = !c[k]; NX.savePrefs(); NX.render(); });

  NX.views.board = {
    title: 'Kanban Board', wide: true,
    render: () => {
      const s = q.active(), f = NX.filter('board'), team = q.db.users.filter(u => q.work().some(i => i.assignee === u.id && i.sprint === s?.id));
      const b = s && q.burndown(s);
      return html`${ui.head(t('Kanban Board'), s ? t`${s.name}, day ${NX.date.diff(s.start, NX.date.today()) + 1} of ${NX.date.diff(s.start, s.end) + 1}. ${b.now} of ${b.total} points left.` : t('No sprint is running. Showing unscheduled work.'), html`${NX.boardTools('board')}${(!NX.remote || NX.remote.admin) && ui.btn(t('WIP limits'), 'wip-edit', { icon: 'gauge' })}${ui.btn(t('Create issue'), 'create-issue', { icon: 'plus', kind: 'primary' })}`)}
        ${NX.filterBar('board', ['assignee', 'priority', 'status', 'label', 'sprint', 'due', 'project', 'type'], html`<div class="stack-av pickable">${team.map(u => html`<button type="button" data-act="filter-toggle" data-scope="board" data-k="assignee" data-v="${u.id}" aria-pressed="${String(f.assignee.includes(u.id))}" aria-label="Show work of ${u.name}">${ui.avatar(u, 'm')}</button>`)}</div>`)}
        ${NX.board({ scope: 'board' })}`;
    }
  };

  NX.drops.card = (id, z, before, ids) => {
    const i = q.issue(id), patch = { ...(z.lane !== 'all' ? LANES[NX.tab('lane-' + z.scope, 'none')].patch(z.lane) : {}) };
    if (i.status !== z.status) patch.status = z.status;
    const moved = Object.keys(patch).some(k => patch[k] !== i[k]), lim = q.db.settings.wip[z.status], n = ids.length - (ids.includes(id) ? 1 : 0) + 1, bl = z.status === 'done' ? q.blockers(i) : [];
    NX.mutate(() => { NX.reorder(id, before, ids); NX.updateIssue(id, patch); }, moved ? { undo: patch.status ? t`${i.key} moved to ${NX.STATUS[z.status].name}` : t`${i.key} updated` } : {});
    if (patch.status && lim && n > lim) NX.toast(t`${NX.STATUS[z.status].name} is over its limit of ${lim}`, { kind: 'warn' });
    if (patch.status && bl.length) NX.toast(t`${i.key} is done but still blocked by ${bl.map(b => b.key).join(', ')}`, { kind: 'warn' });
  };
  on('quick-open', el => { adding = { c: el.dataset.c, scope: el.dataset.scope }; NX.render(); $('#qa')?.focus(); });
  on('quick-cancel', () => { adding = null; NX.render(); });
  on('quick-add', el => {
    const box = $('textarea', el), v = box.value.trim(); if (v.length < 3) { box.focus(); return NX.toast(t('Use at least 3 characters for the summary'), { kind: 'warn' }); }
    const f = NX.filter(el.dataset.scope); box.value = '';
    const i = NX.createIssue({ title: v, status: el.dataset.c, project: el.dataset.project || (f.project.length === 1 ? f.project[0] : q.db.projects[0].id), assignee: f.assignee.length === 1 && f.assignee[0] !== 'none' ? f.assignee[0] : null, sprint: el.dataset.c === 'backlog' ? null : el.dataset.sprint || null });
    NX.toast(t`${i.key} created in ${q.project(i.project).name}`, { action: t('Open|verb'), run: () => NX.openIssue(i.id) }); $('#qa')?.focus();
  });
  document.addEventListener('keydown', e => { if (e.target.id === 'qa') { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.target.form.requestSubmit(); } if (e.key === 'Escape') { e.stopPropagation(); adding = null; NX.render(); } } });
  on('wip-edit', () => {
    const w = q.db.settings.wip;
    NX.form({ title: t('Work in progress limits'), size: 'sm', fields: ['todo', 'progress', 'review', 'testing'].map(s => ({ id: s, label: NX.STATUS[s].name, type: 'number', value: w[s] || 0, min: 0, max: 99, half: true })), extra: html`<p class="muted">A column is flagged when it holds more issues than its limit. Use 0 for no limit.</p>`, ok: t('Save limits'), onSubmit: v => NX.mutate(db => { db.settings.wip = Object.fromEntries(Object.entries(v).filter(([, n]) => n > 0)); }) });
  });
})();
