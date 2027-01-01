/* NEXUS store: persisted state, queries, mutations, undo, notifications and the automation engine. */
(() => {
  const R = NX.remote, KEY = 'nexus.v1', UIKEY = R ? 'nexus.ui.' + R.me : 'nexus.ui.v1', D = NX.date, t = NX.t;
  let db, depth = 0, undoStack = [], persistent = true;

  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

  /* ---------- View preferences (filters, tabs, collapsed groups) ---------- */
  NX.prefs = Object.assign({ filters: {}, tab: {}, collapsed: {}, sidebar: false, lang: null }, read(UIKEY) || {});
  NX.savePrefs = () => write(UIKEY, NX.prefs);
  NX.tab = (k, d) => NX.prefs.tab[k] ?? d;
  NX.setTab = (k, v) => { NX.prefs.tab[k] = v; NX.savePrefs(); };

  /* ---------- Queries ---------- */
  const q = NX.q = {
    get db() { return db; },
    me: () => q.user(db.me),
    user: id => db.users.find(u => u.id === id),
    project: id => db.projects.find(p => p.id === id),
    sprint: id => db.sprints.find(s => s.id === id),
    issue: id => db.issues.find(i => i.id === id),
    byKey: k => db.issues.find(i => i.key === k),
    active: () => db.sprints.find(s => s.state === 'active'),
    planned: () => db.sprints.filter(s => s.state === 'planned'),
    finished: () => db.sprints.filter(s => s.state === 'done'),
    /* Work items: everything except epics, which are containers and would double count */
    work: pid => db.issues.filter(i => i.type !== 'epic' && (!pid || i.project === pid)),
    children: id => db.issues.filter(i => i.parent === id),
    done: i => i.status === 'done',
    late: (i, day = D.today()) => i.status !== 'done' && i.due && i.due < day,
    blockers: i => db.issues.filter(x => x.status !== 'done' && x.links.some(l => l.type === 'blocks' && l.to === i.id)),
    progress: pid => {
      const w = q.work(pid), d = w.filter(q.done);
      return { total: w.length, done: d.length, pts: NX.sum(w, i => i.points), donePts: NX.sum(d, i => i.points), pct: NX.pct(NX.sum(d, i => i.points), NX.sum(w, i => i.points)), late: w.filter(i => q.late(i)).length };
    },
    /* Health compares delivered points with elapsed schedule and weighs in overdue work */
    health: p => {
      const g = q.progress(p.id), span = Math.max(1, D.diff(p.start, p.end)), time = NX.clamp(D.diff(p.start, D.today()) / span * 100, 0, 100);
      const gap = Math.round(time - g.pct);
      const k = g.total && g.done === g.total ? 'done' : gap > 20 || D.today() > p.end ? 'off' : gap > 8 || g.late > 2 ? 'risk' : 'good';
      return { key: k, time: Math.round(time), gap, ...g };
    },
    load: (uid, sid) => {
      const s = sid || q.active()?.id, u = q.user(uid), w = db.issues.filter(i => i.assignee === uid && i.sprint && i.sprint === s);
      const pts = NX.sum(w, i => i.points), open = NX.sum(w.filter(i => !q.done(i)), i => i.points);
      return { pts, open, pct: NX.pct(pts, u.capacity), issues: w };
    },
    statusAt: (i, t) => {
      if (i.created > t) return null;
      let s = 'backlog';
      for (const h of i.history) { if (h.at > t) break; if (h.field === 'status') s = h.to; else if (h.field === 'created' && h.to) s = h.to; }
      return s;
    },
    burndown: s => {
      const list = db.issues.filter(i => i.sprint === s.id), days = D.days(s.start, s.end), total = NX.sum(list, i => i.points), t = D.today();
      const left = days.map(d => d > t && s.state === 'active' ? null : total - NX.sum(list.filter(i => i.resolved && i.resolved <= D.endOf(d)), i => i.points));
      const wd = days.map(d => [0, 6].includes(D.parse(d).getDay()) ? 0 : 1), all = NX.sum(wd) || 1;
      let acc = 0;
      const ideal = wd.map(w => { acc += w; return Math.round(total * (1 - acc / all) * 10) / 10; });
      const k = days.indexOf(t), now = left.filter(v => v != null).pop() ?? total;
      return { days, left, ideal, total, now, behind: k >= 0 ? Math.round(now - ideal[k]) : 0 };
    },
    velocity: () => { const f = q.finished().slice(-3); return f.length ? Math.round(NX.sum(f, s => s.completed) / f.length) : 0; },
    activity: () => {
      const out = db.log.map(l => ({ ...l, kind: 'system' }));
      db.issues.forEach(i => {
        i.history.forEach(h => out.push({ id: i.id + h.id, at: h.at, by: h.by, kind: h.field === 'created' ? 'created' : h.field, issue: i.id, project: i.project, h }));
        i.comments.forEach(c => out.push({ id: i.id + c.id, at: c.at, by: c.by, kind: 'comment', issue: i.id, project: i.project, text: c.text }));
      });
      return out.sort((a, b) => b.at - a.at);
    },
    isAuto: by => by === 'automation'
  };

  const FIELD = { title: 'Summary', desc: 'Description', type: 'Type', status: 'Status', priority: 'Priority', assignee: 'Assignee', reporter: 'Reporter', sprint: 'Sprint', points: 'Story points', start: 'Start date', due: 'Due date', labels: 'Labels', components: 'Components', parent: 'Parent', project: 'Project', subtasks: 'Subtasks', files: 'Attachments', links: 'Links' };
  NX.fieldName = f => t(FIELD[f] || f);
  NX.fieldValue = (f, v) => {
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) return t('None');
    switch (f) {
      case 'status': return NX.STATUS[v]?.name; case 'priority': return NX.PRIORITY[v]?.name; case 'type': return NX.TYPE[v]?.name;
      case 'assignee': case 'reporter': return q.user(v)?.name || t('Unknown');
      case 'sprint': return q.sprint(v)?.name || t('Removed sprint'); case 'project': return q.project(v)?.name || t('Removed project');
      case 'parent': return q.issue(v)?.key || t('Removed issue');
      case 'start': case 'due': return D.long(v);
      default: return Array.isArray(v) ? v.join(', ') : String(v);
    }
  };

  /* ---------- Mutations ---------- */
  const listeners = [];
  NX.onChange = f => listeners.push(f);
  NX.changed = () => listeners.forEach(f => f());
  NX.setDb = d => { db = d; undoStack = []; };
  const save = () => { if (R) return R.saved(); const ok = write(KEY, db); if (!ok && persistent) { persistent = false; NX.toast?.(t('Changes cannot be stored in this browser. They will last until you close the page.'), { kind: 'warn' }); } return ok; };
  /* Every change goes through mutate(); nested calls are folded into the outermost one */
  NX.mutate = (fn, { undo } = {}) => {
    const snap = undo && depth === 0 ? (R ? R.mark() : JSON.stringify(db)) : null;
    depth++;
    let r;
    try { r = fn(db); } finally { depth--; }
    if (depth === 0) {
      save(); listeners.forEach(f => f());
      if (snap) { undoStack.push(R ? R.inverse(snap) : snap); undoStack = undoStack.slice(-20); NX.toast(undo, { action: t('Undo'), run: NX.undo }); }
    }
    return r;
  };
  NX.undo = () => {
    const s = undoStack.pop();
    if (!s) return NX.toast(t('Nothing to undo'));
    R ? R.undo(s) : db = JSON.parse(s); save(); listeners.forEach(f => f()); NX.toast(t('Change undone'));
  };
  const log = (text, project) => db.log.push({ id: NX.uid('l'), at: Date.now(), by: db.me, text, project: project || null });
  NX.log = log;

  const notify = (user, type, issue, text, by) => {
    if (!user || user === by || !db.settings.notify[type]) return;
    db.notifs.unshift({ id: NX.uid('n'), user, type, issue, by, text, at: Date.now(), read: false });
    db.notifs = db.notifs.slice(0, 400);
  };
  const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

  NX.updateIssue = (id, patch, { by = db.me, undo } = {}) => NX.mutate(() => {
    const i = q.issue(id), events = [];
    if (!i) return;
    patch = { ...patch };
    /* Taking an unscheduled item out of the backlog commits it to the running sprint, and back again */
    if (patch.status && patch.status !== 'backlog' && i.status === 'backlog' && !i.sprint && patch.sprint === undefined && i.type !== 'epic' && q.active()) patch.sprint = q.active().id;
    if (patch.status === 'backlog' && i.sprint && patch.sprint === undefined) patch.sprint = null;
    if (patch.sprint && i.status === 'backlog' && !patch.status) patch.status = 'todo';
    if (patch.sprint === null && i.status === 'todo' && !patch.status) patch.status = 'backlog';
    if (patch.project && patch.project !== i.project) { patch.components = []; patch.parent = null; }
    for (const [f, v] of Object.entries(patch)) {
      if (same(i[f], v)) continue;
      const from = i[f];
      i[f] = v;
      if (f === 'order') continue;
      i.history.push({ id: NX.uid('h'), at: Date.now(), by, field: f, from: f === 'desc' ? null : from, to: f === 'desc' ? null : v });
      if (f === 'status') {
        i.resolved = v === 'done' ? Date.now() : null;
        events.push(['status', { to: v, from }]);
        i.watchers.forEach(u => notify(u, 'status', id, `moved this to ${NX.STATUS[v].en}`, by));
      }
      if (f === 'assignee') { notify(v, 'assigned', id, 'assigned this to you', by); if (v && !i.watchers.includes(v)) i.watchers.push(v); events.push(['assignee', { to: v }]); }
      if (f === 'priority') events.push(['priority', { to: v }]);
    }
    if (by !== 'automation') events.forEach(([k, x]) => runRules(k, i, x));
    return i;
  }, { undo });

  NX.nextOrder = () => Math.max(0, ...db.issues.map(i => i.order)) + 1;
  NX.createIssue = (data) => NX.mutate(() => {
    const now = Date.now(), id = NX.uid('i');
    const i = { id, key: 'OPS-' + db.seq++, order: NX.nextOrder(), title: '', type: 'task', status: 'backlog', priority: 'medium', project: db.projects[0].id, assignee: null, reporter: db.me, sprint: null, points: 0, start: null, due: null, labels: [], components: [], parent: null, desc: '', subtasks: [], comments: [], files: [], links: [], created: now, resolved: null, ...data };
    if (i.sprint && i.status === 'backlog') i.status = 'todo';
    if (!i.sprint && i.status !== 'backlog' && i.type !== 'epic' && q.active()) i.sprint = q.active().id;
    if (i.status === 'done') i.resolved = now;
    i.watchers = [...new Set([db.me, i.assignee].filter(Boolean))];
    i.history = [{ id: NX.uid('h'), at: now, by: db.me, field: 'created', from: null, to: i.status === 'backlog' ? null : i.status }];
    db.issues.push(i);
    notify(i.assignee, 'assigned', id, 'assigned this to you', db.me);
    runRules('created', i, {});
    return i;
  });
  NX.deleteIssues = ids => NX.mutate(() => {
    ids.forEach(id => { const i = q.issue(id); if (i) log(`deleted ${i.key} ${i.title}`, i.project); });
    db.issues = db.issues.filter(i => !ids.includes(i.id));
    db.issues.forEach(i => { i.links = i.links.filter(l => !ids.includes(l.to)); if (ids.includes(i.parent)) i.parent = null; });
    db.notifs = db.notifs.filter(n => !ids.includes(n.issue));
  }, { undo: t`${NX.plural(ids.length, 'issue')} deleted` });

  NX.addComment = (id, text, by = db.me) => NX.mutate(() => {
    const i = q.issue(id);
    i.comments.push({ id: NX.uid('c'), by, at: Date.now(), text });
    const hit = db.users.filter(u => NX.fold(text).includes('@' + NX.fold(u.name)));
    new Set([i.assignee, ...i.watchers]).forEach(u => !hit.some(h => h.id === u) && notify(u, 'comment', id, 'commented', by));
    hit.forEach(u => notify(u.id, 'comment', id, 'mentioned you', by));
    if (by !== 'automation') runRules('comment', i, {});
  });

  /* Reposition a card between neighbours, in any list that is ordered by .order */
  NX.reorder = (id, beforeId, visibleIds) => {
    const i = q.issue(id), ids = visibleIds.filter(x => x !== id), k = beforeId ? ids.indexOf(beforeId) : ids.length;
    const a = q.issue(ids[k - 1])?.order, b = q.issue(ids[k])?.order;
    i.order = a == null && b == null ? i.order : a == null ? b - 1 : b == null ? a + 1 : (a + b) / 2;
  };

  /* ---------- Automation engine ---------- */
  NX.AUTO = {
    triggers: {
      status: { name: 'Issue status changes', icon: 'refresh-cw', opt: true }, created: { name: 'Issue is created', icon: 'plus' }, priority: { name: 'Priority changes', icon: 'flag' },
      assignee: { name: 'Assignee changes', icon: 'user-check' }, comment: { name: 'Comment is added', icon: 'message-square' }, overdue: { name: 'Due date passes', icon: 'clock' }
    },
    fields: {
      priority: { name: 'Priority', opts: () => NX.list(NX.PRIORITY) }, status: { name: 'Status', opts: () => NX.list(NX.STATUS) }, type: { name: 'Issue type', opts: () => NX.list(NX.TYPE) },
      project: { name: 'Project', opts: () => db.projects }, assignee: { name: 'Assignee', opts: () => db.users }, label: { name: 'Label', opts: () => db.labels.map(l => ({ id: l, name: l })) }
    },
    actions: {
      notify: { name: 'Notify', icon: 'bell', opts: () => [{ id: 'lead', name: t('Project manager') }, { id: 'assignee', name: t('Assignee') }, { id: 'reporter', name: t('Reporter') }, ...db.users] },
      assign: { name: 'Assign to', icon: 'user-plus', opts: () => [{ id: 'lead', name: t('Project manager') }, ...db.users] },
      priority: { name: 'Set priority to', icon: 'flag', opts: () => NX.list(NX.PRIORITY) }, status: { name: 'Move to', icon: 'arrow-right', opts: () => NX.list(NX.STATUS) },
      label: { name: 'Add label', icon: 'tag', opts: () => db.labels.map(l => ({ id: l, name: l })) }, sprint: { name: 'Schedule in', icon: 'calendar', opts: () => [{ id: 'active', name: t('Active sprint') }, { id: 'none', name: t('Backlog') }] },
      comment: { name: 'Add comment', icon: 'message-square', text: true }
    }
  };
  NX.local(NX.AUTO);
  const fieldOf = (i, f) => f === 'label' ? i.labels : [i[f]];
  NX.ruleMatches = (r, i) => r.conditions.every(c => fieldOf(i, c.field).includes(c.value) === (c.op === 'is'));
  const resolveUser = (v, i) => v === 'lead' ? q.project(i.project)?.lead : v === 'assignee' ? i.assignee : v === 'reporter' ? i.reporter : v;
  function applyRule(r, i) {
    const did = [];
    r.actions.forEach(a => {
      const set = patch => NX.updateIssue(i.id, patch, { by: 'automation' });
      if (a.type === 'notify') { const u = resolveUser(a.value, i); if (u) { if (db.settings.notify.automation) db.notifs.unshift({ id: NX.uid('n'), user: u, type: 'automation', issue: i.id, by: 'automation', text: `Rule: ${r.name}`, at: Date.now(), read: false }); did.push(`Notified ${q.user(u)?.name}`); } }
      if (a.type === 'assign') { const u = resolveUser(a.value, i); set({ assignee: u }); did.push(`Assigned to ${q.user(u)?.name}`); }
      if (a.type === 'priority') { set({ priority: a.value }); did.push(`Priority set to ${NX.PRIORITY[a.value].en}`); }
      if (a.type === 'status') { set({ status: a.value }); did.push(`Moved to ${NX.STATUS[a.value].en}`); }
      if (a.type === 'label') { if (!i.labels.includes(a.value)) set({ labels: [...i.labels, a.value] }); did.push(`Label ${a.value} added`); }
      if (a.type === 'sprint') { const s = a.value === 'active' ? q.active()?.id || null : null; set({ sprint: s }); did.push(s ? `Scheduled in ${q.sprint(s).name}` : 'Moved to backlog'); }
      if (a.type === 'comment') { NX.addComment(i.id, a.value, 'automation'); did.push('Comment added'); }
    });
    r.runs++; r.lastRun = Date.now();
    r.log.unshift({ at: Date.now(), issue: i.id, did }); r.log = r.log.slice(0, 20);
    return did;
  }
  function runRules(type, i, x) {
    db.rules.filter(r => r.enabled && r.trigger.type === type && (!r.trigger.to || r.trigger.to === x.to) && NX.ruleMatches(r, i)).forEach(r => {
      const did = applyRule(r, i);
      setTimeout(() => NX.toast(`${i.key}: ${did.map(NX.say).join(', ')}`, { icon: 'zap' }), 0);
    });
  }
  /* Due-date rules run once per issue and due date, when the app opens */
  NX.runOverdue = () => {
    const rules = db.rules.filter(r => r.enabled && r.trigger.type === 'overdue');
    const hits = rules.flatMap(r => q.work().filter(i => q.late(i) && NX.ruleMatches(r, i) && !(r.seen || []).includes(i.id + i.due)).map(i => [r, i]));
    if (hits.length) NX.mutate(() => hits.forEach(([r, i]) => { (r.seen = r.seen || []).push(i.id + i.due); applyRule(r, i); }));
    return hits.length;
  };

  /* ---------- Lifecycle ---------- */
  NX.load = () => { if (R) { db = R.load(); return; } const d = read(KEY); db = d && d.version === 1 && Array.isArray(d.issues) ? d : NX.seed(); save(); };
  NX.reset = () => { if (R) { const d = NX.seed(); d.settings.workspace = db.settings.workspace; return R.replace(d); } db = NX.seed(); undoStack = []; save(); listeners.forEach(f => f()); };
  NX.importDb = d => {
    const ok = d && d.version === 1 && ['users', 'projects', 'sprints', 'issues', 'rules', 'notifs', 'log', 'labels'].every(k => Array.isArray(d[k])) && d.settings && d.users.some(u => u.id === d.me);
    if (!ok) return false;
    if (R) return R.replace(d);
    db = d; save(); listeners.forEach(f => f()); return true;
  };
  /* Another tab saved: adopt its state instead of overwriting it later */
  addEventListener('storage', e => { if (!R && e.key === KEY && e.newValue) { db = read(KEY); listeners.forEach(f => f()); } });
})();
