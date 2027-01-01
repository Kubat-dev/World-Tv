/* NEXUS core: namespace, safe templating, dates, text and maths helpers. No DOM writes here. */
window.NX = window.NX || {};
(() => {
  /* ---------- Safe HTML templating: every interpolation is escaped unless it is itself html`` ---------- */
  class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const part = v => v == null || v === false || v === true ? '' : v instanceof Raw ? v.s : Array.isArray(v) ? v.map(part).join('') : esc(v);
  NX.html = (s, ...v) => { const c = NX.compile(s); return new Raw(c ? c.reduce((a, x, i) => a + (i % 2 ? part(v[x]) : x), '') : s.reduce((a, x, i) => a + x + (i < v.length ? part(v[i]) : ''), '')); };
  NX.raw = s => new Raw(s);
  NX.esc = esc;
  const html = NX.html, t = NX.t;

  NX.icon = (name, cls = '') => new Raw(`<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${NX.ICONS[name] || ''}</svg>`);

  /* ---------- Ids, text ---------- */
  let n = 0;
  NX.uid = (p = 'x') => p + Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 6);
  /* Case- and diacritic-insensitive key, so "siparis" finds "Sipariş" and "ISTANBUL" finds "İstanbul" */
  NX.fold = s => String(s ?? '').replace(/[İIı]/g, 'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  NX.sum = (a, f = x => x) => a.reduce((t, x) => t + (f(x) || 0), 0);
  NX.by = (a, f) => a.reduce((m, x) => { const k = f(x); (m[k] = m[k] || []).push(x); return m; }, {});
  NX.pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  NX.clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  NX.debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };

  /* ---------- Dates: calendar days are local 'YYYY-MM-DD' strings, events are epoch ms ---------- */
  const D = NX.date = {
    DAY: 864e5,
    iso: d => { d = new Date(d); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
    parse: s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); },
    today: () => D.iso(Date.now()),
    add: (s, k) => { const d = D.parse(s); d.setDate(d.getDate() + k); return D.iso(d); },
    diff: (a, b) => Math.round((D.parse(b) - D.parse(a)) / D.DAY),
    monday: s => D.add(s, -((D.parse(s).getDay() + 6) % 7)),
    endOf: s => D.parse(D.add(s, 1)).getTime() - 1,
    fmt: (s, o = { day: 'numeric', month: 'short' }) => s ? D.parse(s).toLocaleDateString(NX.locale(), o) : '',
    long: s => D.fmt(s, { day: 'numeric', month: 'short', year: 'numeric' }),
    range: (a, b) => `${D.fmt(a)} – ${D.fmt(b)}`,
    days: (a, b) => { const r = []; for (let d = a; d <= b; d = D.add(d, 1)) r.push(d); return r; },
    stamp: at => new Date(at).toLocaleString(NX.locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
    ago: at => {
      const m = Math.round((Date.now() - at) / 6e4);
      if (m < 1) return t('just now');
      if (m < 60) return t`${m}m ago`;
      if (m < 1440) return t`${Math.round(m / 60)}h ago`;
      return m < 1440 * 7 ? t`${Math.round(m / 1440)}d ago` : D.fmt(D.iso(at));
    },
    rel: s => { const k = D.diff(D.today(), s); return k === 0 ? t('today') : k === 1 ? t('tomorrow') : k === -1 ? t('yesterday') : k > 0 ? t`in ${k} days` : t`${-k} days ago`; },
    due: s => {
      const k = D.diff(D.today(), s);
      return k === 0 ? t('Today') : k === 1 ? t('Tomorrow') : k === -1 ? t('Yesterday') : k < 0 ? t`${-k}d overdue` : D.fmt(s);
    }
  };

  /* ---------- Domain vocabulary ---------- */
  const list = (o) => Object.entries(o).map(([id, v]) => ({ id, ...v }));
  NX.STATUS = {
    backlog: { name: 'Backlog', color: '#94A3B8', icon: 'circle-dashed' },
    todo: { name: 'To Do', color: '#64748B', icon: 'circle' },
    progress: { name: 'In Progress', color: '#6366F1', icon: 'circle-dot' },
    review: { name: 'In Review', color: '#D97706', icon: 'git-pull-request' },
    testing: { name: 'Testing', color: '#8B5CF6', icon: 'flask-conical' },
    done: { name: 'Done', color: '#10B981', icon: 'circle-check' }
  };
  NX.PRIORITY = {
    critical: { name: 'Critical', color: '#EF4444', icon: 'chevrons-up', rank: 0 },
    high: { name: 'High', color: '#F59E0B', icon: 'arrow-up', rank: 1 },
    medium: { name: 'Medium', color: '#6366F1', icon: 'equal', rank: 2 },
    low: { name: 'Low', color: '#94A3B8', icon: 'arrow-down', rank: 3 }
  };
  NX.TYPE = {
    epic: { name: 'Epic', color: '#8B5CF6', icon: 'zap' },
    story: { name: 'Story', color: '#0D9488', icon: 'bookmark' },
    task: { name: 'Task', color: '#0284C7', icon: 'square-check-big' },
    bug: { name: 'Bug', color: '#EF4444', icon: 'bug' },
    improvement: { name: 'Improvement', color: '#6366F1', icon: 'sparkles' }
  };
  NX.HEALTH = {
    done: { name: 'Completed', color: '#10B981', icon: 'circle-check' },
    good: { name: 'On track', color: '#10B981', icon: 'circle-check' },
    risk: { name: 'At risk', color: '#F59E0B', icon: 'triangle-alert' },
    off: { name: 'Off track', color: '#EF4444', icon: 'flag' }
  };
  NX.DUE = { overdue: { name: 'Overdue' }, today: { name: 'Due today' }, week: { name: 'Next 7 days' }, later: { name: 'Later' }, none: { name: 'No due date' } };
  /* Categorical chart order, checked for colour-vision separation on both surfaces */
  NX.CAT = ['#6366F1', '#0D9488', '#B45309', '#0284C7', '#DB2777'];
  NX.LINKS = { blocks: { name: 'Blocks', inv: 'Is blocked by' }, relates: { name: 'Relates to', inv: 'Relates to' }, duplicates: { name: 'Duplicates', inv: 'Is duplicated by' } };
  NX.list = list;
  [NX.STATUS, NX.PRIORITY, NX.TYPE, NX.HEALTH, NX.DUE, NX.LINKS].forEach(NX.local);

  /* ---------- Registries ---------- */
  NX.views = {};
  NX.actions = {};
  NX.drops = {};
  NX.on = (name, fn) => { NX.actions[name] = fn; };

  /* ---------- Small shared atoms ---------- */
  NX.ui = {
    avatar: (u, size = 'm') => {
      u = typeof u === 'string' ? NX.q.user(u) : u;
      if (!u) return html`<span class="av av-${size} av-none" title="Unassigned">${NX.icon('user-plus')}</span>`;
      const ini = u.name.split(' ').map(w => w[0]).join('').slice(0, 2);
      return html`<span class="av av-${size}" style="--c:${u.color}" title="${u.name}">${ini}</span>`;
    },
    status: s => html`<span class="pill" style="--c:${NX.STATUS[s].color}">${NX.icon(NX.STATUS[s].icon)}${NX.STATUS[s].name}</span>`,
    priority: (p, label = true) => html`<span class="prio" style="--c:${NX.PRIORITY[p].color}" title="${NX.PRIORITY[p].name} priority">${NX.icon(NX.PRIORITY[p].icon)}${label && NX.PRIORITY[p].name}</span>`,
    type: (k, label = false) => html`<span class="type" style="--c:${NX.TYPE[k].color}" title="${NX.TYPE[k].name}">${NX.icon(NX.TYPE[k].icon)}${label && NX.TYPE[k].name}</span>`,
    health: k => html`<span class="pill" style="--c:${NX.HEALTH[k].color}">${NX.icon(NX.HEALTH[k].icon)}${NX.HEALTH[k].name}</span>`,
    tag: l => html`<span class="tag">${l}</span>`,
    bar: (v, color = 'var(--primary)', label = t('Progress')) => html`<span class="bar" role="progressbar" aria-label="${label}" aria-valuenow="${Math.round(v)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${NX.clamp(v, 0, 100)}%;background:${color}"></i></span>`,
    due: (i) => {
      if (!i.due) return html`<span class="muted">–</span>`;
      const late = i.status !== 'done' && i.due < D.today(), soon = i.status !== 'done' && !late && D.diff(D.today(), i.due) <= 2;
      return html`<span class="due ${late ? 'late' : soon ? 'soon' : ''}" title="Due ${D.long(i.due)}">${NX.icon(late ? 'triangle-alert' : 'calendar')}${i.status === 'done' ? D.fmt(i.due) : D.due(i.due)}</span>`;
    },
    key: i => html`<span class="key">${i.key}</span>`,
    proj: p => html`<span class="proj"><i style="background:${p.color}"></i>${p.name}</span>`,
    empty: (icon, title, text, action) => html`<div class="empty">${NX.icon(icon)}<h3>${title}</h3><p>${text}</p>${action}</div>`,
    btn: (label, act, { icon, kind = '', data = {}, title, disabled } = {}) => html`<button type="button" class="btn ${kind}" data-act="${act}" ${NX.attrs(data)} ${title && html`title="${title}" aria-label="${title}"`} ${disabled && NX.raw('disabled')}>${icon && NX.icon(icon)}${label && html`<span>${label}</span>`}</button>`,
    iconBtn: (icon, act, title, data = {}, cls = '') => html`<button type="button" class="ib ${cls}" data-act="${act}" ${NX.attrs(data)} title="${title}" aria-label="${title}">${NX.icon(icon)}</button>`,
    seg: (act, cur, opts) => html`<div class="seg" role="group">${opts.map(([v, l, ic]) => html`<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${String(v === cur)}" title="${l}">${ic && NX.icon(ic)}<span>${l}</span></button>`)}</div>`,
    tabs: (act, cur, opts) => html`<div class="tabs" role="tablist">${opts.map(([v, l, c]) => html`<button type="button" role="tab" data-act="${act}" data-v="${v}" aria-selected="${String(v === cur)}">${l}${c != null && html`<b>${c}</b>`}</button>`)}</div>`,
    card: (title, body, { sub, tools, cls = '' } = {}) => html`<section class="card ${cls}"><header><div><h2>${title}</h2>${sub && html`<p>${sub}</p>`}</div>${tools && html`<div class="tools">${tools}</div>`}</header>${body}</section>`,
    head: (title, sub, tools) => html`<div class="head"><div><h1>${title}</h1>${sub && html`<p>${sub}</p>`}</div><div class="tools">${tools}</div></div>`,
    pager: (act, page, pages, total, size) => html`<div class="pager"><span>${total ? t`${(page - 1) * size + 1}–${Math.min(total, page * size)} of ${total}` : t('No results')}</span><div>${NX.ui.iconBtn('chevron-left', act, t('Previous page'), { v: Math.max(1, page - 1) })}${Array.from({ length: pages }, (_, i) => i + 1).filter(p => p === 1 || p === pages || Math.abs(p - page) < 2).map((p, i, a) => html`${i > 0 && p - a[i - 1] > 1 && html`<i>…</i>`}<button type="button" data-act="${act}" data-v="${p}" ${p === page && NX.raw('aria-current="page"')}>${p}</button>`)}${NX.ui.iconBtn('chevron-right', act, t('Next page'), { v: Math.min(pages, page + 1) })}</div></div>`
  };
  NX.attrs = o => new Raw(Object.entries(o).filter(([, v]) => v != null).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' '));
})();
