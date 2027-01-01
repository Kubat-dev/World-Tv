<?php
/* Change password; also the forced step after a temporary one */
declare(strict_types=1);
define('NEXUS', 1);
require __DIR__ . '/inc/bootstrap.php';
require __DIR__ . '/inc/page.php';
if (!config()) redirect('install.php');
need_db();
$me = session(); if (!$me) redirect('./');
$first = (bool)$me['must_change']; $err = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!form_ok()) $err = tx('expired');
    elseif (isset($_POST['logout'])) { end_session(); redirect('./'); }
    else {
        $old = secret('old'); $new = secret('new');
        $hash = (string)q('SELECT hash FROM {t}accounts WHERE id = ?', [$me['id']])->fetchColumn();
        if (throttled($me['email'])) $err = tx('throttled');
        elseif (!$first && !password_verify($old, $hash)) { failed($me['email']); $err = tx('pw_wrong'); }
        elseif ($w = weak_password($new)) $err = tx($w);
        elseif ($new !== secret('again')) $err = tx('pw_diff');
        elseif (password_verify($new, $hash)) $err = tx('pw_same');
        else { set_password((int)$me['id'], $new, false, $me['token']); redirect('./'); }
    }
}
page(tx('pw_t'), ($first ? '<p>' . h(tx('pw_first')) . '</p>' : '') . '<form method="post">' . token_field() . '<input type="email" name="u" value="' . h($me['email']) . '" autocomplete="username" hidden>'
    . ($first ? '' : input('old', tx('pw_old'), 'password', '', 'current-password')) . input('new', tx('pw_new'), 'password', '', 'new-password', tx('pw_hint')) . input('again', tx('pw_again'), 'password', '', 'new-password')
    . '<button type="submit">' . h(tx('pw_save')) . '</button></form><p class="foot">' . ($first ? '<form method="post">' . token_field() . '<button class="link" name="logout" value="1">' . h(tx('logout')) . '</button></form>' : '<a href="./">' . h(tx('back')) . '</a>') . '</div>', $err);
