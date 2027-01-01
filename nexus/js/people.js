/* NEXUS people: team directory, member profile and workload balancing. */
(() => {
  const { t, html, icon, ui, on, q, $, $$ } = NX, D = NX.date;
  const stat = (id, pid) => {
    const w = q.work(pid).filter(i => i.assignee === id), d = w.filter(q.done), due = d.filter(i => i.due), ot = due.filter(i => D.iso(i.resolved) <= i.due).length;
    return { active: w.filter(i => !['done', 'backlog'].includes(i.status)).length, done: d.length, late: w.filter(i => q.late(i)).length, onTime: NX.pct(ot, due.length), pts: NX.sum(d, i => i.points), cycle: d.length ? NX.sum(d, cycle) / d.length : 0, load: q.load(id) };
  };
  /* Days from first "In Progress" to resolution */
  const cycle = i => { const s = i.history.find(h => h.field === 'status' && h.to === 'progress'); return Math.max(0.1, (i.resolved - (s ? s.at : i.created)) / D.DAY); };
  NX.memberStat = stat; NX.cycle = cycle;
  const loadColor = p => p > 100 ? '#EF4444' : p > 85 ? '#F59E0B' : '#10B981';
  const loadWord = p => p > 100 ? t('Over capacity') : p > 85 ? t('Nearly full') : p > 40 ? t('Balanced') : t('Available');

  NX.memberCard = (u, p) => { const s = stat(u.id, p?.id); return html`<article class="card mcard" data-act="member" data-id="${u.id}" tabindex="0" aria-label="${u.name}"><div class="mc-top">${ui.avatar(u, 'l')}<div><h2>${u.name}</h2><p>${t(u.role)}${p?.lead === u.id && html` <span class="tag">Lead</span>`}</p><small>${t(u.dept)}</small></div></div>
    <dl class="facts"><div><dt>Active</dt><dd>${s.active}</dd></div><div><dt>${t('Done|count')}</dt><dd>${s.done}</dd></div><div><dt>Overdue</dt><dd class="${s.late ? 'bad' : ''}">${s.late}</dd></div><div><dt>On time</dt><dd>${s.onTime}%</dd></div></dl>
    <div class="mload"><div><span>${loadWord(s.load.pct)}</span><b>${s.load.pct}%</b></div>${ui.bar(s.load.pct, loadColor(s.load.pct), t('Workload'))}<small>${s.load.pts} of ${u.capacity} points this sprint</small></div></article>`; };

  NX.views.team = {
    title: 'Team Management',
    render: () => {
      const dep = NX.tab('dept', ''), k = NX.fold(NX.tab('tq', '')), mode = NX.tab('tmode', 'cards'), ds = [...new Set(q.db.users.map(u => u.dept))].sort(), l = q.db.users.filter(u => (!dep || u.dept === dep) && NX.fold(u.name + u.role + u.dept + t(u.role) + t(u.dept)).includes(k)), all = q.db.users.map(u => stat(u.id));
      return html`${ui.head(t('Team Management'), t`${NX.plural(q.db.users.length, 'person', 'people')} in ${NX.plural(ds.length, 'department')}.`, html`${ui.btn(t('Workload'), 'go', { icon: 'gauge', data: { to: 'workload' } })}${admin() && ui.btn(t('Add member'), 'member-new', { icon: 'user-plus', kind: 'primary' })}`)}
        <div class="stats">${[[t('Average load'), NX.pc(Math.round(NX.sum(all, s => s.load.pct) / all.length))], [t('Over capacity'), all.filter(s => s.load.pct > 100).length], [t('Delivered on time'), NX.pc(Math.round(NX.sum(all.filter(s => s.done), s => s.onTime) / (all.filter(s => s.done).length || 1)))], [t('Overdue work'), NX.sum(all, s => s.late)]].map(([a, v]) => html`<div class="stat"><small>${a}</small><b>${v}</b></div>`)}</div>
        <div class="filters"><div class="fsearch">${icon('search')}<input id="tq" type="search" data-input="tq" value="${NX.tab('tq', '')}" placeholder="Search people" aria-label="Search people"></div><div class="fchips">${['', ...ds].map(d => html`<button type="button" class="chip ${d === dep ? 'on' : ''}" data-act="dept" data-v="${d}" aria-pressed="${String(d === dep)}">${d ? t(d) : t('All departments')}</button>`)}</div><div class="fextra">${ui.seg('tmode', mode, [['cards', t('Cards'), 'layout-grid'], ['table', t('Table'), 'list']])}</div></div>
        ${!l.length ? ui.empty('users', t('Nobody matches'), t('Try another name or department.')) : mode === 'cards' ? html`<div class="tgrid">${l.map(u => NX.memberCard(u))}</div>` : html`<div class="card flush scroll"><table class="tbl"><thead><tr><th>Name</th><th>Role</th><th>Department</th><th class="num">Active</th><th class="num">Done</th><th class="num">Overdue</th><th class="num">On time</th><th class="num">Cycle time</th><th>Workload</th></tr></thead><tbody>${l.map(u => { const s = stat(u.id); return html`<tr data-act="member" data-id="${u.id}" tabindex="0"><td><span class="who">${ui.avatar(u, 's')}<b>${u.name}</b></span></td><td>${t(u.role)}</td><td>${t(u.dept)}</td><td class="num">${s.active}</td><td class="num">${s.done}</td><td class="num">${s.late}</td><td class="num">${s.onTime}%</td><td class="num">${NX.num(s.cycle, 1)} d</td><td><div class="barcell">${ui.bar(s.load.pct, loadColor(s.load.pct))}<small>${s.load.pct}%</small></div></td></tr>`; })}</tbody></table></div>`}`;
    }
  };
  on('tq', NX.debounce(el => { NX.setTab('tq', el.value); NX.render(); }, 140));
  on('dept', el => { NX.setTab('dept', el.dataset.v); NX.render(); });
  on('tmode', el => { NX.setTab('tmode', el.dataset.v); NX.render(); });

  const admin = () => !NX.remote || NX.remote.admin;
  NX.memberPanel = id => {
    const u = q.user(id), s = stat(id), W = NX.weeks(8), w = q.work().filter(i => i.assignee === id), ps = q.db.projects.filter(p => p.team.includes(id)), open = w.filter(i => !['done', 'backlog'].includes(i.status)).sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1);
    const m = NX.modal({ title: t('Team member'), size: 'lg', body: html`<div class="mc-top big">${ui.avatar(u, 'xl')}<div><h2>${u.name}</h2><p>${t(u.role)}, ${t(u.dept)}</p><button type="button" class="link" data-act="copy-mail" data-v="${u.email}">${icon('mail')}${u.email}</button></div></div>
      <div class="stats">${[[t('Active'), s.active], [t('Completed'), s.done], [t('Overdue'), s.late], [t('On time'), NX.pc(s.onTime)], [t('Cycle time'), t`${NX.num(s.cycle, 1)} d`], [t('Load'), NX.pc(s.load.pct)]].map(([a, v]) => html`<div class="stat"><small>${a}</small><b>${v}</b></div>`)}</div>
      <h3 class="gh">Points completed per week</h3>${NX.chart({ type: 'bar', h: 170, label: t('Points per week'), x: W.map(x => x.label), series: [{ name: t('Points'), color: '#6366F1', values: W.map(x => NX.sum(NX.resolvedIn(x, w), i => i.points)) }] })}
      ${NX.remote?.admin && html`<h3 class="gh">App access</h3><div id="mp-a"></div>`}<h3 class="gh">Projects</h3><div class="chips-row">${ps.map(ui.proj)}${!ps.length && html`<span class="muted">Not on a project team yet.</span>`}</div><h3 class="gh">Open work<small>${open.length}</small></h3><div class="minis">${open.slice(0, 8).map(NX.miniRow)}${!open.length && html`<p class="muted">No open issues.</p>`}</div>`,
      foot: html`${(admin() || id === q.db.me) && html`<button type="button" class="btn" id="mp-e">${icon('pencil')}<span>Edit profile</span></button>`}<span class="grow"></span><button type="button" class="btn primary" id="mp-i">Show all issues</button>` });
    if ($('#mp-e', m.el)) $('#mp-e', m.el).onclick = () => { m.close(); memberForm(u); };
    if ($('#mp-a', m.el)) NX.remote.accessCard(u, $('#mp-a', m.el));
    $('#mp-i', m.el).onclick = () => { m.close(); NX.drill({ assignee: [id] }); };
    m.el.addEventListener('click', e => { if (e.target.closest('[data-act="open-issue"]')) m.close(); });
  };
  on('member', el => NX.memberPanel(el.dataset.id));
  on('copy-mail', el => NX.copy(el.dataset.v, t('Email address copied')));
  const memberForm = u => NX.form({ title: u ? t`Edit ${u.name}` : t('Add member'), ok: u ? t('Save profile') : t('Add member'), fields: [
    { id: 'name', label: t('Full name'), value: u?.name, required: true, auto: true, validate: v => v.length < 3 ? t('Use at least 3 characters') : '' },
    { id: 'email', label: t('Email'), type: 'email', value: u?.email, required: true, validate: v => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? t('Enter a valid email address') : q.db.users.some(x => x.id !== u?.id && x.email === v) ? t('This address is already used') : '' },
    { id: 'role', label: t('Role'), value: u && t(u.role), required: true, half: true }, { id: 'dept', label: t('Department'), ...(NX.remote ? { value: u && t(u.dept), required: true } : { type: 'select', value: u?.dept, opts: [...new Set(q.db.users.map(x => x.dept))].sort().map(d => ({ id: d, name: t(d) })) }), half: true },
    { id: 'capacity', label: t('Capacity per sprint (points)'), type: 'number', value: u?.capacity ?? 13, min: 1, max: 60 }
  ], onSubmit: v => { if (u && v.role === t(u.role)) v.role = u.role; if (NX.remote) { v.email = v.email.toLowerCase(); v.dept = [...q.db.users].map(x => x.dept).find(d => t(d) === v.dept || d === v.dept) || v.dept; } let nu = null; NX.mutate(db => { if (u) Object.assign(u, v); else { const c = ['#6366F1', '#0D9488', '#DB2777', '#0284C7', '#B45309', '#7C3AED']; db.users.push({ id: nu = NX.uid('u'), ...v, color: c[db.users.length % 6], joined: D.today() }); NX.log(`added ${v.name} to the team`); } }); NX.toast(u ? t('Profile saved') : t`${v.name} added`); if (nu && NX.remote) setTimeout(() => NX.memberPanel(nu), 0); } });
  NX.memberForm = memberForm;
  on('member-new', () => memberForm());

  /* ---------- Workload: remaining points spread over the working days left until each due date ---------- */
  const wdays = (a, b) => D.days(a, b).filter(d => ![0, 6].includes(D.parse(d).getDay()));
  const spread = (uid, W) => {
    const r = W.map(() => ({ pts: 0, l: [] })), T = D.today();
    q.work().filter(i => i.assignee === uid && !['done', 'backlog'].includes(i.status) && i.points && i.due).forEach(i => {
      const a = i.start > T ? i.start : T, b = i.due > a ? i.due : a, ds = wdays(a, b), each = i.points / (ds.length || 1), days = ds.length ? ds : [a];
      W.forEach((w, k) => { const n = days.filter(d => d >= w.a && d <= w.b).length; if (n) { r[k].pts += n * each; r[k].l.push(i); } });
    });
    return r;
  };
  const suggest = () => {
    const s = q.active(); if (!s) return [];
    const st = Object.fromEntries(q.db.users.map(u => [u.id, { u, pts: q.load(u.id).pts }])), r = x => x.pts / x.u.capacity, out = [], used = new Set();
    for (let n = 0; n < 6; n++) {
      const from = Object.values(st).filter(x => r(x) > 1).sort((a, b) => r(b) - r(a)); let hit = false;
      for (const f of from) {
        const c = q.load(f.u.id).issues.filter(i => i.status === 'todo' && !used.has(i.id)).concat(q.load(f.u.id).issues.filter(i => i.status === 'progress' && !used.has(i.id))).map(i => ({ i, to: q.project(i.project).team.filter(t => t !== f.u.id && st[t]).map(t => st[t]).filter(t => (t.pts + i.points) / t.u.capacity <= 1).sort((a, b) => r(a) - r(b))[0] })).find(x => x.to);
        if (c) { used.add(c.i.id); f.pts -= c.i.points; c.to.pts += c.i.points; out.push({ i: c.i, from: f.u, to: c.to.u }); hit = true; break; }
      }
      if (!hit) break;
    }
    return out;
  };
  NX.views.workload = {
    title: 'Workload Management', wide: true,
    render: () => {
      const m = D.monday(D.today()), W = Array.from({ length: 6 }, (_, k) => ({ a: D.add(m, k * 7), b: D.add(m, k * 7 + 6) })), s = q.active(), by = NX.tab('wsort', 'load'), dep = NX.tab('wdept', ''), us = q.db.users.filter(u => !dep || u.dept === dep).map(u => ({ u, l: q.load(u.id) })).sort((a, b) => by === 'name' ? a.u.name.localeCompare(b.u.name, 'tr') : b.l.pct - a.l.pct), cap = NX.sum(us, x => x.u.capacity), pts = NX.sum(us, x => x.l.pts), un = q.work().filter(i => i.sprint === s?.id && !i.assignee && i.status !== 'done');
      return html`${ui.head(t('Workload Management'), s ? t`${s.name}: ${pts} of ${cap} points of capacity assigned. Drag an issue to another person to rebalance.` : t('No sprint is running. Weekly load still shows scheduled work.'), ui.btn(t('Suggest rebalancing'), 'rebalance', { icon: 'sparkles', kind: 'primary' }))}
        <div class="stats">${[[t('Team load'), NX.pc(NX.pct(pts, cap))], [t('Over capacity'), us.filter(x => x.l.pct > 100).length], [t('Available'), us.filter(x => x.l.pct <= 40).length], [t('Unassigned'), un.length]].map(([a, v]) => html`<div class="stat"><small>${a}</small><b>${v}</b></div>`)}</div>
        <div class="filters"><select data-change="aset" data-k="wdept" aria-label="Department"><option value="">All departments</option>${[...new Set(q.db.users.map(u => u.dept))].sort().map(d => html`<option value="${d}" ${d === dep && NX.raw('selected')}>${t(d)}</option>`)}</select>${ui.seg('wsort', by, [['load', t('By load')], ['name', t('By name')]])}<div class="fextra heatkey"><span>Weekly load</span><i class="h0"></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i><span>over 100%</span></div></div>
        <div class="card flush scroll wl" data-scroll="wl"><div class="wl-in"><div class="wl-h"><span>Person</span><span>Sprint load</span>${W.map((w, k) => html`<span>${k ? D.fmt(w.a) : t('This week')}</span>`)}</div>
        ${us.map(({ u, l }) => html`<div class="wl-r" data-zone="load" data-user="${u.id}"><button type="button" class="wl-p" data-act="member" data-id="${u.id}">${ui.avatar(u, 'm')}<span><b>${u.name}</b><small>${t(u.role)}</small></span></button><div class="wl-l"><div><b>${l.pct}%</b><small>${l.pts} / ${u.capacity} pts</small></div>${ui.bar(l.pct, loadColor(l.pct), t('Sprint load'))}</div>
          ${spread(u.id, W).map((c, k) => { const p = Math.round(c.pts / (u.capacity / 2) * 100); return html`<button type="button" class="heat h${p === 0 ? 0 : p <= 40 ? 1 : p <= 80 ? 2 : p <= 100 ? 3 : 4}" data-act="heat" data-u="${u.id}" data-ids="${c.l.map(i => i.id).join(' ')}" title="${u.name}, week of ${D.fmt(W[k].a)}: ${NX.num(c.pts, 1)} points, ${p}%">${p ? NX.pc(p) : '–'}</button>`; })}
          <div class="wl-i">${l.issues.filter(i => i.status !== 'done').map(i => html`<span class="wchip" data-drag="load" data-id="${i.id}" data-act="open-issue" tabindex="0" title="${i.title}" style="--c:${q.project(i.project).color}"><i></i>${i.key}<b>${i.points}</b></span>`)}${!l.issues.some(i => i.status !== 'done') && html`<small class="muted">${s ? t('No open sprint work. Drop an issue here to assign it.') : ''}</small>`}</div></div>`)}</div></div>
        ${un.length > 0 && ui.card(t('Unassigned sprint work'), html`<div class="wl-i">${un.map(i => html`<span class="wchip" data-drag="load" data-id="${i.id}" data-act="open-issue" tabindex="0" title="${i.title}" style="--c:${q.project(i.project).color}"><i></i>${i.key} ${i.title}<b>${i.points}</b></span>`)}</div>`, { sub: t('Drag onto a person above') })}`;
    }
  };
  on('wsort', el => { NX.setTab('wsort', el.dataset.v); NX.render(); });
  on('heat', el => { const l = el.dataset.ids.split(' ').filter(Boolean).map(q.issue); NX.menu(el, { search: false, items: l.length ? [{ head: q.user(el.dataset.u).name }, ...l.map(i => ({ label: `${i.key} ${i.title}`, hint: t`${i.points} pts`, lead: ui.type(i.type), run: () => NX.openIssue(i.id) }))] : [{ label: t('Create issue for this person'), icon: 'plus', run: () => NX.issueForm(null, { assignee: el.dataset.u }) }] }); });
  NX.drops.load = (id, z) => { const i = q.issue(id); if (i.assignee !== z.user) NX.updateIssue(id, { assignee: z.user }, { undo: t`${i.key} reassigned to ${q.user(z.user).name}` }); };
  on('rebalance', () => {
    const s = suggest(), over = q.active() ? q.db.users.filter(u => q.load(u.id).pct > 100) : [];
    if (!s.length) return NX.toast(over.length ? t('No teammate has room for the overloaded work. Consider moving it to the next sprint.') : t('Nobody is above 100%, so there is nothing to move'), { kind: over.length ? 'warn' : '' });
    const m = NX.modal({ title: t('Suggested moves'), body: html`<p class="lead">Each move takes work from someone above capacity and gives it to the least loaded person on the same project team.</p><div class="sugg">${s.map((x, k) => html`<label><input type="checkbox" value="${k}" checked><span><b>${x.i.key} ${x.i.title}</b><small>${x.from.name} → ${x.to.name}, ${x.i.points} points</small></span></label>`)}</div>`, foot: html`<button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn primary" id="rb">Apply selected</button>` });
    $('#rb', m.el).onclick = () => { const p = $$('input:checked', m.el).map(x => s[x.value]); m.close(); if (p.length) NX.mutate(() => p.forEach(x => NX.updateIssue(x.i.id, { assignee: x.to.id })), { undo: t`${NX.plural(p.length, 'issue')} reassigned` }); };
  });
})();
