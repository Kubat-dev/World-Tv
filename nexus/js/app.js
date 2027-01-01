/* NEXUS shell: router, sidebar, top bar, command palette, notifications, help, theme and keyboard shortcuts. */
(() => {
  const { t, html, icon, ui, on, q, $, $$ } = NX, D = NX.date;
  const NAV = [
    ['Work', [['overview', 'Overview', 'layout-dashboard'], ['my-work', 'My Work', 'user-check'], ['projects', 'Projects', 'folder-kanban'], ['board', 'Kanban Board', 'square-kanban'], ['issues', 'Issues', 'list-checks']]],
    ['Plan', [['backlog', 'Backlog|list', 'layers'], ['sprints', 'Sprint Planning', 'target'], ['timeline', 'Timeline / Roadmap', 'chart-gantt'], ['calendar', 'Calendar', 'calendar-days']]],
    ['Manage', [['team', 'Team Management', 'users'], ['workload', 'Workload Management', 'gauge'], ['reports', 'Reports & Analytics', 'chart-column'], ['automation', 'Automation', 'zap'], ['activity', 'Activity Log', 'history'], ['preferences', 'Settings', 'settings']]]
  ];
  const FLAT = NAV.flatMap(g => g[1]);

  /* ---------- Router: #view, #project-<id>-<tab>, #issue-OPS-101 ---------- */
  NX.route = { name: 'overview', args: [] };
  const parse = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith('issue-')) { const i = q.byKey(h.slice(6).toUpperCase()); return { name: 'issues', args: [], issue: i?.id, missing: !i && h.slice(6) }; }
    if (h.startsWith('project-')) { const [, id, tab] = h.split('-'); return { name: 'project', args: [id, tab] }; }
    return { name: NX.views[h] && h !== 'project' ? h : 'overview', args: [] };
  };
  NX.go = to => { if (location.hash === '#' + to) NX.render(true); else location.hash = to; };
  on('go', el => NX.go(el.dataset.to));
  const route = () => {
    const prev = NX.route, r = parse(); NX.route = r; NX.closeMenu(); document.body.classList.remove('nav-open');
    if (NX.drawer.id && !r.issue && prev.name !== r.name) NX.closeIssue();
    NX.clearSelection(); NX.render(true);
    if (r.issue) NX.openIssue(r.issue); if (r.missing) NX.toast(t`${r.missing} does not exist in this workspace`, { kind: 'warn' });
  };

  NX.render = (fresh) => {
    const v = NX.views[NX.route.name], el = $('#view'); delete NX.route.title;
    el.dataset.view = NX.route.name; el.classList.toggle('wide', !!v.wide || (NX.route.name === 'project' && ['board', 'timeline'].includes(NX.route.args[1])));
    const top = el.scrollTop;
    NX.hideTip();
    NX.paint(el, v.render(NX.route.args)); v.after?.();
    el.scrollTop = fresh ? 0 : top;
    document.title = `${NX.route.title || t(v.title)} · NEXUS`;
    shell(); if (NX.drawer.id || !$('#drawer').hidden) NX.renderDrawer();
  };

  /* ---------- Shell ---------- */
  const unread = () => q.db.notifs.filter(n => n.user === q.db.me && !n.read).length;
  const shell = () => {
    const cur = NX.views[NX.route.name].nav || NX.route.name, s = q.active(), me = q.db.me, w = q.work();
    const badge = { 'my-work': w.filter(i => i.assignee === me && i.status !== 'done' && i.sprint === s?.id).length, backlog: w.filter(i => !i.sprint && i.status !== 'done').length };
    const sw = s ? w.filter(i => i.sprint === s.id) : [], pc = NX.pct(NX.sum(sw.filter(q.done), i => i.points), NX.sum(sw, i => i.points));
    NX.paint($('#side'), html`<div class="brand"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#6366F1"/><path d="M9 23V9l14 14V9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><div><b>NEXUS</b><small>${q.db.settings.workspace}</small></div></div>
      <nav aria-label="Main" data-scroll="nav">${NAV.map(([g, l]) => html`<h2>${t(g)}</h2>${l.map(([id, n, ic]) => html`<a href="#${id}" title="${t(n)}" ${id === cur && NX.raw('aria-current="page"')}>${icon(ic)}<span>${t(n)}</span>${badge[id] > 0 && html`<b>${badge[id]}</b>`}</a>`)}`)}</nav>
      ${s && html`<button type="button" class="side-sprint" data-act="go" data-to="sprints"><span><b>${s.name}</b><em>${pc}%</em></span><span class="bar"><i style="width:${pc}%"></i></span><small>${D.diff(D.today(), s.end) >= 0 ? t`${NX.plural(D.diff(D.today(), s.end), 'day')} left` : t('Past its end date')}</small></button>`}
      <button type="button" class="collapse" data-act="side-toggle" title="Collapse or expand the sidebar">${icon('chevrons-left')}<span>Collapse</span></button>`);
    const n = unread(), dark = document.documentElement.dataset.mode === 'dark';
    NX.paint($('#top'), html`<button type="button" class="ib burger" data-act="nav-open" aria-label="Open menu">${icon('menu')}</button><button type="button" class="gsearch" data-act="palette">${icon('search')}<span>Search issues, projects, people</span><kbd>Ctrl K</kbd></button><span class="grow"></span>
      <button type="button" class="btn primary" data-act="quick-create" aria-haspopup="menu">${icon('plus')}<span>Create</span>${icon('chevron-down')}</button>
      ${ui.iconBtn(dark ? 'sun' : 'moon', 'theme', dark ? t('Switch to light theme') : t('Switch to dark theme'))}${ui.iconBtn('circle-help', 'help', t('Help center'))}
      <button type="button" class="ib langb" data-act="lang-menu" title="Dil / Language" aria-label="Dil / Language" aria-haspopup="menu">${NX.LANGS[NX.lang()].short}</button>
      <button type="button" class="ib" data-act="notifs" title="Notifications" aria-label="Notifications, ${n} unread">${icon('bell')}${n > 0 && html`<b class="count">${n > 99 ? '99+' : n}</b>`}</button>
      <button type="button" class="me" data-act="profile" aria-label="Account: ${q.me().name}">${ui.avatar(q.me(), 'm')}</button>`);
    document.body.classList.toggle('slim', NX.prefs.sidebar);
  };
  on('side-toggle', () => { NX.prefs.sidebar = !NX.prefs.sidebar; NX.savePrefs(); NX.render(); });
  on('nav-open', () => { document.body.classList.add('nav-open'); $('#side a')?.focus(); });
  on('skip', () => $('#view').focus());
  on('nav-close', () => document.body.classList.remove('nav-open'));

  /* Open views repaint in place, so filters, drafts and the open issue survive a language change */
  NX.switchLang = l => { NX.prefs.lang = l; NX.savePrefs(); NX.setLang(l); if (NX.remote) document.cookie = `nexus_lang=${l}; max-age=31536000; path=${location.pathname.replace(/[^/]*$/, '')}; samesite=lax`; NX.render(); NX.toast(t('Language changed')); };
  on('lang-menu', el => NX.menu(el, { search: false, items: Object.entries(NX.LANGS).map(([k, l]) => ({ value: k, label: l.label, checked: k === NX.lang() })), onPick: NX.switchLang }));
  on('set-lang', el => NX.switchLang(el.dataset.v));
  const otherLang = () => NX.switchLang(NX.lang() === 'tr' ? 'en' : 'tr');

  const mq = matchMedia('(prefers-color-scheme: dark)');
  NX.applyTheme = () => { const s = q.db.settings, r = document.documentElement; r.dataset.mode = s.theme === 'system' ? (mq.matches ? 'dark' : 'light') : s.theme; r.dataset.density = s.density; shell(); NX.redraw(); };
  mq.addEventListener('change', NX.applyTheme);
  on('theme', () => { const d = document.documentElement.dataset.mode === 'dark'; NX.mutate(db => { db.settings.theme = d ? 'light' : 'dark'; }); NX.applyTheme(); });

  on('quick-create', el => NX.menu(el, { search: false, items: [
    { label: t('Issue'), icon: 'square-check-big', hint: 'C', run: () => NX.issueForm() }, { label: t('Epic'), icon: 'zap', run: () => NX.issueForm(null, { type: 'epic', status: 'progress' }) }, { label: t('Project'), icon: 'folder-kanban', run: () => NX.actions['project-new']() }, { label: t('Sprint'), icon: 'target', run: () => NX.actions['sprint-new']() },
    { label: t('Milestone'), icon: 'milestone', run: () => NX.actions['g-mile']({ dataset: {} }) }, { label: t('Automation rule'), icon: 'zap', run: () => { NX.go('automation'); setTimeout(() => NX.actions['rule-new']()); } }, { label: t('Team member'), icon: 'user-plus', run: () => NX.memberForm() }
  ] }));

  /* ---------- Notifications ---------- */
  on('notifs', el => {
    const all = () => q.db.notifs.filter(n => n.user === q.db.me).sort((a, b) => b.at - a.at); let only = false;
    const body = () => { const l = all().filter(n => !only || !n.read).slice(0, 40); return html`<header><h3>Notifications</h3><button type="button" class="link" data-n="all">Mark all as read</button></header><div class="seg"><button type="button" data-n="0" aria-pressed="${String(!only)}">All</button><button type="button" data-n="1" aria-pressed="${String(only)}">Unread</button></div><div class="nlist">${l.map(n => { const i = q.issue(n.issue); return i && html`<button type="button" class="nt ${n.read ? '' : 'new'}" data-id="${n.id}">${NX.whoAv(n.by, 'm')}<span><span><b>${NX.who(n.by)}</b> ${NX.say(n.text)}</span><small>${i.key} ${i.title}</small></span><time>${D.ago(n.at)}</time></button>`; })}${!l.length && html`<p class="muted pad">You are all caught up.</p>`}</div>`; };
    const m = NX.menu(el, { cls: 'notifs', content: body() }); if (!m) return;
    m.addEventListener('click', e => {
      const b = e.target.closest('[data-n]'), row = e.target.closest('.nt');
      if (b) { if (b.dataset.n === 'all') { NX.mutate(db => db.notifs.forEach(n => { if (n.user === db.me) n.read = true; })); } else only = b.dataset.n === '1'; m.innerHTML = body(); }
      if (row) { const n = q.db.notifs.find(x => x.id === row.dataset.id); NX.closeMenu(); NX.mutate(() => { n.read = true; }); NX.openIssue(n.issue); }
    });
  });

  on('profile', el => { const u = q.me(); NX.menu(el, { search: false, items: [{ head: html`${u.name}` }, { label: t('My profile'), icon: 'user-check', run: () => NX.memberPanel(u.id) }, { label: t('My work'), icon: 'list-checks', run: () => NX.go('my-work') }, { label: t('Settings'), icon: 'settings', run: () => NX.go('preferences') }, 'sep',
    ...(NX.remote ? [{ label: t('Change password'), icon: 'lock', run: () => { location.href = 'password.php'; } }, { label: t('Sign out'), icon: 'arrow-right', run: NX.remote.signOut }] : [{ label: t('View as another person'), icon: 'users', run: () => NX.menu($('[data-act="profile"]'), { items: q.db.users.map(x => ({ value: x.id, label: x.name, hint: t(x.dept), lead: ui.avatar(x, 's'), checked: x.id === u.id })), onPick: id => { NX.mutate(db => { db.me = id; }); NX.toast(t`You are now ${q.me().name}`); } }) }])] }); });
  on('copy-creds', () => NX.remote.copyCreds());

  /* ---------- Help center ---------- */
  const HELP = [
    ['Create and edit issues', 'Press C or use Create in the top bar. Click any value in the detail panel, a table row or a card to change it in place. Use the pencil in the panel to edit every field at once.'],
    ['Move work on the board', 'Drag a card to another column. On touch screens, press and hold the card first. The card menu offers the same moves for keyboard use. Columns above their limit are flagged.'],
    ['Plan and run a sprint', 'Create a sprint, drag issues into it from the backlog, then start it. Only one sprint runs at a time. When you complete it, choose where unfinished work goes.'],
    ['Use the timeline', 'Drag a bar to move an issue, or its edge to change length. Add a “Blocks” link in the issue panel to draw a dependency. Critical path highlights the longest chain of dependent work.'],
    ['How project health is calculated', 'NEXUS compares points delivered with schedule used. A gap above 8 points or more than 2 overdue issues means At risk. A gap above 20, or a passed end date, means Off track.'],
    ['How workload is calculated', 'Sprint load is the points assigned to a person in the active sprint divided by their capacity. Weekly load spreads open points over the working days left until each due date.'],
    ['Automate routine steps', 'Each rule has a trigger, optional conditions and one or more actions. Changes made by a rule do not trigger other rules. Due date rules run when NEXUS opens.'],
    NX.remote ? ['Where the data lives', 'Everything is saved in the shared database on your server. Changes by others appear within a few seconds.'] : ['Where the data lives', 'Everything stays in this browser. Export a JSON copy from Settings, Data before clearing site data or changing device.'],
    ['Undo a change', 'Moves, deletions and bulk edits show an Undo button. Press Z to undo the most recent one.']
  ];
  const KEYS = [['Ctrl K', 'Search and commands'], ['C', 'Create issue'], ['B', 'Open board'], ['O', 'Open overview'], ['M', 'Open my work'], ['T', 'Switch theme'], ['L', 'Switch language'], ['Z', 'Undo last change'], ['?', 'Open help'], ['Esc', 'Close panel or dialog']];
  on('help', () => {
    const m = NX.modal({ title: t('Help center'), size: 'lg', body: html`<input type="search" id="hq" placeholder="Search help" aria-label="Search help"><div class="helpb"><div id="hl"></div><aside><h3>Keyboard shortcuts</h3><dl class="keys">${KEYS.map(([k, d]) => html`<div><dt>${k.split(' ').map(x => html`<kbd>${x}</kbd>`)}</dt><dd>${t(d)}</dd></div>`)}</dl></aside></div>` });
    const draw = () => { const k = NX.fold($('#hq', m.el).value), l = HELP.map(h => h.map(x => t(x))).filter(h => NX.fold(h.join(' ')).includes(k)); $('#hl', m.el).innerHTML = l.length ? l.map(([h, b], n) => html`<details ${(k || n === 0) && NX.raw('open')}><summary>${h}</summary><p>${b}</p></details>`).join('') : html`<p class="muted">No article matches. Try a shorter word.</p>`; };
    draw(); $('#hq', m.el).oninput = draw;
  });

  /* ---------- Global search and commands ---------- */
  on('palette', () => {
    if ($('.palette')) return;
    const m = NX.modal({ title: '', cls: 'palette', size: 'md', body: html`<div class="pq">${icon('search')}<input id="pal" type="text" placeholder="Search issues, projects, people or type a command" aria-label="Search everything" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="pal-l"></div><div id="pal-l" role="listbox"></div><div class="pfoot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div>` });
    let it = [], k = 0;
    const cmds = [{ t: t('Create issue'), i: 'plus', r: () => NX.issueForm() }, { t: t('Create sprint'), i: 'target', r: () => NX.actions['sprint-new']() }, { t: t('Create project'), i: 'folder-kanban', r: () => NX.actions['project-new']() }, { t: t('Switch theme'), i: 'moon', r: () => NX.actions.theme() }, { t: t('Switch language'), i: 'message-square', r: otherLang }, { t: t('Open help center'), i: 'circle-help', r: () => NX.actions.help() }, ...FLAT.map(([id, n, i]) => ({ t: t`Go to ${t(n)}`, i, r: () => NX.go(id) }))];
    const draw = () => {
      const s = NX.fold($('#pal', m.el).value.trim()), ok = x => s.split(/\s+/).every(w => NX.fold(x).includes(w)), rank = i => NX.fold(i.key) === s ? 0 : NX.fold(i.key).startsWith(s) ? 1 : NX.fold(i.title).startsWith(s) ? 2 : 3;
      const G = s ? [[t('Issues'), q.db.issues.filter(i => ok(`${i.key} ${i.title} ${i.labels.join(' ')} ${i.desc}`)).sort((a, b) => rank(a) - rank(b)).slice(0, 8).map(i => ({ lead: ui.type(i.type), t: i.title, h: i.key, st: i.status, r: () => NX.openIssue(i.id) }))], [t('Projects'), q.db.projects.filter(p => ok(`${p.name} ${p.code} ${p.desc}`)).map(p => ({ lead: html`<i class="dot" style="background:${p.color}"></i>`, t: p.name, h: p.code, r: () => NX.go(`project-${p.id}-overview`) }))], [t('People'), q.db.users.filter(u => ok(`${u.name} ${t(u.role)} ${t(u.dept)}`)).slice(0, 5).map(u => ({ lead: ui.avatar(u, 's'), t: u.name, h: t(u.role), r: () => NX.memberPanel(u.id) }))], [t('Commands'), cmds.filter(c => ok(c.t)).slice(0, 5).map(c => ({ lead: icon(c.i), ...c }))]]
        : [[t('Recently updated'), q.activity().filter(a => a.issue).map(a => a.issue).filter((x, n, a) => a.indexOf(x) === n).slice(0, 5).map(q.issue).map(i => ({ lead: ui.type(i.type), t: i.title, h: i.key, st: i.status, r: () => NX.openIssue(i.id) }))], [t('Commands'), cmds.slice(0, 8).map(c => ({ lead: icon(c.i), ...c }))]];
      it = G.flatMap(g => g[1]); k = NX.clamp(k, 0, Math.max(0, it.length - 1)); let n = 0;
      $('#pal-l', m.el).innerHTML = it.length ? G.filter(g => g[1].length).map(([h, l]) => html`<h4>${h}</h4>${l.map(x => { const me = n++; return html`<button type="button" role="option" id="po-${me}" data-n="${me}" aria-selected="${String(me === k)}">${x.lead}<span>${x.t}</span>${x.h && html`<small>${x.h}</small>`}${x.st && html`<i class="dot" style="background:${NX.STATUS[x.st].color}"></i>`}</button>`; })}`).join('') : html`<p class="muted pad">Nothing found. Try a key such as OPS-101 or part of a name.</p>`;
      $('#pal', m.el).setAttribute('aria-activedescendant', 'po-' + k); $(`#po-${k}`, m.el)?.scrollIntoView({ block: 'nearest' });
    };
    const run = n => { const x = it[n]; if (x) { m.close(); x.r(); } };
    draw(); $('#pal', m.el).oninput = () => { k = 0; draw(); };
    $('#pal', m.el).onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); k = (k + d + it.length) % (it.length || 1); draw(); } if (e.key === 'Enter') { e.preventDefault(); run(k); } };
    $('#pal-l', m.el).onclick = e => { const b = e.target.closest('[data-n]'); if (b) run(+b.dataset.n); };
  });

  /* ---------- Keyboard ---------- */
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return NX.modalOpen() || NX.actions.palette(); }
    const field = e.target.matches?.('input,textarea,select');
    if (e.key === 'Escape') {
      if (NX.cancelDrag() || NX.escape()) return e.preventDefault();
      if (document.body.classList.contains('nav-open')) return NX.actions['nav-close']();
      if (field) return e.target.blur();
      return NX.closeIssue();
    }
    if (field || e.ctrlKey || e.metaKey || e.altKey || NX.modalOpen() || $('.menu')) return;
    const r = { c: () => NX.issueForm(), b: () => NX.go('board'), o: () => NX.go('overview'), m: () => NX.go('my-work'), t: () => NX.actions.theme(), l: otherLang, z: () => NX.undo(), '?': () => NX.actions.help(), '/': () => NX.actions.palette() }[e.key.toLowerCase()];
    if (r) { e.preventDefault(); r(); }
  });

  /* ---------- Start ---------- */
  NX.setLang(NX.prefs.lang || NX.remote?.lang || NX.firstLang());
  NX.load(); NX.applyTheme(); NX.onChange(() => NX.render());
  addEventListener('hashchange', route); route();
  NX.remote ? NX.remote.start() : NX.runOverdue();
  document.documentElement.classList.add('ready');
})();
