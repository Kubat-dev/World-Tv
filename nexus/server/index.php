<?php
/* Sign-in page, or the app with the current workspace */
declare(strict_types=1);
define('NEXUS', 1);
require __DIR__ . '/inc/bootstrap.php';
require __DIR__ . '/inc/page.php';
if (!config()) redirect('install.php');
need_db();
$me = session();

if (!$me) {
    $err = ''; $email = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $email = norm_email(field('email', 190)); $pass = secret('password');
        if (!form_ok()) $err = tx('expired');
        elseif (throttled($email)) { http_response_code(429); $err = tx('throttled'); }
        elseif ($a = check_login($email, $pass)) {
            if (password_needs_rehash($a['hash'], PASSWORD_DEFAULT)) q('UPDATE {t}accounts SET hash = ? WHERE id = ?', [password_hash($pass, PASSWORD_DEFAULT), $a['id']]);
            start_session((int)$a['id']); redirect('./');
        } else { failed($email); http_response_code(401); $err = tx('bad_login'); }
    }
    $note = isset($_GET['installed']) ? tx('done') : (isset($_GET['existing']) ? tx('exists') : '');
    page(tx('login_t'), '<form method="post" action="./">' . token_field() . input('email', tx('email'), 'email', $email, 'username') . input('password', tx('password'), 'password', '', 'current-password') . '<button type="submit">' . h(tx('login')) . '</button></form><p class="foot">' . h(tx('forgot')) . '</p>', $err, $note);
}
if ($me['must_change']) redirect('password.php');

require __DIR__ . '/inc/workspace.php';
security_headers();
header('Content-Type: text/html; charset=utf-8');
if (!ini_get('zlib.output_compression') && function_exists('ob_gzhandler')) ob_start('ob_gzhandler');
$boot = snapshot($me, -1, '', ['lang' => lang(), 'seed' => $me['admin'] && meta('seed') === '1', 'maxFile' => MAX_FILE]);
$html = file_get_contents(__DIR__ . '/inc/app.html');
$html = preg_replace_callback('/(src|href)="((?:js|css)\/[^"?]+)"/', function ($m) { return $m[1] . '="' . asset($m[2]) . '"'; }, $html);
/* The data sits in a non-executable script element; < is escaped so it cannot close it */
echo str_replace('<!-- boot -->', '<script type="application/json" id="nx-boot">' . str_replace('<', '\u003C', $boot) . '</script>', $html);
