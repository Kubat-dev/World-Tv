/* NEXUS overview: live KPIs, interactive charts and the signals that need a decision today. */
(() => {
  const { t, html, icon, ui, on, q } = NX, D = NX.date;
  const go = (scope, patch, to) => { NX.setFilter(scope, patch); NX.page = {}; NX.go(to); };
  NX.drill = (patch, to = 'issues') => go('issues', patch, to);

  /* Rule-based signals: each states a fact from the data and offers the next step */
  NX.signals = () => {
    const out = [], s = q.active(), w = q.work();
    if (s) {
      const b = q.burndown(s), left = D.diff(D.today(), s.end);
      if (b.behind > 2) out.push({ tone: 'warn', icon: 'trending-down', text: t`${s.name} is ${b.behind} points behind the ideal line with ${NX.plural(Math.max(0, left), 'day')} left.`, label: t('Open sprint'), to: 'sprints' });
      else if (b.total) out.push({ tone: 'good', icon: 'trending-up', text: b.behind < -2 ? t`${s.name} is ${-b.behind} points ahead of the ideal line.` : t`${s.name} is tracking close to the ideal line.`, label: t('Open sprint'), to: 'sprints' });
      const over = q.db.users.map(u => ({ u, l: q.load(u.id) })).filter(x => x.l.pct > 100).sort((a, b) => b.l.pct - a.l.pct);
      if (over.length) out.push({ tone: 'warn', icon: 'gauge', text: over.length > 1 ? t`${over[0].u.name} is at ${over[0].l.pct}% of capacity, and ${NX.plural(over.length - 1, t('other person'), 'others')} above 100%.` : t`${over[0].u.name} is at ${over[0].l.pct}% of capacity.`, label: t('Rebalance'), to: 'workload' });
    }
    const wip = q.db.settings.wip, f = s ? w.filter(i => i.sprint === s.id) : [];
    Object.entries(wip).forEach(([k, lim]) => { const n = f.filter(i => i.status === k).length; if (n > lim) out.push({ tone: 'warn', icon: 'layers', text: t`${NX.STATUS[k].name} holds ${n} issues against a limit of ${lim}.`, label: t('Open board'), to: 'board' }); });
    const bl = w.filter(i => i.sprint === s?.id && i.status !== 'done' && q.blockers(i).length);
    if (bl.length) out.push({ tone: 'warn', icon: 'lock', text: t`${NX.plural(bl.length, t('sprint issue'))} blocked: ${bl.slice(0, 3).map(b => b.key).join(', ')}.`, label: t('See timeline'), to: 'timeline' });
    return out.slice(0, 3);
  };
  const weeks = n => { const m = D.monday(D.today()); return Array.from({ length: n }, (_, k) => { const a = D.add(m, (k - n + 1) * 7); return { a, b: D.add(a, 6), label: D.fmt(a) }; }); };
  NX.weeks = weeks;
  const resolvedIn = (w, l) => l.filter(i => i.resolved && i.resolved >= D.parse(w.a).getTime() && i.resolved <= D.endOf(w.b));
  NX.resolvedIn = resolvedIn;

  const row = (i, right) => html`<button type="button" class="line" data-act="open-issue" data-id="${i.id}">${ui.type(i.type)}<span class="main"><b>${i.title}</b><small>${i.key}, ${q.project(i.project).name}</small></span>${right}</button>`;
  NX.lineRow = row;

  NX.views.overview = {
    title: 'Overview',
    render: () => {
      const db = q.db, me = q.me(), w = q.work(), open = w.filter(i => i.status !== 'done' && i.status !== 'backlog'), done = w.filter(q.done), late = w.filter(i => q.late(i)), s = q.active(), W = weeks(8), sig = NX.signals();
      const sw = s ? w.filter(i => i.sprint === s.id) : [], sp = NX.pct(NX.sum(sw.filter(q.done), i => i.points), NX.sum(sw, i => i.points)), vel = q.velocity(), fin = q.finished();
      const wk = W.map(x => resolvedIn(x, w).length), made = W.map(x => w.filter(i => i.created >= D.parse(x.a) && i.created <= D.endOf(x.b)).length), openAt = W.map(x => w.filter(i => { const st = q.statusAt(i, Math.min(Date.now(), D.endOf(x.b))); return st && st !== 'done' && st !== 'backlog'; }).length), lateAt = W.map(x => { const d = x.b < D.today() ? x.b : D.today(); return w.filter(i => i.due && i.due < d && i.created < D.endOf(d) && (!i.resolved || i.resolved > D.endOf(d))).length; });
      const hl = db.projects.map(p => ({ p, h: q.health(p) })), hc = NX.by(hl, x => x.h.key), last = fin[fin.length - 1];
      const delta = (a, b, goodUp) => { const d = a - b; return html`<small class="delta ${d === 0 ? '' : (d > 0) === goodUp ? 'up' : 'down'}">${d !== 0 && icon(d > 0 ? 'arrow-up' : 'arrow-down')}${d === 0 ? t('No change') : Math.abs(d)}<span> vs last week</span></small>`; };
      const kpi = (label, val, foot, spark, act, unit) => html`<button type="button" class="kpi" data-act="kpi" data-k="${act}"><span class="kl">${label}</span><span class="kv">${unit && NX.lang() === 'tr' && html`<em>${unit}</em>`}${val}${unit && NX.lang() !== 'tr' && html`<em>${unit}</em>`}</span><span class="kf">${foot}</span>${spark}</button>`;
      const crit = w.filter(i => i.priority === 'critical' && i.status !== 'done').sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1), mine = w.filter(i => i.assignee === me.id && i.status !== 'done' && i.sprint === s?.id).sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1);
      const soon = [...w.filter(i => i.status !== 'done' && i.due && i.due >= D.today()).map(i => ({ d: i.due, i })), ...db.projects.flatMap(p => p.milestones.filter(m => m.date >= D.today()).map(m => ({ d: m.date, m, p })))].sort((a, b) => a.d < b.d ? -1 : 1).slice(0, 6);
      const perf = db.users.map(u => { const d = done.filter(i => i.assignee === u.id && i.resolved > Date.now() - 30 * D.DAY); return { u, pts: NX.sum(d, i => i.points), n: d.length }; }).sort((a, b) => b.pts - a.pts).slice(0, 5);
      const b = s && q.burndown(s), hour = new Date().getHours(), first = me.name.split(' ')[0], day = D.fmt(D.today(), { weekday: 'long', day: 'numeric', month: 'long' }), pr = NX.list(NX.PRIORITY), stat = NX.list(NX.STATUS);
      return html`${ui.head(hour < 12 ? t`Good morning, ${first}` : hour < 18 ? t`Good afternoon, ${first}` : t`Good evening, ${first}`, late.length ? t`${day}. ${NX.plural(mine.length, t('sprint issue'))} on your list, ${late.length} overdue across the workspace.` : t`${day}. ${NX.plural(mine.length, t('sprint issue'))} on your list.`, html`${ui.btn(t('Export'), 'overview-export', { icon: 'download' })}${ui.btn(t('Create issue'), 'create-issue', { icon: 'plus', kind: 'primary' })}`)}
      ${sig.length > 0 && html`<div class="signals">${sig.map(x => html`<div class="signal ${x.tone}">${icon(x.icon)}<p>${x.text}</p><button type="button" class="link" data-act="go" data-to="${x.to}">${x.label}${icon('arrow-right')}</button></div>`)}</div>`}
      <div class="kpis">
        ${kpi(t('Total Projects'), db.projects.length, html`<small>${hc.good?.length || 0} on track, ${(hc.risk?.length || 0) + (hc.off?.length || 0)} need attention</small>`, null, 'projects')}
        ${kpi(t('Active Issues'), open.length, delta(openAt[7], openAt[6], false), NX.spark(openAt, '#6366F1'), 'active')}
        ${kpi(t('Completed Tasks'), done.length, delta(wk[7], wk[6], true), NX.spark(wk, '#10B981'), 'done')}
        ${kpi(t('Overdue Tasks'), late.length, delta(lateAt[7], lateAt[6], false), NX.spark(lateAt, '#EF4444'), 'late')}
        ${kpi(t('Sprint Progress'), sp, html`<small>${s ? t`${s.name}, ends ${D.fmt(s.end)}` : t('No active sprint')}</small>`, NX.ring(sp, '#6366F1', 46), 'sprint', '%')}
        ${kpi(t('Team Velocity'), vel, html`<small>points, average of last ${Math.min(3, fin.length)} sprints</small>`, NX.spark(fin.slice(-6).map(x => x.completed), '#8B5CF6'), 'velocity')}
      </div>
      <div class="grid">
        ${ui.card(t('Sprint burndown'), b ? NX.chart({ type: 'line', h: 250, label: t('Sprint burndown'), x: b.days.map(d => D.fmt(d)), tips: b.days.map(d => D.fmt(d, { weekday: 'short', day: 'numeric', month: 'short' })), series: [{ name: t('Remaining points'), color: '#6366F1', values: b.left, fill: true }, { name: t('Ideal'), color: '#94A3B8', values: b.ideal, dashed: true }], onClick: () => NX.go('sprints'), hint: t('Click to open the sprint') }) : ui.empty('target', t('No sprint is running'), t('Start a planned sprint to see its burndown.'), ui.btn(t('Plan a sprint'), 'go', { data: { to: 'sprints' }, kind: 'primary' })), { cls: 's7', sub: b ? t`${s.name}: ${b.now} of ${b.total} points remaining` : '' })}
        ${ui.card(t('Weekly completion'), NX.chart({ type: 'bar', h: 250, label: t('Issues completed per week'), x: W.map(x => x.label), tips: W.map(x => D.range(x.a, x.b)), series: [{ name: t('Created'), color: '#94A3B8', values: made }, { name: t('Completed'), color: '#6366F1', values: wk }], onClick: () => { NX.setTab('report', 'created'); NX.go('reports'); }, hint: t('Click for the full report') }), { cls: 's5', sub: t('Issues created and completed, last 8 weeks') })}
        ${ui.card(t('Project status'), NX.chart({ type: 'donut', label: t('Issues by status'), items: stat.map(x => ({ label: x.name, color: x.color, value: w.filter(i => i.status === x.id).length })), unit: t('issues'), onClick: k => NX.drill({ status: [stat[k].id] }) }), { cls: 's4', sub: t('All work by stage') })}
        ${ui.card(t('Priority distribution'), NX.chart({ type: 'hbar', h: 150, keys: [], items: pr.map(x => { const l = w.filter(i => i.priority === x.id && i.status !== 'done'); return { label: x.name, lead: ui.priority(x.id, false), parts: [{ name: t('Open issues'), color: x.color, value: l.length }] }; }), onClick: k => NX.drill({ priority: [pr[k].id], status: ['backlog', 'todo', 'progress', 'review', 'testing'] }) }), { cls: 's4', sub: t('Open issues only') })}
        ${ui.card(t('Team performance'), NX.chart({ type: 'hbar', h: 200, items: perf.map(x => ({ label: x.u.name, lead: ui.avatar(x.u, 's'), parts: [{ name: t`Points from ${NX.plural(x.n, 'issue')}`, color: '#6366F1', value: x.pts }] })), onClick: k => NX.memberPanel(perf[k].u.id) }), { cls: 's4', sub: t('Points completed in the last 30 days') })}
        ${ui.card(t('Project health'), html`<div class="scroll"><table class="tbl"><thead><tr><th>Project</th><th>Health</th><th>Progress vs schedule</th><th class="num">Overdue</th><th>Ends</th></tr></thead><tbody>${hl.map(({ p, h }) => html`<tr data-act="go" data-to="project-${p.id}-overview" tabindex="0"><td>${ui.proj(p)}</td><td>${ui.health(h.key)}</td><td><div class="vs" title="${h.pct}% delivered, ${h.time}% of schedule used">${ui.bar(h.pct, NX.HEALTH[h.key].color, t('Delivered'))}<i style="left:${h.time}%"></i></div><small>${h.pct}% done, ${h.time}% of time used</small></td><td class="num">${h.late}</td><td class="nw">${D.fmt(p.end)}</td></tr>`)}</tbody></table></div>`, { cls: 's8', sub: t('The marker shows how much of the schedule has passed'), tools: ui.btn(t('All projects'), 'go', { data: { to: 'projects' }, kind: 'sm ghost' }) })}
        ${ui.card(t('Critical issues'), crit.length ? html`<div class="lines">${crit.slice(0, 5).map(i => row(i, ui.due(i)))}</div>` : ui.empty('circle-check', t('Nothing critical'), t('No open issue has critical priority.')), { cls: 's4', tools: crit.length > 5 && html`<button type="button" class="btn sm ghost" data-act="kpi" data-k="critical"><span>All ${crit.length}</span></button>` })}
        ${ui.card(t('My tasks'), mine.length ? html`<div class="lines">${mine.slice(0, 5).map(i => html`<div class="line-w"><button type="button" class="tickb" data-act="complete" data-id="${i.id}" aria-label="Mark ${i.key} as done" title="Mark as done">${icon('check')}</button>${row(i, ui.due(i))}</div>`)}</div>` : ui.empty('circle-check', t('You are clear'), t('No open sprint issues are assigned to you.')), { cls: 's4', tools: ui.btn(t('My work'), 'go', { data: { to: 'my-work' }, kind: 'sm ghost' }) })}
        ${ui.card(t('Upcoming deadlines'), html`<div class="lines">${soon.map(x => x.i ? row(x.i, ui.due(x.i)) : html`<button type="button" class="line" data-act="go" data-to="project-${x.p.id}-timeline"><span class="type" style="--c:${x.p.color}">${icon('milestone')}</span><span class="main"><b>${x.m.name}</b><small>Milestone, ${x.p.name}</small></span><span class="due">${icon('calendar')}${D.due(x.d)}</span></button>`)}</div>`, { cls: 's4', tools: ui.btn(t('Calendar'), 'go', { data: { to: 'calendar' }, kind: 'sm ghost' }) })}
        ${ui.card(t('Recent activity'), html`<ol class="tl compact">${q.activity().slice(0, 6).map(NX.activityRow)}</ol>`, { cls: 's4', tools: ui.btn(t('Full log'), 'go', { data: { to: 'activity' }, kind: 'sm ghost' }) })}
      </div>`;
    }
  };
  on('kpi', el => {
    const open = ['todo', 'progress', 'review', 'testing'], k = el.dataset.k;
    if (k === 'projects') return NX.go('projects');
    if (k === 'sprint') return NX.go('sprints');
    if (k === 'velocity') { NX.setTab('report', 'velocity'); return NX.go('reports'); }
    NX.drill({ active: { status: open }, done: { status: ['done'] }, late: { due: ['overdue'] }, critical: { priority: ['critical'], status: ['backlog', ...open] } }[k]);
  });
  on('complete', el => { const i = q.issue(el.dataset.id); NX.updateIssue(i.id, { status: 'done' }, { undo: t`${i.key} marked as done` }); });
  on('overview-export', el => NX.exportMenu(el, 'nexus-project-health', [t('Project'), t('Lead'), t('Health'), t('Delivered %'), t('Schedule used %'), t('Issues'), t('Done'), t('Overdue'), t('Start'), t('End')], q.db.projects.map(p => { const h = q.health(p); return [p.name, q.user(p.lead).name, NX.HEALTH[h.key].name, h.pct, h.time, h.total, h.done, h.late, p.start, p.end]; })));
})();
