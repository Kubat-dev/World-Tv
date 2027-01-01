<?php
/* NEXUS JSON API. Every write needs the session's token in X-CSRF. */
declare(strict_types=1);
define('NEXUS', 1);
require __DIR__ . '/inc/bootstrap.php';
require __DIR__ . '/inc/workspace.php';
security_headers();
header('Content-Type: application/json; charset=utf-8');

function reply(string $json): void {
    if (strlen($json) > 2048 && function_exists('gzencode') && !ini_get('zlib.output_compression') && strpos($_SERVER['HTTP_ACCEPT_ENCODING'] ?? '', 'gzip') !== false) { $json = gzencode($json, 5); header('Content-Encoding: gzip'); header('Vary: Accept-Encoding'); }
    echo $json; exit;
}
function body(): stdClass {
    $raw = file_get_contents('php://input');
    if ($raw === '' || $raw === false) throw new ApiError((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0 ? 413 : 422, 'too_big');
    $b = json_decode($raw, false, 128); if (!$b instanceof stdClass) bad(); return $b;
}
function accounts(): array {
    return array_map(function ($a) { return ['user' => $a['user_id'], 'email' => $a['email'], 'admin' => (bool)$a['admin'], 'active' => (bool)$a['active'], 'pending' => (bool)$a['must_change'], 'last' => $a['last_login'] ? (int)$a['last_login'] * 1000 : null]; }, q('SELECT * FROM {t}accounts ORDER BY id')->fetchAll());
}
function temp_password(): string { $c = 'abcdefghjkmnpqrstuvwxyz23456789'; $o = ''; for ($i = 0; $i < 12; $i++) $o .= ($i && $i % 4 === 0 ? '-' : '') . $c[random_int(0, strlen($c) - 1)]; return $o; }

try {
    if (!config()) throw new ApiError(503, 'not_installed');
    $me = session(); $a = (string)($_GET['a'] ?? ''); $post = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST';
    if (!$me) throw new ApiError(401, 'signed_out');
    if ($post && !hash_equals($me['csrf'], (string)($_SERVER['HTTP_X_CSRF'] ?? ''))) throw new ApiError(403, 'csrf');
    if ($post && $a === 'logout') { end_session(); reply('{"ok":true}'); }
    if ($me['must_change']) throw new ApiError(401, 'signed_out');

    if (!$post && $a === 'sync') reply(snapshot($me, (int)($_GET['since'] ?? -1), (string)($_GET['epoch'] ?? '')));
    if (!$post && $a === 'file') {
        $f = q('SELECT name, size, body FROM {t}files WHERE id = ?', [(string)($_GET['id'] ?? '')])->fetch(); if (!$f) throw new ApiError(404, 'not_found');
        header('Content-Type: application/octet-stream'); header("Content-Security-Policy: sandbox; default-src 'none'"); header('Content-Length: ' . strlen($f['body']));
        header('Content-Disposition: attachment; filename="' . preg_replace('/[^A-Za-z0-9._ -]/', '_', $f['name']) . "\"; filename*=UTF-8''" . rawurlencode($f['name'])); echo $f['body']; exit;
    }
    if (!$post && $a === 'accounts') { if (!$me['admin']) throw new ApiError(403, 'admin_only'); reply(enc(['accounts' => accounts()])); }
    if (!$post) throw new ApiError(404, 'not_found');

    if ($a === 'push') {
        $b = body(); $epoch = (string)($b->epoch ?? ''); $since = (int)($b->since ?? -1);
        if (!is_array($b->ops ?? null) || count($b->ops) > 20000) bad();
        $json = locked(function ($rev) use ($b, $me, $epoch, $since) {
            if ($epoch !== meta('epoch')) throw new ApiError(409, 'replaced');
            $touched = [];
            foreach ($b->ops as $op) { if (!$op instanceof stdClass) bad(); apply_op($op, $me, $rev, $touched); }
            settle($touched, $rev); set_meta('rev', (string)$rev);
            return snapshot($me, $since, $epoch);
        });
        reply($json);
    }
    if ($a === 'replace') {
        if (!$me['admin']) throw new ApiError(403, 'admin_only');
        $b = body(); if (!($b->db ?? null) instanceof stdClass) bad('not_export'); replace_all($b->db, $me);
        reply(snapshot($me, -1, ''));
    }
    /* Due-date rules: the first browser of each quarter hour runs them, the others skip */
    if ($a === 'claim') {
        $ok = locked(function () { if ((int)meta('claim', '0') > time() - 900) return false; set_meta('claim', (string)time()); return true; });
        reply(enc(['ok' => $ok]));
    }
    if ($a === 'upload') {
        $f = $_FILES['file'] ?? null; if (!$f || is_array($f['error'])) throw new ApiError(413, 'file_big');
        if (in_array($f['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) || $f['size'] > MAX_FILE) throw new ApiError(413, 'file_big');
        if ($f['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) throw new ApiError(500, 'server');
        $name = basename(str_replace('\\', '/', (string)$f['name'])); $name = preg_replace('/[\x00-\x1F\x7F]/u', '', $name) ?? 'dosya'; if ($name === '') $name = 'dosya';
        if (preg_match('/^.{200}/us', $name, $m)) $name = $m[0];
        $id = 'f' . bin2hex(random_bytes(12));
        try { q('INSERT INTO {t}files (id, name, size, account, at, body) VALUES (?,?,?,?,?,?)', [$id, $name, (int)$f['size'], $me['id'], time(), file_get_contents($f['tmp_name'])]); }
        catch (PDOException $e) { error_log('NEXUS upload: ' . $e->getMessage()); throw new ApiError(413, 'file_big'); }
        reply(enc(['id' => $id, 'name' => $name, 'size' => (int)$f['size']]));
    }
    if ($a === 'account') {
        if (!$me['admin']) throw new ApiError(403, 'admin_only');
        $b = body(); $uid = $b->user ?? null; $do = $b->do ?? ''; if (!is_type($uid, 'id')) bad();
        $pass = null;
        db()->beginTransaction();
        q("SELECT v FROM {t}meta WHERE k = 'rev' FOR UPDATE")->fetchColumn();
        $acc = q('SELECT * FROM {t}accounts WHERE user_id = ?', [$uid])->fetch(); $u = row('users', $uid);
        if (!$u || $u['deleted']) throw new ApiError(404, 'not_found');
        if ($acc && $acc['user_id'] === $me['user_id']) throw new ApiError(409, 'not_self');
        if ($do === 'grant' && !$acc) {
            $email = norm_email($u['d']->email); if (!filter_var($email, FILTER_VALIDATE_EMAIL)) bad('email');
            if (q('SELECT 1 FROM {t}accounts WHERE email = ?', [$email])->fetchColumn()) throw new ApiError(409, 'email_taken');
            $pass = temp_password(); q('INSERT INTO {t}accounts (user_id, email, hash, must_change, created) VALUES (?,?,?,1,?)', [$uid, $email, password_hash($pass, PASSWORD_DEFAULT), time()]);
        } elseif ($do === 'reset' && $acc) { $pass = temp_password(); set_password((int)$acc['id'], $pass, true); }
        elseif (($do === 'on' || $do === 'off') && $acc) { q('UPDATE {t}accounts SET active = ? WHERE id = ?', [$do === 'on' ? 1 : 0, $acc['id']]); if ($do === 'off') q('DELETE FROM {t}sessions WHERE account = ?', [$acc['id']]); }
        elseif (($do === 'admin' || $do === 'member') && $acc) q('UPDATE {t}accounts SET admin = ? WHERE id = ?', [$do === 'admin' ? 1 : 0, $acc['id']]);
        else bad();
        db()->commit();
        reply(enc(['accounts' => accounts(), 'password' => $pass]));
    }
    throw new ApiError(404, 'not_found');
} catch (ApiError $e) {
    if (config() && $e->status !== 503) { try { if (db()->inTransaction()) db()->rollBack(); } catch (Throwable $x) { /* connection is gone */ } }
    http_response_code($e->status); $o = ['error' => $e->key]; if ($e->key === 'csrf') $o['csrf'] = $me['csrf']; reply(json_encode($o));
} catch (Throwable $e) {
    error_log('NEXUS: ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
    http_response_code(500); reply('{"error":"server"}');
}
