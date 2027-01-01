<?php
/* Way back in for an admin who forgot the password: works only while config.php holds a recovery code */
declare(strict_types=1);
define('NEXUS', 1);
require __DIR__ . '/inc/bootstrap.php';
require __DIR__ . '/inc/page.php';
$code = (string)(config()['recovery_code'] ?? '');
if (strlen($code) < 12) { http_response_code(404); exit; }
need_db(); $err = ''; $email = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = norm_email(field('email', 190)); $new = secret('new');
    if (!form_ok()) $err = tx('expired');
    elseif (throttled('recover')) $err = tx('throttled');
    else {
        $a = q('SELECT id FROM {t}accounts WHERE email = ? AND admin = 1', [$email])->fetch();
        if (!hash_equals($code, secret('code')) || !$a) { failed('recover'); $err = tx('rec_bad'); }
        elseif ($w = weak_password($new)) $err = tx($w);
        else { set_password((int)$a['id'], $new); q('UPDATE {t}accounts SET active = 1 WHERE id = ?', [$a['id']]); page(tx('rec_t'), '<p><a class="btn" href="./">' . h(tx('go_login')) . '</a></p>', '', tx('rec_done')); }
    }
}
page(tx('rec_t'), '<p>' . h(tx('rec_text')) . '</p><form method="post">' . token_field() . input('email', tx('email'), 'email', $email, 'username') . input('code', tx('rec_code'), 'password', '', 'off') . input('new', tx('pw_new'), 'password', '', 'new-password', tx('pw_hint')) . '<button type="submit">' . h(tx('pw_save')) . '</button></form>', $err);
