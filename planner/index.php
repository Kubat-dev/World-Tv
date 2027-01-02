<?php
// Bu dosya yalnızca kök .htaccess eksikse ya da etkisizse çalışır:
// eksik kuralı ekler, olmuyorsa uygulamayı /public/ adresinden açar.
$f = __DIR__ . '/.htaccess';
$rule = 'RewriteRule ^(?!public/)(.*)$ public/$1 [L]';
$old = is_file($f) ? (string) file_get_contents($f) : '';
$base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/');
header('Cache-Control: no-store');
if (!str_contains($old, $rule) && !isset($_GET['kuruldu'])
    && @file_put_contents($f, ($old === '' ? '' : rtrim($old) . "\n\n") . "Options -Indexes\nRewriteEngine On\n$rule\n", LOCK_EX) !== false) {
    header("Location: $base/?kuruldu=1", true, 302);
    exit;
}
header("Location: $base/public/", true, 302);
