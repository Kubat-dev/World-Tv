/* NEXUS automation: visual WHEN / IF / THEN builder on top of the rule engine in store.js. */
(() => {
  const { t, html, icon, ui, on, q } = NX, D = NX.date, A = NX.AUTO;
  let draft = null, err = {};
  const nameOf = (opts, id) => opts.find(o => o.id === id)?.name || id || '…';
  const tText = x => x.to ? t`${A.triggers[x.type].name} to ${NX.STATUS[x.to].name}` : A.triggers[x.type].name;
  const cText = c => `${A.fields[c.field].name} ${c.op === 'is' ? '=' : '≠'} ${nameOf(A.fields[c.field].opts(), c.value)}`;
  const aText = a => A.actions[a.type].text ? `${A.actions[a.type].name}: “${a.value}”` : t`${A.actions[a.type].name}: ${nameOf(A.actions[a.type].opts(), a.value)}`;
  const TEMPLATES = [
    ['Close the loop with reporters', 'When an issue is done, tell the person who raised it', { trigger: { type: 'status', to: 'done' }, conditions: [], actions: [{ type: 'notify', value: 'reporter' }] }],
    ['Send new bugs to the project manager', 'New bugs are assigned for triage straight away', { trigger: { type: 'created' }, conditions: [{ field: 'type', op: 'is', value: 'bug' }], actions: [{ type: 'assign', value: 'lead' }] }],
    ['Flag overdue critical work', 'Notify the assignee once a critical issue passes its due date', { trigger: { type: 'overdue' }, conditions: [{ field: 'priority', op: 'is', value: 'critical' }], actions: [{ type: 'notify', value: 'assignee' }] }]
  ];
  const blank = () => ({ id: null, name: '', trigger: { type: 'status', to: '' }, conditions: [{ field: 'priority', op: 'is', value: 'high' }], actions: [{ type: 'notify', value: 'lead' }], enabled: true });
  const sel = (act, d, opts, cur, label) => html`<select id="${`au-${act}-${d.n ?? 0}`}" data-change="${act}" ${NX.attrs(d)} aria-label="${label}">${opts.map(o => html`<option value="${o.id}" ${o.id === cur && NX.raw('selected')}>${o.name}</option>`)}</select>`;

  const builder = () => {
    const r = draft, T = A.triggers[r.trigger.type], hits = q.work().filter(i => NX.ruleMatches(r, i)).length;
    return html`<section class="card build"><header><div><h2>${r.id ? t('Edit rule') : t('New rule')}</h2><p>Choose what starts the rule, when it applies and what it does.</p></div>${ui.iconBtn('x', 'rule-cancel', t('Close builder'))}</header>
      <div class="field"><label for="au-name">Rule name<em>*</em></label><input id="au-name" data-input="rule-name" value="${r.name}" placeholder="e.g. Notify project manager on high-priority changes" aria-invalid="${String(!!err.name)}"><p class="err ${err.name ? 'on' : ''}">${err.name}</p></div>
      <div class="flow">
        <div class="step when"><span class="st-tag">When</span><div class="st-box">${icon(T.icon)}<div class="st-row">${sel('rule-trig', {}, Object.entries(A.triggers).map(([id, x]) => ({ id, name: x.name })), r.trigger.type, t('Trigger'))}${T.opt && sel('rule-to', {}, [{ id: '', name: t('to any status') }, ...NX.list(NX.STATUS).map(s => ({ id: s.id, name: t`to ${s.name}` }))], r.trigger.to || '', t('Target status'))}</div></div></div>
        <div class="step if"><span class="st-tag">If</span><div class="st-col">${r.conditions.map((c, n) => html`<div class="st-box">${icon('filter')}<div class="st-row">${n > 0 && html`<span class="and">and</span>`}${sel('rule-c', { n, p: 'field' }, Object.entries(A.fields).map(([id, f]) => ({ id, name: f.name })), c.field, t('Field'))}${sel('rule-c-op', { n, p: 'op' }, [{ id: 'is', name: t('is') }, { id: 'not', name: t('is not') }], c.op, t('Comparison'))}${sel('rule-c-val', { n, p: 'value' }, A.fields[c.field].opts(), c.value, t('Value'))}</div>${ui.iconBtn('x', 'rule-c-del', t('Remove condition'), { n }, 'xs')}</div>`)}${!r.conditions.length && html`<p class="muted">No conditions: the rule applies to every issue.</p>`}${ui.btn(t('Add condition'), 'rule-c-add', { icon: 'plus', kind: 'sm ghost' })}</div></div>
        <div class="step then"><span class="st-tag">Then</span><div class="st-col">${r.actions.map((a, n) => html`<div class="st-box">${icon(A.actions[a.type].icon)}<div class="st-row">${n > 0 && html`<span class="and">and</span>`}${sel('rule-a', { n, p: 'type' }, Object.entries(A.actions).map(([id, x]) => ({ id, name: x.name })), a.type, t('Action'))}${A.actions[a.type].text ? html`<input id="au-txt-${n}" data-change="rule-a-val" data-n="${n}" value="${a.value}" placeholder="Comment text" aria-label="Comment text">` : sel('rule-a-val', { n }, A.actions[a.type].opts(), a.value, t('Action value'))}</div>${r.actions.length > 1 && ui.iconBtn('x', 'rule-a-del', t('Remove action'), { n }, 'xs')}</div>`)}${err.actions && html`<p class="err on">${err.actions}</p>`}${ui.btn(t('Add action'), 'rule-a-add', { icon: 'plus', kind: 'sm ghost' })}</div></div>
      </div>
      <p class="note">${icon('info')}<span>${hits === 1 ? t('1 current issue meets these conditions.') : t`${hits} current issues meet these conditions.`} The rule runs the next time the trigger happens to one of them.</span></p>
      <div class="row end"><button type="button" class="btn" data-act="rule-cancel">Cancel</button><button type="button" class="btn primary" data-act="rule-save">${r.id ? t('Save rule') : t('Create rule')}</button></div></section>`;
  };
  const card = r => html`<article class="card rule ${r.enabled ? '' : 'off'}"><header><div><h2>${t(r.name)}</h2><p>${r.runs ? t`Ran ${NX.plural(r.runs, 'time')}, last ${D.ago(r.lastRun)}` : t('Has not run yet')}</p></div><div class="tools"><label class="switch" title="${r.enabled ? t('Turn off') : t('Turn on')}"><input type="checkbox" role="switch" data-change="rule-toggle" data-id="${r.id}" ${r.enabled && NX.raw('checked')} aria-label="Enable ${t(r.name)}"><i></i></label>${ui.iconBtn('ellipsis', 'rule-menu', t`Actions for ${t(r.name)}`, { id: r.id })}</div></header>
    <div class="chain"><span class="c-when"><b>When</b>${tText(r.trigger)}</span>${r.conditions.map(c => html`<span class="c-if"><b>If</b>${cText(c)}</span>`)}${r.actions.map(a => html`<span class="c-then"><b>Then</b>${aText(a)}</span>`)}</div>
    ${r.log.length > 0 && html`<details><summary>Run history</summary><ul>${r.log.slice(0, 8).map(l => { const i = q.issue(l.issue); return html`<li>${i ? html`<button type="button" class="link" data-act="open-issue" data-id="${i.id}">${i.key}</button>` : t('Deleted issue')} ${l.did.map(NX.say).join(', ')}<time>${D.ago(l.at)}</time></li>`; })}</ul></details>`}</article>`;
  NX.views.automation = {
    title: 'Automation',
    render: () => {
      const rs = q.db.rules, f = NX.tab('rf', 'all'), l = rs.filter(r => f === 'all' || r.enabled === (f === 'on'));
      return html`${ui.head(t('Automation'), t`${NX.plural(rs.filter(r => r.enabled).length, 'rule')} active, ${NX.plural(NX.sum(rs, r => r.runs), 'run')} so far. Rules act on real changes in this workspace.`, ui.btn(t('New rule'), 'rule-new', { icon: 'plus', kind: 'primary' }))}
      ${draft && builder()}
      <div class="filters">${ui.seg('rf', f, [['all', t('All')], ['on', t('Active')], ['off', t('Inactive')]])}</div>
      <div class="rules">${l.map(card)}${!l.length && ui.empty('zap', t('No rules here'), t('Create a rule or start from a template below.'))}</div>
      <h3 class="gh">Start from a template</h3><div class="tmpl">${TEMPLATES.map(([n, d], k) => html`<button type="button" class="card" data-act="rule-tmpl" data-n="${k}">${icon('sparkles')}<b>${t(n)}</b><span>${t(d)}</span></button>`)}</div>`;
    }
  };
  const open = d => { draft = structuredClone(d); err = {}; NX.render(); NX.$('#view').scrollTop = 0; NX.$('#au-name')?.focus(); };
  const re = f => (el) => { f(el, el.dataset.n); NX.render(); };
  on('rf', el => { NX.setTab('rf', el.dataset.v); NX.render(); });
  on('rule-new', () => open(blank()));
  on('rule-tmpl', el => { const x = TEMPLATES[el.dataset.n]; open({ ...blank(), ...structuredClone(x[2]), name: t(x[0]) }); });
  on('rule-cancel', () => { draft = null; NX.render(); });
  on('rule-name', el => { draft.name = el.value; if (err.name) { err.name = ''; NX.render(); } });
  on('rule-trig', re(el => { draft.trigger = { type: el.value, to: '' }; }));
  on('rule-to', re(el => { draft.trigger.to = el.value; }));
  const setC = re((el, n) => { const c = draft.conditions[n]; c[el.dataset.p] = el.value; if (el.dataset.p === 'field') c.value = A.fields[el.value].opts()[0]?.id; });
  for (const k of ['rule-c', 'rule-c-op', 'rule-c-val']) on(k, setC);
  on('rule-c-add', re(() => draft.conditions.push({ field: 'priority', op: 'is', value: 'high' })));
  on('rule-c-del', re((_, n) => draft.conditions.splice(n, 1)));
  on('rule-a', re((el, n) => { draft.actions[n] = { type: el.value, value: A.actions[el.value].text ? '' : A.actions[el.value].opts()[0]?.id }; }));
  on('rule-a-val', re((el, n) => { draft.actions[n].value = el.value.trim(); err.actions = ''; }));
  on('rule-a-add', re(() => draft.actions.push({ type: 'label', value: q.db.labels[0] })));
  on('rule-a-del', re((_, n) => draft.actions.splice(n, 1)));
  on('rule-save', () => {
    err = {}; draft.name = draft.name.trim();
    if (draft.name.length < 3) err.name = t('Give the rule a name of at least 3 characters');
    else if (q.db.rules.some(r => r.id !== draft.id && r.name === draft.name)) err.name = t('Another rule already has this name');
    if (draft.actions.some(a => !a.value)) err.actions = t('Every action needs a value');
    if (err.name || err.actions) { NX.render(); if (err.name) NX.$('#au-name').focus(); return; }
    const d = draft; draft = null;
    NX.mutate(db => { if (d.id) { const r = db.rules.find(x => x.id === d.id); Object.assign(r, d, { runs: r.runs, lastRun: r.lastRun, log: r.log }); } else db.rules.unshift({ ...d, id: NX.uid('r'), runs: 0, lastRun: null, log: [], created: Date.now() }); NX.log(`${d.id ? 'updated' : 'created'} automation rule ${d.name}`); });
    NX.toast(d.id ? t('Rule saved') : t('Rule created and active'));
    NX.runOverdue();
  });
  on('rule-toggle', el => { const r = q.db.rules.find(x => x.id === el.dataset.id); NX.mutate(() => { r.enabled = el.checked; NX.log(`turned ${r.enabled ? 'on' : 'off'} automation rule ${r.name}`); }); NX.toast(r.enabled ? t('Rule turned on') : t('Rule turned off')); if (r.enabled) NX.runOverdue(); });
  on('rule-menu', el => { const r = q.db.rules.find(x => x.id === el.dataset.id); NX.menu(el, { items: [{ label: t('Edit'), icon: 'pencil', run: () => open({ ...r, name: t(r.name) }) }, { label: t('Duplicate'), icon: 'copy', run: () => open({ ...r, id: null, name: t`${t(r.name)} copy` }) }, { label: t('Delete'), icon: 'trash-2', danger: true, run: () => NX.mutate(db => { db.rules = db.rules.filter(x => x.id !== r.id); }, { undo: t('Rule deleted') }) }] }); });
})();
