/* NEXUS with a server: loads the shared workspace, sends changes as small per-record operations and merges what
   others changed. Present only in the PHP edition; without it the app keeps everything in the browser. */
(() => {
  const boot = JSON.parse(document.getElementById('nx-boot').textContent), t = NX.t;
  const LISTS = ['users', 'projects', 'sprints', 'issues', 'rules', 'notifs', 'log'], KEYED = { issues: ['comments', 'history', 'subtasks', 'files'], projects: ['milestones'] };
  const LOCAL = ['theme', 'density'];
  const ERR = {
    admin_only: 'Only a workspace admin can do this', forbidden: 'You can only change your own entries', email_taken: 'This address is already used', email: 'Enter a valid email address', sprint_active: 'Another sprint was started in the meantime',
    project_gone: 'This project was deleted in the meantime', last_project: 'Keep at least one project in the workspace', replaced: 'The workspace was replaced. The latest data is loaded.', file_big: 'This file is too large. The limit is 8 MB, or lower on this server.',
    too_big: 'This change is too large for the server', not_export: 'This file is not a NEXUS export', not_self: 'You cannot change your own access', not_found: 'This record no longer exists', invalid: 'The server did not accept this change'
  };
  let db = null, base = new Map(), { rev, epoch, csrf } = boot, busy = null, timer = 0, offline = false, signedOut = false, late = false, typed = 0;

  /* ---------- Workspace as a map of records ---------- */
  const parts = d => {
    const { theme, density, ...s } = d.settings, out = [];
    LISTS.forEach(k => d[k].forEach(o => out.push([k, o.id, o])));
    out.push(['meta', 'settings', { id: 'settings', ...s }], ['meta', 'labels', { id: 'labels', list: d.labels }]);
    return out;
  };
  const mark = () => new Map(parts(db).map(([k, id, o]) => [k + '/' + id, JSON.stringify(o)]));
  const split = k => { const n = k.indexOf('/'); return [k.slice(0, n), k.slice(n + 1)]; };
  const str = v => JSON.stringify(v ?? null);
  /* What turns a into b, field by field, and item by item for lists with ids */
  const delta = (a, b, only) => {
    const ops = [];
    for (const [k, s] of b) {
      if (only && !only.has(k)) continue;
      const old = a.get(k); if (old === s) continue;
      const [type, id] = split(k), now = JSON.parse(s);
      if (old === undefined) { ops.push({ t: type, id, full: now }); continue; }
      const was = JSON.parse(old), op = { t: type, id };
      for (const f of new Set([...Object.keys(was), ...Object.keys(now)])) {
        if (f === 'id' || (type === 'issues' && f === 'key') || str(was[f]) === str(now[f])) continue;
        if (KEYED[type]?.includes(f)) {
          const w = new Map(was[f].map(x => [x.id, str(x)])), n = new Set(now[f].map(x => x.id));
          const put = now[f].filter(x => w.get(x.id) !== str(x)), del = was[f].filter(x => !n.has(x.id)).map(x => x.id);
          if (put.length || del.length) (op.arr = op.arr || {})[f] = { put, del };
        } else if (now[f] === undefined) (op.unset = op.unset || []).push(f);
        else (op.set = op.set || {})[f] = now[f];
      }
      if (op.set || op.unset || op.arr) ops.push(op);
    }
    for (const k of a.keys()) if (!b.has(k) && (!only || only.has(k))) { const [type, id] = split(k); if (type !== 'users' && type !== 'meta') ops.push({ t: type, id, del: 1 }); }
    return ops;
  };
  const patch = (o, op) => {
    Object.assign(o, op.set); (op.unset || []).forEach(f => delete o[f]);
    for (const [f, { put, del }] of Object.entries(op.arr || {})) { const m = new Map(o[f].map(x => [x.id, x])); del.forEach(x => m.delete(x)); put.forEach(x => m.set(x.id, x)); o[f] = [...m.values()]; if (f === 'history' || f === 'comments') o[f].sort((x, y) => x.at - y.at); }
    return o;
  };
  /* Records keep their identity, because open forms hold on to them */
  const put = (type, id, o) => {
    if (type === 'meta') { if (id === 'labels') db.labels = o.list; else { const keep = { theme: db.settings.theme, density: db.settings.density }; delete o.id; db.settings = Object.assign(o, keep); } return; }
    const l = db[type], x = l.find(y => y.id === id);
    if (x) { Object.keys(x).forEach(k => { if (!(k in o)) delete x[k]; }); Object.assign(x, o); } else type === 'notifs' ? l.unshift(o) : l.push(o);
    if (type === 'sprints') l.sort((a, b) => a.start < b.start ? -1 : 1);
  };
  const drop = (type, id) => { const k = db[type].findIndex(x => x.id === id); if (k >= 0) db[type].splice(k, 1); };
  const find = (type, id) => type === 'meta' ? JSON.parse(mark().get('meta/' + id)) : db[type].find(x => x.id === id);

  const adopt = r => {
    const d = { version: 1, me: r.me, seq: r.seq, settings: {}, labels: [] }; LISTS.forEach(k => { d[k] = []; });
    db = d; r.changes.forEach(([type, id, o]) => put(type, id, o));
    db.settings.theme = NX.prefs.theme || 'system'; db.settings.density = NX.prefs.density || 'comfortable';
    rev = r.rev; epoch = r.epoch; csrf = r.csrf; base = mark();
  };
  /* sent is the workspace as it was when the request left; anything newer here is replayed on top of the answer */
  const merge = (r, sent) => {
    if (r.me !== boot.me || r.admin !== boot.admin) { location.reload(); return; }
    csrf = r.csrf;
    if (r.full) { adopt(r); NX.setDb(db); refresh(true); return; }
    const from = sent || base, next = new Map(from), keys = new Set(r.changes.map(([type, id]) => type + '/' + id));
    const mine = new Map(delta(from, mark(), keys).map(o => [o.t + '/' + o.id, o])); let changed = false;
    r.changes.forEach(([type, id, o]) => {
      const k = type + '/' + id, p = mine.get(k);
      if (!o) { next.delete(k); if (find(type, id)) { drop(type, id); changed = true; } return; }
      next.set(k, JSON.stringify(o));
      if (p?.del) return;
      const old = find(type, id), before = old && JSON.stringify(old), key = old?.key;
      const now = p?.set || p?.unset || p?.arr ? patch(JSON.parse(JSON.stringify(o)), p) : o;
      if (before !== JSON.stringify(now)) { put(type, id, now); changed = true; }
      if (key && type === 'issues' && key !== o.key) NX.toast(t`${key} was taken, this issue is now ${o.key}`, { kind: 'warn' });
    });
    /* Notifications written for other people are theirs; this browser does not keep them */
    if (sent) { db.notifs = db.notifs.filter(n => n.user === db.me || !sent.has('notifs/' + n.id)); [...next.keys()].forEach(k => { if (k.startsWith('notifs/') && JSON.parse(next.get(k)).user !== db.me) next.delete(k); }); }
    base = next; rev = r.rev; db.seq = Math.max(db.seq, r.seq);
    if (changed) refresh();
  };

  /* Repaint when nobody is in the middle of a drag, a menu or a sentence */
  const calm = () => !document.body.classList.contains('is-dragging') && !document.querySelector('.menu') && !(document.activeElement?.matches('#view input,#view textarea,#drawer input,#drawer textarea') && Date.now() - typed < 2500);
  const refresh = now => { if (now || calm()) { late = false; NX.changed(); if (now) NX.applyTheme(); } else late = true; };
  addEventListener('input', () => { typed = Date.now(); }, true);
  setInterval(() => { if (late && calm()) refresh(); }, 400);

  /* ---------- Talking to the server ---------- */
  const call = async (a, body, retry = true) => {
    let r, j;
    const form = body instanceof FormData;
    try { r = await fetch('api.php?a=' + a, body === undefined ? { credentials: 'same-origin' } : { method: 'POST', credentials: 'same-origin', headers: { 'X-CSRF': csrf, ...(form ? {} : { 'Content-Type': 'application/json' }) }, body: form ? body : JSON.stringify(body) }); j = await r.json(); }
    catch { throw { net: true }; }
    if (r.ok) return j;
    if (j.error === 'csrf' && retry) { csrf = j.csrf; return call(a, body, false); }
    if (r.status >= 500) throw { net: true };
    throw { status: r.status, error: j.error };
  };
  const say = e => NX.toast(t(ERR[e?.error] || (e?.net ? 'The server cannot be reached. Try again.' : ERR.invalid)), { kind: 'warn' });
  const bar = () => {
    let b = document.getElementById('sync');
    if (!offline && !signedOut) { b?.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'sync'; b.setAttribute('role', 'status'); document.body.append(b); }
    b.innerHTML = signedOut ? NX.html`<span>Your session has ended. Sign in again to save your changes.</span><a class="btn sm" href="./" target="_blank" rel="noopener">Sign in</a>` : NX.html`<span>No connection. Changes are kept here and sent once it returns.</span>`;
  };
  const state = (off, out) => { if (off !== offline || out !== signedOut) { offline = off; signedOut = out; bar(); } };
  const pending = () => db ? delta(base, mark()) : [];

  /* One request at a time: first our changes, otherwise ask for news */
  const sync = () => busy || (busy = (async () => {
    const sent = mark(), ops = delta(base, sent);
    try {
      const r = ops.length ? await call('push', { since: rev, epoch, ops }) : await call(`sync&since=${rev}&epoch=${epoch}`);
      state(false, false); merge(r, ops.length ? sent : null); return true;
    } catch (e) {
      if (e?.net) { state(true, signedOut); return false; }
      if (e?.status === 401) { state(false, true); return false; }
      if (!e?.status) { console.error(e); return false; }
      /* Refused: show why and go back to what the server has */
      say(e);
      try { merge(await call('sync&since=-1&epoch='), null); } catch { /* the next round tries again */ }
      return false;
    } finally { busy = null; }
  })());
  const soon = ms => { clearTimeout(timer); timer = setTimeout(async () => { const ok = await sync(); soon(ok && pending().length ? 50 : document.hidden ? 30000 : 5000); }, ms); };
  const flush = async () => { for (let k = 0; k < 4; k++) { const ok = await sync(); if (!ok) return false; if (!pending().length) return true; } return false; };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && db) soon(0); });
  addEventListener('online', () => soon(0));
  addEventListener('beforeunload', e => { if (pending().length) { soon(0); e.preventDefault(); e.returnValue = ''; } });

  /* ---------- What the rest of the app uses ---------- */
  NX.remote = {
    me: boot.me, admin: boot.admin, lang: boot.lang, maxFile: boot.maxFile, call, say, flush, mark,
    load: () => { adopt(boot); soon(5000); return db; },
    saved: () => {
      NX.prefs.theme = db.settings.theme; NX.prefs.density = db.settings.density; NX.savePrefs();
      soon(120); return true;
    },
    /* Undo sends only the opposite of that one change, so newer work by others stays */
    inverse: before => delta(mark(), before),
    undo: ops => ops.forEach(op => {
      if (op.del) return drop(op.t, op.id);
      const o = op.full || find(op.t, op.id); if (!o) return;
      put(op.t, op.id, op.full ? o : patch(JSON.parse(JSON.stringify(o)), op));
    }),
    replace: async d => {
      try { const r = await call('replace', { db: d }); merge(r, null); return true; } catch (e) { say(e); return false; }
    },
    start: async () => {
      if (boot.seed) {
        const d = NX.seed(), me = db.users.find(u => u.id === db.me), x = d.users.find(u => u.id === db.me);
        if (x && me) { x.name = me.name; x.email = me.email; d.settings.workspace = db.settings.workspace; await NX.remote.replace(d); }
      }
      try { if ((await call('claim', {})).ok) NX.runOverdue(); } catch { /* tried again on the next visit */ }
    },
    upload: async file => { const f = new FormData(); f.append('file', file); return call('upload', f); },
    signOut: async () => {
      if (!await flush() && !signedOut) return NX.toast(t('The server cannot be reached. Try again.'), { kind: 'warn' });
      try { await call('logout', {}); } catch { /* already signed out */ } location.href = './';
    }
  };

  /* ---------- Access for team members (admins) ---------- */
  const { html, icon } = NX;
  NX.remote.accessCard = (u, root) => {
    if (!boot.admin) return;
    const draw = l => {
      const a = l.find(x => x.user === u.id);
      root.innerHTML = u.id === boot.me ? html`<p class="muted">This is your own account.</p>`
        : !a ? html`<div class="setrow"><div><b>Cannot sign in</b><p>Give access to create an account with ${u.email}.</p></div><button type="button" class="btn sm primary" data-do="grant">${icon('user-check')}<span>Give access</span></button></div>`
        : html`<div class="setrow"><div><b>${a.active ? t('Can sign in') : t('Access is turned off')}</b><p>${a.email}${a.last ? html`, ${t`last sign-in ${NX.date.ago(a.last)}`}` : html`, ${t('has not signed in yet')}`}</p></div><select data-role aria-label="Access level"><option value="member">${t('Member')}</option><option value="admin" ${a.admin && NX.raw('selected')}>${t('Admin')}</option></select><button type="button" class="btn sm" data-do="reset">New password</button><button type="button" class="btn sm" data-do="${a.active ? 'off' : 'on'}">${a.active ? t('Turn off access') : t('Turn on access')}</button></div>`;
    };
    const act = async what => {
      try {
        if (!await flush()) return say({ net: true });
        const r = await call('account', { user: u.id, do: what }); if (root.isConnected) draw(r.accounts);
        if (r.password) NX.modal({ title: t('Temporary password'), size: 'sm', body: html`<p class="lead">${t`Share these details with ${u.name}. The password is shown only once and must be changed at the first sign-in.`}</p><dl class="creds"><div><dt>Address</dt><dd>${location.href.split('#')[0].split('?')[0]}</dd></div><div><dt>Email</dt><dd>${r.accounts.find(x => x.user === u.id).email}</dd></div><div><dt>Password</dt><dd><code id="tmp-pass">${r.password}</code></dd></div></dl>`, foot: html`<button type="button" class="btn" data-act="copy-creds">${icon('copy')}<span>Copy all</span></button><button type="button" class="btn primary" data-close>Close</button>` });
        else NX.toast(t('Access updated'));
      } catch (e) { say(e); }
    };
    root.onclick = e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) { b.disabled = true; act(b.dataset.do).finally(() => { b.disabled = false; }); } };
    root.onchange = e => { if (e.target.matches('[data-role]')) act(e.target.value); };
    call('accounts').then(r => draw(r.accounts)).catch(say);
  };
  NX.remote.copyCreds = () => NX.copy([...document.querySelectorAll('.creds>div')].map(d => `${d.children[0].textContent}: ${d.children[1].textContent}`).join('\n'));
})();
