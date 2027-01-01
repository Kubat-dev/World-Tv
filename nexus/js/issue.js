/* NEXUS issues: detail panel, create and edit form, context menu, issue rows reused across views. */
(() => {
  const { t, html, icon, ui, on, q, $, $$ } = NX, D = NX.date;
  const dr = NX.drawer = { id: null, tab: 'all', full: false, edit: false };

  NX.openIssue = (id) => { if (!q.issue(id)) return; if (dr.id !== id) { dr.edit = false; } dr.opener = dr.id ? dr.opener : document.activeElement; dr.id = id; NX.renderDrawer(); if (dr.id === id) $('#drawer').scrollTop = 0; $('#drawer')?.focus({ preventScroll: true }); };
  NX.closeIssue = () => { if (!dr.id) return false; const id = dr.id; dr.id = null; dr.edit = false; NX.renderDrawer(); const b = $(`#view [data-act="open-issue"][data-id="${id}"]`); (b || dr.opener)?.focus?.({ preventScroll: true }); return true; };
  on('open-issue', el => NX.openIssue(el.dataset.id));
  on('close-issue', NX.closeIssue);

  const edit = (i, field, body, cls = '') => html`<button type="button" class="val ${cls}" data-act="edit-field" data-id="${i.id}" data-field="${field}">${body}</button>`;
  const none = x => html`<span class="muted">${x}</span>`;
  const size = b => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(0) + ' KB' : (b / 1048576).toFixed(1) + ' MB';

  const prose = text => {
    const out = [], lines = text.split('\n'); let ul = [];
    const flush = () => { if (ul.length) out.push(html`<ul>${ul.map(x => html`<li>${x}</li>`)}</ul>`); ul = []; };
    lines.forEach((l, k) => { if (l.startsWith('- ')) return ul.push(l.slice(2)); flush(); if (l.trim()) out.push(lines[k + 1]?.startsWith('- ') ? html`<h4>${l}</h4>` : html`<p>${l}</p>`); });
    flush(); return out;
  };
  const mention = text => { const names = q.db.users.map(u => '@' + u.name); return text.split(new RegExp(`(${names.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`)).map(p => names.includes(p) ? html`<mark>${p}</mark>` : p); };
  const who = by => q.isAuto(by) ? t('Automation') : q.user(by)?.name || t('Former member');
  const whoAv = (by, s) => q.isAuto(by) ? html`<span class="av av-${s} av-bot">${icon('zap')}</span>` : ui.avatar(by, s);
  NX.who = who; NX.whoAv = whoAv;
  /* One sentence per history entry, used by the panel and the activity log */
  NX.describe = h => h.field === 'created' ? t('created this issue') : h.field === 'desc' ? t('updated the description') : h.field === 'subtasks' || h.field === 'files' || h.field === 'links' ? NX.say(h.to) : html`changed ${NX.lower(NX.fieldName(h.field))} from <s>${NX.fieldValue(h.field, h.from)}</s> to <b>${NX.fieldValue(h.field, h.to)}</b>`;

  const timeline = i => {
    const all = [...(dr.tab !== 'history' ? i.comments.map(c => ({ at: c.at, c })) : []), ...(dr.tab !== 'comments' ? i.history.map(h => ({ at: h.at, h })) : [])].sort((a, b) => b.at - a.at);
    return all.length ? html`<ol class="tl">${all.map(x => x.c
      ? html`<li class="cm">${whoAv(x.c.by, 's')}<div><p><b>${who(x.c.by)}</b><time title="${D.stamp(x.at)}">${D.ago(x.at)}</time>${x.c.by === q.db.me && ui.iconBtn('trash-2', 'comment-del', t('Delete comment'), { id: i.id, c: x.c.id })}</p><div class="bubble">${mention(x.c.text)}</div></div></li>`
      : html`<li>${whoAv(x.h.by, 's')}<div><p><b>${who(x.h.by)}</b> ${NX.describe(x.h)}<time title="${D.stamp(x.at)}">${D.ago(x.at)}</time></p></div></li>`)}</ol>` : html`<p class="muted pad">No comments yet. Start the conversation above.</p>`;
  };

  NX.renderDrawer = () => {
    const el = $('#drawer'), i = dr.id && q.issue(dr.id);
    if (!i) { dr.id = null; el.hidden = true; el.innerHTML = ''; el.dataset.id = ''; document.body.classList.remove('has-drawer'); return; }
    const p = q.project(i.project), par = i.parent && q.issue(i.parent), kids = i.type === 'epic' ? q.children(i.id) : [], sd = i.subtasks.filter(s => s.done).length;
    const inv = q.db.issues.flatMap(x => x.links.filter(l => l.to === i.id).map(l => ({ type: l.type, inv: true, x })));
    const links = [...i.links.map(l => ({ type: l.type, x: q.issue(l.to) })).filter(l => l.x), ...inv], block = q.blockers(i), watch = i.watchers.includes(q.db.me);
    const fresh = el.dataset.id !== i.id;
    el.dataset.id = i.id; el.hidden = false; el.classList.toggle('full', dr.full); el.classList.toggle('enter', fresh && !document.body.classList.contains('has-drawer')); document.body.classList.add('has-drawer');
    el.setAttribute('aria-label', `${i.key} ${i.title}`);
    const top = el.scrollTop;
    NX.paint(el, html`
      <header class="dr-head">${ui.type(i.type, true)}<button type="button" class="key link" data-act="issue-link" data-id="${i.id}" title="Copy link to this issue">${i.key}${icon('link')}</button><span class="grow"></span>
        ${ui.iconBtn(watch ? 'eye' : 'eye-off', 'issue-watch', watch ? t('Stop watching') : t('Watch for updates'), { id: i.id }, watch ? 'on' : '')}${ui.iconBtn('pencil', 'issue-edit', t('Edit all fields'), { id: i.id })}${ui.iconBtn('ellipsis', 'issue-menu', t('More actions'), { id: i.id })}${ui.iconBtn(dr.full ? 'minimize-2' : 'maximize-2', 'issue-full', dr.full ? t('Dock to side') : t('Expand'), {}, 'desk')}${ui.iconBtn('x', 'close-issue', t('Close panel'))}</header>
      <div class="dr-body"><div class="dr-main">
        <textarea class="dr-title" id="dr-title" data-change="issue-title" data-id="${i.id}" rows="1" aria-label="Summary" maxlength="160">${i.title}</textarea>
        ${block.length > 0 && i.status !== 'done' && html`<div class="note warn">${icon('lock')}<span>Blocked by ${block.map((b, k) => html`${k > 0 && ', '}<button type="button" class="link" data-act="open-issue" data-id="${b.id}">${b.key}</button>`)}</span></div>`}
        <section><h3>Description ${!dr.edit && ui.btn(t('Edit'), 'desc-edit', { icon: 'pencil', kind: 'sm ghost' })}</h3>
          ${dr.edit ? html`<textarea id="dr-desc" class="ta" rows="9" aria-label="Description">${i.desc}</textarea><div class="row end"><button type="button" class="btn sm" data-act="desc-cancel">Cancel</button><button type="button" class="btn sm primary" data-act="desc-save" data-id="${i.id}">Save</button></div>` : i.desc ? html`<div class="prose">${prose(i.desc)}</div>` : html`<button type="button" class="val muted" data-act="desc-edit">Add a description</button>`}</section>
        ${i.type === 'epic' ? html`<section><h3>Child issues <small>${kids.filter(q.done).length} of ${kids.length} done</small></h3>${ui.bar(NX.pct(kids.filter(q.done).length, kids.length), '#10B981')}<div class="minis">${kids.map(NX.miniRow)}</div></section>`
        : html`<section><h3>Subtasks ${i.subtasks.length > 0 && html`<small>${sd} of ${i.subtasks.length} done</small>`}</h3>${i.subtasks.length > 0 && ui.bar(NX.pct(sd, i.subtasks.length), '#10B981', t('Subtask progress'))}
          <ul class="subs">${i.subtasks.map(s => html`<li><label><input type="checkbox" data-change="sub-toggle" data-id="${i.id}" data-s="${s.id}" ${s.done && NX.raw('checked')}><span>${s.title}</span></label>${ui.iconBtn('x', 'sub-del', t('Remove subtask'), { id: i.id, s: s.id })}</li>`)}</ul>
          <form class="inline" data-submit="sub-add" data-id="${i.id}"><input id="sub-new" data-draft="${i.id}" placeholder="Add a subtask" aria-label="New subtask" maxlength="120"><button class="btn sm" type="submit">Add</button></form></section>`}
        <section><h3>Linked issues ${ui.btn(t('Link'), 'link-add', { icon: 'plus', kind: 'sm ghost', data: { id: i.id } })}</h3>${links.length ? html`<div class="minis">${links.map(l => html`<div class="lk"><small>${l.inv ? NX.LINKS[l.type].inv : NX.LINKS[l.type].name}</small>${NX.miniRow(l.x)}${ui.iconBtn('x', 'link-del', t('Remove link'), { from: l.inv ? l.x.id : i.id, to: l.inv ? i.id : l.x.id, t: l.type })}</div>`)}</div>` : html`<p class="muted">No linked issues.</p>`}</section>
        <section><h3>Attachments <label class="btn sm ghost">${icon('paperclip')}<span>Attach</span><input type="file" multiple hidden data-change="file-add" data-id="${i.id}"></label></h3>${i.files.length ? html`<div class="files">${i.files.map(f => html`<div class="file">${f.data?.startsWith('data:image/') ? html`<img src="${f.data}" alt="">` : icon('file-text')}<button type="button" data-act="file-get" data-id="${i.id}" data-f="${f.id}" title="Download ${f.name}"><b>${f.name}</b><small>${size(f.size)}, ${who(f.by)}</small></button>${ui.iconBtn('trash-2', 'file-del', t('Remove attachment'), { id: i.id, f: f.id })}</div>`)}</div>` : html`<p class="muted">No files attached.</p>`}</section>
        <section><h3>Activity</h3>${ui.tabs('dr-tab', dr.tab, [['all', t('All')], ['comments', t('Comments'), i.comments.length], ['history', t('History'), i.history.length]])}
          ${dr.tab !== 'history' && html`<form class="compose" data-submit="comment-add" data-id="${i.id}">${ui.avatar(q.db.me, 'm')}<div><textarea id="cm-new" data-draft="${i.id}" rows="2" placeholder="Write a comment" aria-label="Write a comment"></textarea><div class="row"><button type="button" class="btn sm ghost" data-act="mention">${icon('user-plus')}<span>Mention</span></button><span class="grow"></span><button class="btn sm primary" type="submit">${icon('send')}<span>Comment</span></button></div></div></form>`}
          ${timeline(i)}</section>
      </div><aside class="dr-side"><dl>
        <dt>Status</dt><dd>${edit(i, 'status', ui.status(i.status))}</dd>
        <dt>Priority</dt><dd>${edit(i, 'priority', ui.priority(i.priority))}</dd>
        <dt>Assignee</dt><dd>${edit(i, 'assignee', html`${ui.avatar(i.assignee, 's')}<span>${i.assignee ? who(i.assignee) : t('Unassigned')}</span>`)}</dd>
        <dt>Reporter</dt><dd>${edit(i, 'reporter', html`${ui.avatar(i.reporter, 's')}<span>${who(i.reporter)}</span>`)}</dd>
        <dt>Issue type</dt><dd>${edit(i, 'type', ui.type(i.type, true))}</dd>
        <dt>Project</dt><dd><button type="button" class="val" data-act="go" data-to="project-${i.project}-overview">${ui.proj(p)}</button></dd>
        ${i.type !== 'epic' && html`<dt>Sprint</dt><dd>${edit(i, 'sprint', i.sprint ? q.sprint(i.sprint).name : none(t('Backlog')))}</dd><dt>Story points</dt><dd>${edit(i, 'points', i.points || none(t('Not estimated')))}</dd>
        <dt>Parent</dt><dd>${edit(i, 'parent', par ? html`${ui.type('epic')}<span>${par.title}</span>` : none(t('No parent')))}</dd>`}
        <dt>Start date</dt><dd>${edit(i, 'start', i.start ? D.long(i.start) : none(t('Set date')))}</dd>
        <dt>Due date</dt><dd>${edit(i, 'due', i.due ? html`${D.long(i.due)} ${q.late(i) && html`<span class="due late">${D.due(i.due)}</span>`}` : none(t('Set date')))}</dd>
        <dt>Components</dt><dd>${edit(i, 'components', i.components.length ? i.components.map(ui.tag) : none(t('None')), 'wrap')}</dd>
        <dt>Labels</dt><dd>${edit(i, 'labels', i.labels.length ? i.labels.map(ui.tag) : none(t('Add labels')), 'wrap')}</dd>
        <dt>Watchers</dt><dd class="stack-av">${i.watchers.map(u => ui.avatar(u, 's'))}</dd></dl>
        <p class="stamp">Created ${D.stamp(i.created)}<br>${i.resolved ? t`Resolved ${D.stamp(i.resolved)}` : t`Updated ${D.ago(Math.max(...i.history.map(h => h.at), ...i.comments.map(c => c.at)))}`}</p></aside></div>`);
    if (!fresh) el.scrollTop = top;
    fit($('#dr-title'));
  };
  const fit = el => { if (el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; } };
  document.addEventListener('input', e => { if (e.target.id === 'dr-title') fit(e.target); });
  document.addEventListener('keydown', e => {
    if (e.target.id === 'dr-title' && e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
    if (e.target.id === 'cm-new' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) e.target.form.requestSubmit();
  });

  NX.miniRow = i => html`<button type="button" class="mini" data-act="open-issue" data-id="${i.id}">${ui.type(i.type)}<span class="key">${i.key}</span><span class="t">${i.title}</span><i class="dot" style="background:${NX.STATUS[i.status].color}" title="${NX.STATUS[i.status].name}"></i>${ui.avatar(i.assignee, 's')}</button>`;

  /* ---------- Panel actions ---------- */
  const note = (i, field, to) => i.history.push({ id: NX.uid('h'), at: Date.now(), by: q.db.me, field, from: null, to });
  on('issue-title', el => { const v = el.value.trim(); if (v.length < 3) { NX.toast(t('Summary needs at least 3 characters'), { kind: 'warn' }); el.value = q.issue(el.dataset.id).title; return; } NX.updateIssue(el.dataset.id, { title: v }); });
  on('desc-edit', () => { dr.edit = true; NX.renderDrawer(); $('#dr-desc').focus(); });
  on('desc-cancel', () => { dr.edit = false; NX.renderDrawer(); });
  on('desc-save', el => { const v = $('#dr-desc').value.trim(); dr.edit = false; NX.mutate(() => NX.updateIssue(el.dataset.id, { desc: v })); });
  on('dr-tab', el => { dr.tab = el.dataset.v; NX.renderDrawer(); });
  on('issue-full', () => { dr.full = !dr.full; NX.renderDrawer(); });
  on('issue-watch', el => NX.mutate(() => { const i = q.issue(el.dataset.id), me = q.db.me; i.watchers = i.watchers.includes(me) ? i.watchers.filter(u => u !== me) : [...i.watchers, me]; }));
  on('issue-link', el => NX.copy(`${location.href.split('#')[0]}#issue-${q.issue(el.dataset.id).key}`, t('Issue link copied')));
  on('sub-toggle', el => NX.mutate(() => { const i = q.issue(el.dataset.id), s = i.subtasks.find(x => x.id === el.dataset.s); s.done = el.checked; note(i, 'subtasks', `${s.done ? 'completed' : 'reopened'} subtask “${s.title}”`); }));
  on('sub-add', el => { const box = $('input', el), v = box.value.trim(); if (!v) return box.focus(); box.value = ''; NX.mutate(() => { const i = q.issue(el.dataset.id); i.subtasks.push({ id: NX.uid('t'), title: v, done: false }); note(i, 'subtasks', `added subtask “${v}”`); }); $('#sub-new')?.focus(); });
  on('sub-del', el => NX.mutate(() => { const i = q.issue(el.dataset.id), s = i.subtasks.find(x => x.id === el.dataset.s); i.subtasks = i.subtasks.filter(x => x !== s); note(i, 'subtasks', `removed subtask “${s.title}”`); }, { undo: t('Subtask removed') }));
  on('comment-add', el => { const t = $('textarea', el), v = t.value.trim(); if (!v) return t.focus(); t.value = ''; NX.addComment(el.dataset.id, v); });
  on('comment-del', el => NX.mutate(() => { const i = q.issue(el.dataset.id); i.comments = i.comments.filter(c => c.id !== el.dataset.c); }, { undo: t('Comment deleted') }));
  on('mention', el => NX.menu(el, { items: q.db.users.map(u => ({ value: u.name, label: u.name, hint: t(u.dept), lead: ui.avatar(u, 's') })), onPick: n => { const b = $('#cm-new'); b.value = `${b.value}${b.value && !/\s$/.test(b.value) ? ' ' : ''}@${n} `; b.focus(); } }));
  on('link-add', el => { const id = el.dataset.id; NX.menu(el, { items: [{ head: t('This issue…') }, ...Object.entries(NX.LINKS).map(([k, l]) => ({ label: l.name, value: k })), { label: t('Is blocked by'), value: 'inv' }], onPick: kind => NX.issuePicker(t('Choose an issue to link'), x => x.id !== id, x => {
    const [a, b, type] = kind === 'inv' ? [x.id, id, 'blocks'] : [id, x.id, kind];
    if (q.issue(a).links.some(l => l.to === b && l.type === type)) return NX.toast(t('These issues are already linked'), { kind: 'warn' });
    if (type === 'blocks' && reaches(b, a)) return NX.toast(t('That link would make the two issues block each other'), { kind: 'warn' });
    NX.mutate(() => { q.issue(a).links.push({ type, to: b }); note(q.issue(id), 'links', `linked ${x.key}`); });
  }) }); });
  const reaches = (from, to, seen = new Set()) => from === to || (!seen.has(from) && (seen.add(from), q.issue(from)?.links.some(l => l.type === 'blocks' && reaches(l.to, to, seen))));
  on('link-del', el => NX.mutate(() => { const a = q.issue(el.dataset.from); a.links = a.links.filter(l => !(l.to === el.dataset.to && l.type === el.dataset.t)); }, { undo: t('Link removed') }));
  on('file-add', async el => {
    const id = el.dataset.id, out = []; let big = 0;
    for (const f of NX.remote ? [] : el.files) {
      /* Small files are stored whole; larger ones keep only their name so the browser quota is not exhausted */
      const data = f.size <= 200 * 1024 ? await new Promise(r => { const x = new FileReader(); x.onload = () => r(x.result); x.onerror = () => r(null); x.readAsDataURL(f); }) : null;
      if (!data) big++;
      out.push({ id: NX.uid('f'), name: f.name, size: f.size, by: q.db.me, at: Date.now(), data });
    }
    if (NX.remote) for (const f of [...el.files]) {
      if (f.size > NX.remote.maxFile) { NX.remote.say({ error: 'file_big' }); continue; }
      try { const r = await NX.remote.upload(f); out.push({ id: r.id, name: r.name, size: r.size, by: q.db.me, at: Date.now(), remote: true }); } catch (e) { NX.remote.say(e); }
    }
    if (!out.length || !q.issue(id)) return;
    NX.mutate(() => { const i = q.issue(id); i.files.push(...out); note(i, 'files', `attached ${out.map(f => f.name).join(', ')}`); });
    if (big) NX.toast(t`${NX.plural(big, 'file')} over 200 KB listed by name only`, { kind: 'warn' });
  });
  on('file-get', async el => { const f = q.issue(el.dataset.id).files.find(x => x.id === el.dataset.f); if (f.remote) { const a = document.createElement('a'); a.href = 'api.php?a=file&id=' + encodeURIComponent(f.id); a.download = f.name; document.body.append(a); a.click(); a.remove(); return; } if (f.text) return NX.save(f.name, f.text, f.name.endsWith('.csv') ? 'text/csv' : 'text/plain'); if (!f.data) return NX.toast(t('Only the name of this large file is stored in the demo'), { kind: 'warn' }); const [h, b] = f.data.split(','), by = Uint8Array.from(atob(b), c => c.charCodeAt(0)); NX.save(f.name, new Blob([by], { type: h.slice(5).split(';')[0] })); });
  on('file-del', el => NX.mutate(() => { const i = q.issue(el.dataset.id), f = i.files.find(x => x.id === el.dataset.f); i.files = i.files.filter(x => x !== f); note(i, 'files', `removed ${f.name}`); }, { undo: t('Attachment removed') }));

  /* Searchable issue chooser */
  NX.issuePicker = (title, ok, cb) => {
    const m = NX.modal({ title, body: html`<input type="search" id="ip-q" placeholder="Search by key or summary" aria-label="Search issues"><div id="ip-l" class="minis pick"></div>` });
    const draw = () => { const k = NX.fold($('#ip-q', m.el).value), r = q.db.issues.filter(i => ok(i) && NX.fold(i.key + ' ' + i.title).includes(k)).slice(0, 30); $('#ip-l', m.el).innerHTML = r.length ? r.map(i => html`<button type="button" class="mini" data-pick="${i.id}">${ui.type(i.type)}<span class="key">${i.key}</span><span class="t">${i.title}</span><i class="dot" style="background:${NX.STATUS[i.status].color}"></i></button>`).join('') : html`<p class="muted pad">No matching issues.</p>`; };
    draw(); $('#ip-q', m.el).oninput = draw;
    $('#ip-l', m.el).onclick = e => { const b = e.target.closest('[data-pick]'); if (b) { m.close(); cb(q.issue(b.dataset.pick)); } };
  };

  /* ---------- Context menu ---------- */
  on('issue-menu', el => {
    const i = q.issue(el.dataset.id), moves = NX.list(NX.STATUS).filter(s => s.id !== i.status);
    NX.menu(el, { search: false, items: [
      { label: t('Open'), icon: 'maximize-2', run: () => NX.openIssue(i.id) }, { label: t('Edit'), icon: 'pencil', run: () => NX.issueForm(i) },
      { label: t('Assign to me'), icon: 'user-check', run: () => NX.updateIssue(i.id, { assignee: q.db.me }, { undo: t`${i.key} assigned to you` }) },
      { label: t('Duplicate'), icon: 'copy', run: () => { const c = NX.createIssue({ title: t`${i.title} (copy)`, type: i.type, project: i.project, priority: i.priority, assignee: i.assignee, points: i.points, labels: [...i.labels], components: [...i.components], parent: i.parent, desc: i.desc, subtasks: i.subtasks.map(s => ({ id: NX.uid('t'), title: s.title, done: false })) }); NX.toast(t`${c.key} created in the backlog`, { action: t('Open|verb'), run: () => NX.openIssue(c.id) }); } },
      { label: t('Copy link'), icon: 'link', run: () => NX.actions['issue-link'](el) },
      'sep', { head: t('Move to') }, ...moves.map(s => ({ label: s.name, lead: html`<i class="dot" style="background:${s.color}"></i>`, run: () => NX.updateIssue(i.id, { status: s.id }, { undo: t`${i.key} moved to ${s.name}` }) })),
      'sep', { label: t('Delete'), icon: 'trash-2', danger: true, run: () => NX.confirm({ title: t`Delete ${i.key}?`, text: t`“${i.title}” and its comments, files and links will be removed.`, ok: t('Delete issue'), danger: true, run: () => NX.deleteIssues([i.id]) }) }
    ] });
  });

  /* ---------- Create / edit form ---------- */
  NX.issueForm = (i, preset = {}) => {
    const v = i || { type: 'task', priority: 'medium', project: q.db.projects[0].id, assignee: null, sprint: null, status: 'backlog', points: 0, labels: [], components: [], ...preset };
    const epic = v.type === 'epic', opt = (a, none) => none ? [{ id: '', name: none }, ...a] : a;
    const mk = pid => [
      { id: 'title', label: t('Summary'), value: v.title, required: true, auto: true, ph: t('What needs to be done?'), validate: x => x.length < 3 ? t('Use at least 3 characters') : x.length > 160 ? t('Keep it under 160 characters') : '' },
      { id: 'project', label: t('Project'), type: 'select', value: pid, opts: q.db.projects, half: true }, { id: 'type', label: t('Issue type'), type: 'select', value: v.type, opts: NX.list(NX.TYPE), half: true },
      { id: 'desc', label: t('Description'), type: 'textarea', value: v.desc, rows: 4, ph: t('Context, scope and acceptance criteria. Lines starting with “- ” become a list.') },
      { id: 'status', label: t('Status'), type: 'select', value: v.status, opts: NX.list(NX.STATUS), half: true }, { id: 'priority', label: t('Priority'), type: 'select', value: v.priority, opts: NX.list(NX.PRIORITY), half: true },
      { id: 'assignee', label: t('Assignee'), type: 'select', value: v.assignee, opts: opt(q.db.users, t('Unassigned')), half: true }, { id: 'parent', label: t('Parent'), type: 'select', value: v.parent, opts: opt(q.db.issues.filter(e => e.type === 'epic' && e.project === pid && e.id !== i?.id).map(e => ({ id: e.id, name: e.title })), t('No parent')), half: true },
      { id: 'sprint', label: t('Sprint'), type: 'select', value: v.sprint, opts: opt(q.db.sprints.filter(s => s.state !== 'done' || s.id === v.sprint), t('Backlog')), half: true }, { id: 'points', label: t('Story points'), type: 'number', value: v.points, min: 0, max: 100, half: true },
      { id: 'start', label: t('Start date'), type: 'date', value: v.start, half: true }, { id: 'due', label: t('Due date'), type: 'date', value: v.due, half: true, validate: (x, all) => x && all.start && x < all.start ? t('Due date must be on or after the start date') : '' },
      { id: 'components', label: t('Components'), type: 'chips', value: v.components, opts: q.project(pid).components.map(c => ({ id: c, name: c })) },
      { id: 'labels', label: t('Labels'), type: 'chips', value: v.labels, opts: q.db.labels.map(l => ({ id: l, name: l })) }
    ];
    let fields = mk(v.project);
    const m = NX.modal({ title: i ? t`Edit ${i.key}` : t('Create issue'), size: 'lg', body: html`<form id="iform" novalidate>${NX.fields(fields)}<button type="submit" hidden></button></form>`, foot: html`${!i && html`<label class="check"><input type="checkbox" id="again"><span>Create another</span></label>`}<span class="grow"></span><button type="button" class="btn" data-close>Cancel</button><button type="submit" form="iform" class="btn primary">${i ? t('Save changes') : t('Create issue')}</button>` });
    const f = $('#iform', m.el);
    /* Parents and components belong to a project, so switching project rebuilds those choices only */
    f.addEventListener('change', e => { if (e.target.id !== 'f-project') return; v.parent = null; v.components = []; fields = mk(e.target.value); const box = document.createElement('div'); box.innerHTML = NX.fields(fields); $('#f-parent', f).innerHTML = $('#f-parent', box).innerHTML; $('#f-components', f).innerHTML = $('#f-components', box).innerHTML; });
    f.onsubmit = e => {
      e.preventDefault();
      const r = NX.readForm(m.el, fields); if (!r) return;
      for (const k of ['assignee', 'parent', 'sprint', 'start', 'due']) r[k] = r[k] || null;
      if (r.type === 'epic') { r.parent = null; r.sprint = null; }
      if (i) { if (r.project !== i.project) { const { project, ...rest } = r; NX.mutate(() => { NX.updateIssue(i.id, { project }); NX.updateIssue(i.id, rest); }); } else NX.updateIssue(i.id, r); m.close(); return NX.toast(t`${i.key} updated`); }
      const c = NX.createIssue(r);
      NX.toast(t`${c.key} created`, { action: t('Open|verb'), run: () => NX.openIssue(c.id) });
      if ($('#again', m.el).checked) { $('#f-title', f).value = ''; $('#f-desc', f).value = ''; $('#f-title', f).focus(); } else m.close();
    };
  };
  on('issue-edit', el => NX.issueForm(q.issue(el.dataset.id)));
  on('create-issue', el => NX.issueForm(null, el ? Object.fromEntries(['project', 'sprint', 'status', 'due', 'assignee'].filter(k => el.dataset[k]).map(k => [k, el.dataset[k]])) : {}));
})();
