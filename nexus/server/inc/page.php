<?php
/* Sign-in, password and setup pages: shared frame and texts in Turkish and English */
declare(strict_types=1);
if (!defined('NEXUS')) { http_response_code(404); exit; }

const TEXT = [
    'tr' => [
        'email' => 'E-posta', 'password' => 'Şifre', 'login' => 'Giriş yap', 'login_t' => 'NEXUS’a giriş yapın', 'forgot' => 'Şifrenizi unuttuysanız çalışma alanı yöneticinizden yeni bir şifre isteyin.',
        'bad_login' => 'E-posta veya şifre hatalı.', 'throttled' => 'Çok fazla hatalı deneme yapıldı. 15 dakika sonra tekrar deneyin.', 'expired' => 'Sayfanın süresi doldu. Tekrar deneyin.',
        'pw_t' => 'Yeni şifre belirleyin', 'pw_first' => 'Geçici şifreyle girdiniz. Devam etmek için kendi şifrenizi belirleyin.', 'pw_old' => 'Mevcut şifre', 'pw_new' => 'Yeni şifre', 'pw_again' => 'Yeni şifre (tekrar)', 'pw_hint' => 'En az 10 karakter.', 'pw_save' => 'Şifreyi kaydet', 'back' => 'Uygulamaya dön', 'logout' => 'Çıkış yap',
        'pass_short' => 'Şifre en az 10 karakter olmalı.', 'pass_long' => 'Şifre çok uzun.', 'pw_diff' => 'İki şifre aynı değil.', 'pw_wrong' => 'Mevcut şifre hatalı.', 'pw_same' => 'Yeni şifre eskisinden farklı olmalı.',
        'rec_t' => 'Yönetici şifresini sıfırla', 'rec_text' => 'config.php dosyasındaki kurtarma kodunu girin.', 'rec_code' => 'Kurtarma kodu', 'rec_bad' => 'E-posta veya kurtarma kodu hatalı.', 'rec_done' => 'Şifre değişti. Kurtarma kodunu config.php dosyasından silin, sonra giriş yapın.',
        'inst_t' => 'NEXUS kurulumu', 'inst_text' => 'Veritabanı bilgilerini ve ilk yönetici hesabını girin.', 'inst_db' => 'Veritabanı', 'db_host' => 'Sunucu', 'db_host_h' => 'Çoğu sunucuda localhost', 'db_name' => 'Veritabanı adı', 'db_user' => 'Kullanıcı adı', 'db_pass' => 'Veritabanı şifresi', 'prefix' => 'Tablo öneki',
        'inst_admin' => 'Yönetici hesabı', 'again' => 'Şifre (tekrar)', 'name' => 'Ad soyad', 'inst_ws' => 'Çalışma alanı', 'ws_name' => 'Çalışma alanı adı', 'start' => 'Başlangıç verisi', 'start_empty' => 'Boş başla', 'start_empty_h' => 'Tek bir boş projeyle açılır.', 'start_demo' => 'Örnek verilerle başla', 'start_demo_h' => 'İncelemek için 5 proje ve 140 iş yüklenir.', 'install' => 'Kur',
        'need' => 'Kurulum için sunucuda eksik olanlar', 'need_php' => 'PHP 7.4 veya üzeri', 'need_ext' => 'PHP eklentisi: ', 'db_fail' => 'Veritabanına bağlanılamadı. Sunucu, ad, kullanıcı ve şifreyi kontrol edin.', 'db_err' => 'Tablolar oluşturulamadı. Kullanıcının bu veritabanında tüm yetkileri olduğundan emin olun (MySQL 5.7 veya MariaDB 10.3 ve üzeri).', 'bad_email' => 'Geçerli bir e-posta adresi yazın.', 'bad_name' => 'Ad en az 3 karakter olmalı.', 'bad_prefix' => 'Önek harf, rakam ve alt çizgi içerebilir.', 'missing' => 'Tüm zorunlu alanları doldurun.',
        'cfg_t' => 'Son bir adım', 'cfg_text' => 'Klasöre yazma izni olmadığı için config.php oluşturulamadı. Aşağıdaki içeriği config.php adıyla index.php’nin yanına kaydedin, sonra devam edin.', 'go_login' => 'Giriş sayfasına git', 'exists' => 'Bu veritabanında zaten bir NEXUS kurulumu var. Ona bağlanıldı, veriler korundu.', 'done' => 'Kurulum tamamlandı. Giriş yapabilirsiniz.',
        'proj' => 'İlk Proje', 'proj_desc' => 'Adını, ekibini ve tarihlerini Projeyi düzenle menüsünden değiştirin.', 'down_t' => 'Veritabanına ulaşılamıyor', 'down' => 'NEXUS veritabanına bağlanamadı. Birazdan tekrar deneyin. Sorun sürerse config.php içindeki bilgileri kontrol edin.', 'role' => 'Yönetici', 'dept' => 'Genel',
    ],
    'en' => [
        'email' => 'Email', 'password' => 'Password', 'login' => 'Sign in', 'login_t' => 'Sign in to NEXUS', 'forgot' => 'Forgot your password? Ask your workspace admin for a new one.',
        'bad_login' => 'The email or password is not correct.', 'throttled' => 'Too many failed attempts. Try again in 15 minutes.', 'expired' => 'This page has expired. Try again.',
        'pw_t' => 'Set a new password', 'pw_first' => 'You signed in with a temporary password. Set your own to continue.', 'pw_old' => 'Current password', 'pw_new' => 'New password', 'pw_again' => 'New password (again)', 'pw_hint' => 'At least 10 characters.', 'pw_save' => 'Save password', 'back' => 'Back to the app', 'logout' => 'Sign out',
        'pass_short' => 'Use at least 10 characters.', 'pass_long' => 'This password is too long.', 'pw_diff' => 'The two passwords do not match.', 'pw_wrong' => 'The current password is not correct.', 'pw_same' => 'The new password must differ from the old one.',
        'rec_t' => 'Reset an admin password', 'rec_text' => 'Enter the recovery code from config.php.', 'rec_code' => 'Recovery code', 'rec_bad' => 'The email or recovery code is not correct.', 'rec_done' => 'Password changed. Remove the recovery code from config.php, then sign in.',
        'inst_t' => 'Set up NEXUS', 'inst_text' => 'Enter your database details and the first admin account.', 'inst_db' => 'Database', 'db_host' => 'Host', 'db_host_h' => 'localhost on most servers', 'db_name' => 'Database name', 'db_user' => 'User name', 'db_pass' => 'Database password', 'prefix' => 'Table prefix',
        'inst_admin' => 'Admin account', 'again' => 'Password (again)', 'name' => 'Full name', 'inst_ws' => 'Workspace', 'ws_name' => 'Workspace name', 'start' => 'Starting data', 'start_empty' => 'Start empty', 'start_empty_h' => 'Opens with one empty project.', 'start_demo' => 'Start with sample data', 'start_demo_h' => 'Loads 5 projects and 140 issues to explore.', 'install' => 'Install',
        'need' => 'Missing on this server', 'need_php' => 'PHP 7.4 or newer', 'need_ext' => 'PHP extension: ', 'db_fail' => 'Could not connect to the database. Check the host, name, user and password.', 'db_err' => 'Could not create the tables. Make sure the user has all privileges on this database (MySQL 5.7 or MariaDB 10.3 and newer).', 'bad_email' => 'Enter a valid email address.', 'bad_name' => 'The name needs at least 3 characters.', 'bad_prefix' => 'The prefix can hold letters, digits and underscores.', 'missing' => 'Fill in all required fields.',
        'cfg_t' => 'One more step', 'cfg_text' => 'The folder is not writable, so config.php could not be created. Save the text below as config.php next to index.php, then continue.', 'go_login' => 'Go to sign-in', 'exists' => 'This database already holds a NEXUS workspace. It was connected and its data kept.', 'done' => 'Setup is complete. You can sign in.',
        'proj' => 'First project', 'proj_desc' => 'Change its name, team and dates from Edit project.', 'down_t' => 'The database cannot be reached', 'down' => 'NEXUS could not connect to its database. Try again in a moment. If this continues, check the details in config.php.', 'role' => 'Admin', 'dept' => 'General',
    ],
];
function lang(): string {
    static $l = null; if ($l) return $l;
    $g = $_GET['lang'] ?? ''; if ($g === 'tr' || $g === 'en') { put_cookie('nexus_lang', $g, time() + 31536000, false); return $l = $g; }
    $c = $_COOKIE['nexus_lang'] ?? ''; if ($c === 'tr' || $c === 'en') return $l = $c;
    return $l = preg_match('/(^|,)\s*tr\b/i', (string)($_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? '')) ? 'tr' : 'en';
}
function tx(string $k): string { return TEXT[lang()][$k] ?? $k; }
function h(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function asset(string $p): string { $f = dirname(__DIR__) . '/' . $p; return $p . (is_file($f) ? '?v=' . filemtime($f) : ''); }

function input(string $id, string $label, string $type = 'text', string $value = '', string $auto = '', string $hint = '', bool $req = true): string {
    return '<div class="f"><label for="' . $id . '">' . h($label) . '</label><input id="' . $id . '" name="' . $id . '" type="' . $type . '" value="' . h($value) . '"' . ($auto ? ' autocomplete="' . $auto . '"' : '') . ($req ? ' required' : '') . ($hint ? ' aria-describedby="' . $id . '-h"' : '') . '>' . ($hint ? '<small id="' . $id . '-h">' . h($hint) . '</small>' : '') . '</div>';
}
function page(string $title, string $body, string $error = '', string $note = '', bool $wide = false): void {
    security_headers(); header('Content-Type: text/html; charset=utf-8');
    $self = basename($_SERVER['SCRIPT_NAME'] ?? ''); $self = $self === 'index.php' ? './' : $self; $l = lang();
    echo '<!DOCTYPE html><html lang="' . $l . '"><head><meta charset="utf-8"><title>' . h($title) . ' · NEXUS</title><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><link rel="icon" href="assets/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="' . asset('css/auth.css') . '"></head><body><main class="' . ($wide ? 'wide' : '') . '"><header><img src="assets/icon.svg" alt="" width="34" height="34"><b>NEXUS</b><nav aria-label="Dil / Language"><a href="' . $self . '?lang=tr" lang="tr"' . ($l === 'tr' ? ' aria-current="true"' : '') . '>TR</a><a href="' . $self . '?lang=en" lang="en"' . ($l === 'en' ? ' aria-current="true"' : '') . '>EN</a></nav></header><h1>' . h($title) . '</h1>'
        . ($note ? '<p class="note">' . h($note) . '</p>' : '') . ($error ? '<p class="err" role="alert">' . h($error) . '</p>' : '') . $body . '</main></body></html>';
    exit;
}
function token_field(): string { return '<input type="hidden" name="token" value="' . form_token() . '">'; }
/* Opens the database or shows a plain explanation */
function need_db(): void {
    try { db(); } catch (Throwable $e) { error_log('NEXUS: ' . $e->getMessage()); http_response_code(503); page(tx('down_t'), '<p>' . h(tx('down')) . '</p>'); }
}
