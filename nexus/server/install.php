<?php
/* First-run setup. Does nothing once config.php exists. */
declare(strict_types=1);
define('NEXUS', 1);
require __DIR__ . '/inc/bootstrap.php';
require __DIR__ . '/inc/page.php';
if (is_file(__DIR__ . '/config.php')) redirect('./');

$need = [];
if (PHP_VERSION_ID < 70400) $need[] = tx('need_php');
foreach (['pdo_mysql', 'json', 'filter'] as $x) if (!extension_loaded($x)) $need[] = tx('need_ext') . $x;
if ($need) page(tx('inst_t'), '<p>' . h(tx('need')) . '</p><ul><li>' . implode('</li><li>', array_map('h', $need)) . '</li></ul>');

$err = ''; $v = ['db_host' => 'localhost', 'db_name' => '', 'db_user' => '', 'prefix' => 'nx_', 'name' => '', 'email' => '', 'ws' => lang() === 'tr' ? 'Çalışma Alanım' : 'My workspace', 'start' => 'empty'];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    foreach ($v as $k => $_) $v[$k] = field($k);
    $v['email'] = norm_email($v['email']); $pass = secret('password');
    if (!form_ok()) $err = tx('expired');
    elseif ($v['db_host'] === '' || $v['db_name'] === '' || $v['db_user'] === '' || $v['ws'] === '') $err = tx('missing');
    elseif (preg_match('/[;=]/', $v['db_host'] . $v['db_name'])) $err = tx('db_fail');
    elseif (!preg_match('/^[A-Za-z0-9_]{0,20}$/D', $v['prefix'])) $err = tx('bad_prefix');
    elseif (strlen($v['name']) < 3) $err = tx('bad_name');
    elseif (!filter_var($v['email'], FILTER_VALIDATE_EMAIL) || strlen($v['email']) > 190) $err = tx('bad_email');
    elseif ($w = weak_password($pass)) $err = tx($w);
    elseif (secret('again') !== $pass) $err = tx('pw_diff');
    else {
        $c = ['db_host' => $v['db_host'], 'db_name' => $v['db_name'], 'db_user' => $v['db_user'], 'db_pass' => secret('db_pass'), 'prefix' => $v['prefix'], 'recovery_code' => ''];
        try { setup_db($c); $err = ''; } catch (Throwable $e) { error_log('NEXUS setup: ' . $e->getMessage()); $err = tx('db_fail'); }
        if (!$err) {
            try { $old = setup_workspace($c, $v, $pass); } catch (Throwable $e) { error_log('NEXUS setup: ' . $e->getMessage()); $err = tx('db_err'); }
        }
        if (!$err) {
            $file = "<?php\n/* NEXUS settings. To reset a forgotten admin password, put a code of at least 12 characters in recovery_code,\n   open recover.php, then clear it again. */\nif (!defined('NEXUS')) { http_response_code(404); exit; }\nreturn " . var_export($c, true) . ";\n";
            $to = $old ? './?existing=1' : './?installed=1';
            $f = @fopen(__DIR__ . '/config.php', 'x');
            if ($f && fwrite($f, $file) !== false) { fclose($f); @chmod(__DIR__ . '/config.php', 0640); if (function_exists('opcache_invalidate')) @opcache_invalidate(__DIR__ . '/config.php', true); redirect($to); }
            page(tx('cfg_t'), '<p>' . h(tx('cfg_text')) . '</p><textarea readonly rows="14" aria-label="config.php">' . h($file) . '</textarea><p><a class="btn" href="' . $to . '">' . h(tx('go_login')) . '</a></p>', '', '', true);
        }
    }
}

function setup_db(array $c): void { $GLOBALS['nx_setup'] = [connect($c), $c['prefix']]; }
function run(string $sql, array $p = []): PDOStatement { [$d, $x] = $GLOBALS['nx_setup']; $s = $d->prepare(str_replace('{t}', $x, $sql)); $s->execute($p); return $s; }
/* Returns true when the database already holds a workspace, which is then left alone */
function setup_workspace(array $c, array $v, string $pass): bool {
    create_schema('run');
    if (run('SELECT 1 FROM {t}accounts LIMIT 1')->fetchColumn()) return true;
    $uid = $v['start'] === 'demo' ? 'deniz' : 'u1'; $rec = function ($type, $d, $k = null) { run('INSERT INTO {t}records (type, id, k, data, rev) VALUES (?,?,?,?,1)', [$type, $d['id'], $k, json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR)]); };
    $now = (int)(microtime(true) * 1000); $day = gmdate('Y-m-d');
    $GLOBALS['nx_setup'][0]->beginTransaction();
    try {
        foreach (['rev' => '1', 'seq' => '1', 'epoch' => bin2hex(random_bytes(6)), 'seed' => $v['start'] === 'demo' ? '1' : '', 'claim' => '0', 'schema' => '1', 'dummy' => password_hash(bin2hex(random_bytes(16)), PASSWORD_DEFAULT)] as $k => $x) run('INSERT INTO {t}meta (k, v) VALUES (?,?) ON DUPLICATE KEY UPDATE v = VALUES(v)', [$k, $x]);
        run('DELETE FROM {t}records');
        $rec('users', ['id' => $uid, 'name' => $v['name'], 'role' => tx('role'), 'dept' => tx('dept'), 'capacity' => 13, 'color' => '#6366F1', 'email' => $v['email'], 'joined' => $day]);
        $rec('projects', ['id' => 'p1', 'name' => tx('proj'), 'code' => 'PRJ', 'desc' => tx('proj_desc'), 'lead' => $uid, 'team' => [$uid], 'color' => '#6366F1', 'start' => $day, 'end' => gmdate('Y-m-d', time() + 90 * 86400), 'components' => [], 'created' => $now, 'milestones' => []]);
        $rec('meta', ['id' => 'settings', 'workspace' => $v['ws'], 'wip' => new stdClass, 'sprintDays' => 14, 'notify' => ['assigned' => true, 'comment' => true, 'status' => true, 'automation' => true]]);
        $rec('meta', ['id' => 'labels', 'list' => []]);
        run('INSERT INTO {t}accounts (user_id, email, hash, admin, created) VALUES (?,?,?,1,?)', [$uid, $v['email'], password_hash($pass, PASSWORD_DEFAULT), time()]);
        $GLOBALS['nx_setup'][0]->commit();
    } catch (Throwable $e) { $GLOBALS['nx_setup'][0]->rollBack(); throw $e; }
    return false;
}

$radio = function ($id, $t, $d) use ($v) { return '<label class="opt"><input type="radio" name="start" value="' . $id . '"' . ($v['start'] === $id ? ' checked' : '') . '><span><b>' . h($t) . '</b><small>' . h($d) . '</small></span></label>'; };
page(tx('inst_t'), '<p>' . h(tx('inst_text')) . '</p><form method="post">' . token_field()
    . '<fieldset><legend>' . h(tx('inst_db')) . '</legend>' . input('db_host', tx('db_host'), 'text', $v['db_host'], 'off', tx('db_host_h')) . input('db_name', tx('db_name'), 'text', $v['db_name'], 'off') . input('db_user', tx('db_user'), 'text', $v['db_user'], 'off') . input('db_pass', tx('db_pass'), 'password', '', 'off', '', false) . input('prefix', tx('prefix'), 'text', $v['prefix'], 'off', '', false) . '</fieldset>'
    . '<fieldset><legend>' . h(tx('inst_admin')) . '</legend>' . input('name', tx('name'), 'text', $v['name'], 'name') . input('email', tx('email'), 'email', $v['email'], 'username') . input('password', tx('password'), 'password', '', 'new-password', tx('pw_hint')) . input('again', tx('again'), 'password', '', 'new-password') . '</fieldset>'
    . '<fieldset class="one"><legend>' . h(tx('inst_ws')) . '</legend>' . input('ws', tx('ws_name'), 'text', $v['ws'], 'off') . '<div class="f" role="radiogroup" aria-label="' . h(tx('start')) . '">' . $radio('empty', tx('start_empty'), tx('start_empty_h')) . $radio('demo', tx('start_demo'), tx('start_demo_h')) . '</div></fieldset>'
    . '<button type="submit">' . h(tx('install')) . '</button></form>', $err, '', true);
