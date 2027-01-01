<?php
/* The shared workspace: one row per record (issue, project, sprint …). Clients send small operations and read back
   everything newer than the revision they know. Every write holds the revision row, so revisions appear in order. */
declare(strict_types=1);
if (!defined('NEXUS')) { http_response_code(404); exit; }

const TYPES = ['users', 'projects', 'sprints', 'issues', 'rules', 'notifs', 'log', 'meta'];
/* Lists whose items carry ids: two people can add to the same list at once */
const LISTS = ['issues' => ['comments', 'history', 'subtasks', 'files'], 'projects' => ['milestones']];
const AUTHORED = ['comments', 'history', 'files'];
const STAGES = ['backlog', 'todo', 'progress', 'review', 'testing', 'done'];
const PRIORITIES = ['critical', 'high', 'medium', 'low'];
const KINDS = ['story', 'task', 'bug', 'epic', 'improvement'];

function enc($v): string { return json_encode($v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR); }
function bad(string $why = 'invalid'): void { throw new ApiError(422, $why); }

/* ---------- Validation: a malformed record would break the page for everyone ---------- */
function is_type($v, string $t): bool {
    if ($t[0] === '?') { if ($v === null) return true; $t = substr($t, 1); }
    switch ($t) {
        case 'str': return is_string($v);
        case 'id': return is_string($v) && preg_match('/^[A-Za-z0-9_.-]{1,64}$/D', $v);
        case 'num': return is_int($v) || (is_float($v) && is_finite($v));
        case 'bool': return is_bool($v);
        case 'date': return is_string($v) && preg_match('/^(\d{4})-(\d\d)-(\d\d)$/D', $v, $m) && checkdate((int)$m[2], (int)$m[3], (int)$m[1]);
        case 'color': return is_string($v) && preg_match('/^#[0-9A-Fa-f]{6}$/D', $v);
        case 'obj': return $v instanceof stdClass;
        case 'arr': return is_array($v);
        case 'strs': if (!is_array($v)) return false; foreach ($v as $x) if (!is_string($x)) return false; return true;
        case 'stage': return in_array($v, STAGES, true);
        case 'prio': return in_array($v, PRIORITIES, true);
        case 'kind': return in_array($v, KINDS, true);
        case 'any': return true;
    }
    return in_array($v, explode('|', $t), true);
}
const ITEM = [
    'comments' => ['id' => 'id', 'by' => 'id', 'at' => 'num', 'text' => 'str'], 'history' => ['id' => 'id', 'by' => 'id', 'at' => 'num', 'field' => 'str'],
    'subtasks' => ['id' => 'id', 'title' => 'str', 'done' => 'bool'], 'files' => ['id' => 'id', 'by' => 'id', 'at' => 'num', 'name' => 'str', 'size' => 'num'],
    'links' => ['type' => 'blocks|relates|duplicates', 'to' => 'id'], 'milestones' => ['id' => 'id', 'name' => 'str', 'date' => 'date'],
    'conditions' => ['field' => 'priority|status|type|project|assignee|label', 'op' => 'is|not', 'value' => 'str'],
    'actions' => ['type' => 'notify|assign|priority|status|label|sprint|comment', 'value' => 'str'],
];
const SHAPE = [
    'issues' => ['key' => 'str', 'order' => 'num', 'title' => 'str', 'type' => 'kind', 'status' => 'stage', 'priority' => 'prio', 'project' => 'id', 'assignee' => '?id', 'reporter' => '?id', 'sprint' => '?id', 'points' => 'num', 'start' => '?date', 'due' => '?date', 'labels' => 'strs', 'components' => 'strs', 'parent' => '?id', 'desc' => 'str', 'subtasks' => 'arr', 'comments' => 'arr', 'files' => 'arr', 'links' => 'arr', 'watchers' => 'strs', 'history' => 'arr', 'created' => 'num', 'resolved' => '?num'],
    'projects' => ['code' => 'str', 'name' => 'str', 'desc' => 'str', 'lead' => 'id', 'team' => 'strs', 'color' => 'color', 'start' => 'date', 'end' => 'date', 'components' => 'strs', 'milestones' => 'arr'],
    'sprints' => ['name' => 'str', 'goal' => 'str', 'start' => 'date', 'end' => 'date', 'state' => 'planned|active|done', 'carried' => 'strs', 'committed' => 'num', 'completed' => 'num'],
    'users' => ['name' => 'str', 'role' => 'str', 'dept' => 'str', 'email' => 'str', 'capacity' => 'num', 'color' => 'color'],
    'rules' => ['name' => 'str', 'trigger' => 'obj', 'conditions' => 'arr', 'actions' => 'arr', 'enabled' => 'bool', 'runs' => 'num', 'log' => 'arr'],
    'notifs' => ['user' => 'id', 'type' => 'str', 'issue' => 'id', 'by' => 'id', 'text' => 'str', 'at' => 'num', 'read' => 'bool'],
    'log' => ['at' => 'num', 'by' => 'id', 'text' => 'str', 'project' => '?id'],
];
function validate(string $type, stdClass $d): void {
    if ($type === 'meta') {
        if ($d->id === 'labels') { if (!is_type($d->list ?? null, 'strs')) bad(); return; }
        if (!is_type($d->workspace ?? null, 'str') || !is_type($d->sprintDays ?? null, 'num') || !is_type($d->wip ?? null, 'obj') || !is_type($d->notify ?? null, 'obj')) bad();
        foreach ((array)$d->wip as $v) if (!is_type($v, 'num')) bad();
        return;
    }
    foreach (SHAPE[$type] as $f => $t) if (!is_type($d->$f ?? null, $t)) bad("invalid");
    foreach (ITEM as $f => $shape) if (isset($d->$f)) foreach ($d->$f as $x) {
        if (!$x instanceof stdClass) bad();
        foreach ($shape as $k => $t) if (!is_type($x->$k ?? null, $t)) bad();
    }
    if ($type === 'issues' && (trim($d->title) === '' || strlen($d->title) > 1000)) bad();
    if ($type === 'users' && (trim($d->name) === '' || $d->capacity <= 0)) bad();
    if ($type === 'rules') {
        if (!is_type($d->trigger->type ?? null, 'status|created|priority|assignee|comment|overdue')) bad();
        foreach ($d->log as $l) if (!$l instanceof stdClass || !is_type($l->at ?? null, 'num') || !is_type($l->did ?? null, 'strs')) bad();
    }
}

/* ---------- Reading ---------- */
function head(array $me): array {
    return ['rev' => (int)meta('rev', '0'), 'epoch' => meta('epoch'), 'seq' => (int)meta('seq', '1'), 'me' => $me['user_id'], 'admin' => (bool)$me['admin'], 'csrf' => $me['csrf']];
}
/* Stored JSON is passed through as text; a null rev set asks for the whole workspace */
function changes(array $me, int $since): string {
    $full = $since < 0; $out = [];
    $s = q('SELECT type, id, data, deleted FROM {t}records WHERE ' . ($full ? 'deleted = 0' : 'rev > ?') . ' AND (type <> \'notifs\' OR owner = ?) ORDER BY n', $full ? [$me['user_id']] : [$since, $me['user_id']]);
    while ($r = $s->fetch()) $out[] = '["' . $r['type'] . '","' . $r['id'] . '",' . ($r['deleted'] ? 'null' : $r['data']) . ']';
    return '[' . implode(',', $out) . ']';
}
function snapshot(array $me, int $since, string $epoch, array $extra = []): string {
    $own = !db()->inTransaction(); if ($own) db()->beginTransaction();
    $h = head($me); $full = $since < 0 || $epoch !== $h['epoch'] || $since > $h['rev'];
    $c = changes($me, $full ? -1 : $since);
    if ($own) db()->commit();
    return substr(enc($h + ['full' => $full] + $extra), 0, -1) . ',"changes":' . $c . '}';
}

/* ---------- Writing ---------- */
function row(string $type, string $id): ?array {
    $r = q('SELECT n, data, deleted, owner FROM {t}records WHERE type = ? AND id = ?', [$type, $id])->fetch();
    if (!$r) return null;
    $r['d'] = json_decode($r['data'], false, 128, JSON_THROW_ON_ERROR); return $r;
}
function store(string $type, stdClass $d, int $rev, bool $deleted = false): void {
    $j = enc($d); if (strlen($j) > 8000000) bad('too_big');
    q('INSERT INTO {t}records (type, id, owner, k, data, rev, deleted) VALUES (?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE owner = VALUES(owner), k = VALUES(k), data = VALUES(data), rev = VALUES(rev), deleted = VALUES(deleted)',
        [$type, $d->id, $type === 'notifs' ? $d->user : null, $type === 'issues' ? substr($d->key, 0, 20) : null, $j, $rev, $deleted ? 1 : 0]);
}
function live(string $type, string $id): bool { return (bool)q('SELECT 1 FROM {t}records WHERE type = ? AND id = ? AND deleted = 0', [$type, $id])->fetchColumn(); }
function live_all(string $type): array {
    return array_map(function ($r) { return json_decode($r['data'], false, 128, JSON_THROW_ON_ERROR); }, q('SELECT data FROM {t}records WHERE type = ? AND deleted = 0 ORDER BY n', [$type])->fetchAll());
}

/* Nobody can write in someone else's name: new entries belong to the sender or to the automation engine */
function sign($x, array $me) { if ($x instanceof stdClass && ($x->by ?? '') !== 'automation') $x->by = $me['user_id']; return $x; }

function issue_key(stdClass $d, ?string $ask): void {
    $seq = (int)meta('seq', '1');
    $n = $ask !== null && preg_match('/^OPS-(\d{1,9})$/D', $ask, $m) ? (int)$m[1] : 0;
    if (!$n || $n > $seq + 500 || q('SELECT 1 FROM {t}records WHERE k = ? AND id <> ?', ["OPS-$n", $d->id])->fetchColumn()) $n = $seq;
    $d->key = "OPS-$n"; if ($n >= $seq) set_meta('seq', (string)($n + 1));
}

function apply_op(stdClass $op, array $me, int $rev, array &$touched): void {
    $type = $op->t ?? null; $id = $op->id ?? null;
    if (!in_array($type, TYPES, true) || !is_type($id, 'id')) bad();
    $admin = (bool)$me['admin']; $uid = $me['user_id'];
    if ($type === 'meta' && ($id !== 'labels' && $id !== 'settings')) bad();
    if ($type === 'meta' && $id === 'settings' && !$admin) throw new ApiError(403, 'admin_only');
    if ($type === 'users' && !$admin && $id !== $uid) throw new ApiError(403, 'admin_only');
    $r = row($type, $id); $lists = LISTS[$type] ?? [];

    if (!empty($op->del)) {
        if ($type === 'users' || $type === 'meta') throw new ApiError(403, 'forbidden');
        if (!$r || $r['deleted']) return;
        if (($type === 'notifs' && $r['owner'] !== $uid) || ($type === 'log' && $r['d']->by !== $uid && !$admin)) throw new ApiError(403, 'forbidden');
        store($type, $r['d'], $rev, true); $touched[] = [$type, $id, 'del']; return;
    }

    $set = new stdClass; $d = null;
    if (isset($op->full)) {
        if (!$op->full instanceof stdClass || ($op->full->id ?? null) !== $id) bad();
        if (!$r) {
            $d = $op->full;
            if ($type === 'issues') {
                issue_key($d, is_string($d->key ?? null) ? $d->key : null);
                foreach (AUTHORED as $f) if (is_array($d->$f ?? null)) foreach ($d->$f as $x) sign($x, $me);
            }
            if ($type === 'notifs' || $type === 'log') sign($d, $me);
        } else {
            /* Undo of a deletion, or a repeat after a lost answer: keep what the server already has */
            $d = $r['d'];
            if ($type === 'log' || ($type === 'notifs' && $r['owner'] !== $uid)) return;
            foreach ($op->full as $k => $v) if (!in_array($k, $lists, true)) $set->$k = $v;
        }
    } else {
        /* Someone else deleted it in the meantime: their deletion stands */
        if (!$r || $r['deleted']) return;
        $d = $r['d'];
        if ($type === 'log' || ($type === 'notifs' && $r['owner'] !== $uid)) throw new ApiError(403, 'forbidden');
        if (isset($op->set)) { if (!$op->set instanceof stdClass) bad(); $set = $op->set; }
    }
    if ($type === 'notifs' && $r) { $keep = new stdClass; if (isset($set->read)) $keep->read = $set->read; $set = $keep; }
    foreach ($set as $k => $v) {
        if ($k === 'id' || ($type === 'issues' && $k === 'key')) continue;
        if (in_array($k, $lists, true)) bad();
        $d->$k = $v;
    }
    foreach ((array)($op->unset ?? []) as $k) { if (!is_string($k) || $k === 'id' || isset(SHAPE[$type][$k])) bad(); unset($d->$k); }
    foreach ((array)($op->arr ?? new stdClass) as $f => $a) {
        if (!in_array($f, $lists, true) || !$a instanceof stdClass) bad();
        $own = in_array($f, AUTHORED, true); $at = [];
        foreach ($d->$f as $k => $x) $at[$x->id] = $k;
        foreach ((array)($a->del ?? []) as $x) {
            if (!is_string($x) || !isset($at[$x])) continue;
            $by = $d->$f[$at[$x]]->by ?? '';
            if ($own && $f !== 'files' && !$admin && $by !== $uid && $by !== 'automation') throw new ApiError(403, 'forbidden');
            unset($d->$f[$at[$x]]);
        }
        foreach ((array)($a->put ?? []) as $x) {
            if (!$x instanceof stdClass || !is_type($x->id ?? null, 'id')) bad();
            if (isset($at[$x->id]) && isset($d->$f[$at[$x->id]])) { if (!$own) $d->$f[$at[$x->id]] = $x; }
            else $d->$f[] = $own ? sign($x, $me) : $x;
        }
        $d->$f = array_values($d->$f);
        if ($f === 'comments' || $f === 'history') usort($d->$f, function ($x, $y) { return ($x->at ?? 0) <=> ($y->at ?? 0); });
    }
    validate($type, $d);
    if ($type === 'users') {
        $email = norm_email($d->email); if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) bad('email');
        if (q('SELECT 1 FROM {t}accounts WHERE email = ? AND user_id <> ?', [$email, $id])->fetchColumn()) throw new ApiError(409, 'email_taken');
        q('UPDATE {t}accounts SET email = ? WHERE user_id = ?', [$email, $id]);
    }
    store($type, $d, $rev); $touched[] = [$type, $id, 'put'];
}

/* Cross-record rules, checked once the whole batch is in place */
function settle(array $touched, int $rev): void {
    $gone = ['projects' => [], 'sprints' => [], 'issues' => []];
    foreach ($touched as [$t, $id, $what]) if ($what === 'del' && isset($gone[$t]) && !live($t, $id)) $gone[$t][] = $id;
    foreach ($touched as [$t, $id, $what]) {
        if ($t === 'issues' && $what === 'put') { $r = row($t, $id); if ($r && !$r['deleted'] && !live('projects', $r['d']->project)) throw new ApiError(409, 'project_gone'); }
        if ($t === 'sprints' && $what === 'put' && count(array_filter(live_all('sprints'), function ($s) { return $s->state === 'active'; })) > 1) throw new ApiError(409, 'sprint_active');
        if ($t === 'notifs' && $what === 'put') { $r = row($t, $id); if (!live('users', $r['d']->user)) bad(); }
    }
    if ($gone['projects'] || $gone['sprints']) foreach (live_all('issues') as $i) {
        if (in_array($i->project, $gone['projects'], true)) { store('issues', $i, $rev, true); $gone['issues'][] = $i->id; }
        elseif ($i->sprint !== null && in_array($i->sprint, $gone['sprints'], true)) { $i->sprint = null; if ($i->status === 'todo') $i->status = 'backlog'; store('issues', $i, $rev); }
    }
    if ($gone['projects'] && !live_all('projects')) throw new ApiError(409, 'last_project');
    if ($gone['issues']) foreach (live_all('notifs') as $n) if (in_array($n->issue, $gone['issues'], true)) store('notifs', $n, $rev, true);
}

function locked(callable $fn) {
    db()->beginTransaction();
    try {
        $rev = (int)q("SELECT v FROM {t}meta WHERE k = 'rev' FOR UPDATE")->fetchColumn() + 1;
        $out = $fn($rev);
        set_meta('rev', (string)$rev); db()->commit(); return $out;
    } catch (Throwable $e) { if (db()->inTransaction()) db()->rollBack(); throw $e; }
}

/* Replace everything (first sample data, import, reset). People who can sign in are always kept */
function replace_all(stdClass $in, array $me): void {
    foreach (['users', 'projects', 'sprints', 'issues', 'rules', 'notifs', 'log'] as $t) if (!is_array($in->$t ?? null)) bad('not_export');
    if (!is_type($in->labels ?? null, 'strs') || !is_type($in->settings ?? null, 'obj') || !$in->projects) bad('not_export');
    locked(function ($rev) use ($in) {
        $acc = []; foreach (q('SELECT user_id, email FROM {t}accounts')->fetchAll() as $a) $acc[$a['user_id']] = $a['email'];
        $have = []; foreach (live_all('users') as $u) if (isset($acc[$u->id])) $have[$u->id] = $u;
        q('DELETE FROM {t}records'); $ids = [];
        foreach ($in->users as $u) if ($u instanceof stdClass && is_type($u->id ?? null, 'id') && isset($have[$u->id])) { $u->name = $have[$u->id]->name; $u->email = $acc[$u->id]; unset($have[$u->id]); }
        $in->users = array_merge($in->users, array_values($have));
        $max = 0; $projects = []; foreach ($in->projects as $p) $projects[$p->id ?? ''] = 1;
        foreach (['users', 'projects', 'sprints', 'issues', 'rules', 'log', 'notifs'] as $t) foreach ($t === 'notifs' ? array_reverse($in->$t) : $in->$t as $d) {
            if (!$d instanceof stdClass || !is_type($d->id ?? null, 'id') || isset($ids["$t/{$d->id}"])) bad('not_export');
            $ids["$t/{$d->id}"] = 1; validate($t, $d);
            if ($t === 'issues') { if (!isset($projects[$d->project]) || !preg_match('/^OPS-(\d{1,9})$/D', $d->key, $m)) bad('not_export'); $max = max($max, (int)$m[1]); }
            store($t, $d, $rev);
        }
        $s = $in->settings; $s->id = 'settings'; unset($s->theme, $s->density); validate('meta', $s); store('meta', $s, $rev);
        $l = new stdClass; $l->id = 'labels'; $l->list = array_values($in->labels); store('meta', $l, $rev);
        set_meta('seq', (string)($max + 1)); set_meta('epoch', bin2hex(random_bytes(6))); set_meta('seed', '');
    });
}
