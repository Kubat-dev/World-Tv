<?php
/* NEXUS server: shared setup, database, sessions, throttling. PHP 7.4+, MySQL 5.7+ / MariaDB 10.3+. */
declare(strict_types=1);
if (!defined('NEXUS')) { http_response_code(404); exit; }

ini_set('display_errors', '0');
error_reporting(E_ALL);
date_default_timezone_set('UTC');

const SESSION_DAYS = 14;
const COOKIE = 'nexus_session';
const MAX_FILE = 8388608;

class ApiError extends Exception {
    public $status; public $key;
    public function __construct(int $status, string $key) { parent::__construct($key); $this->status = $status; $this->key = $key; }
}

function config(): ?array {
    static $c = false;
    if ($c === false) { $f = dirname(__DIR__) . '/config.php'; $c = is_file($f) ? require $f : null; if (!is_array($c)) $c = null; }
    return $c;
}

function connect(array $c): PDO {
    $host = trim((string)$c['db_host']); $port = '';
    if (preg_match('/^([^:]+):(\d+)$/', $host, $m)) { $host = $m[1]; $port = ';port=' . $m[2]; }
    $dsn = $host !== '' && $host[0] === '/' ? "mysql:unix_socket=$host" : "mysql:host=$host$port";
    $db = new PDO("$dsn;dbname={$c['db_name']};charset=utf8mb4", $c['db_user'], $c['db_pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_TIMEOUT => 8,
    ]);
    $db->exec("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci, sql_mode='STRICT_ALL_TABLES,NO_ENGINE_SUBSTITUTION'");
    return $db;
}
function db(): PDO { static $d = null; return $d ?? ($d = connect(config())); }

/* {t} stands for the table prefix */
function q(string $sql, array $p = []): PDOStatement {
    $s = db()->prepare(str_replace('{t}', config()['prefix'] ?? 'nx_', $sql)); $s->execute($p); return $s;
}

function is_https(): bool {
    return (!empty($_SERVER['HTTPS']) && strtolower($_SERVER['HTTPS']) !== 'off') || strtolower($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https' || (int)($_SERVER['SERVER_PORT'] ?? 0) === 443;
}
function base_path(): string { $d = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')); return rtrim($d, '/') . '/'; }
function put_cookie(string $name, string $value, int $expires, bool $http = true): void {
    setcookie($name, $value, ['expires' => $expires, 'path' => base_path(), 'secure' => is_https(), 'httponly' => $http, 'samesite' => 'Lax']);
}
function security_headers(): void {
    header("Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
    header('X-Frame-Options: DENY'); header('X-Content-Type-Options: nosniff'); header('Referrer-Policy: same-origin'); header('Cache-Control: no-store');
}
function redirect(string $to): void { header('Location: ' . $to); exit; }
/* Form token: a random cookie that the form has to repeat */
function form_token(): string {
    static $t = null;
    if ($t === null) { $t = (string)($_COOKIE['nexus_form'] ?? ''); if (!preg_match('/^[a-f0-9]{32}$/', $t)) { $t = bin2hex(random_bytes(16)); put_cookie('nexus_form', $t, 0); } }
    return $t;
}
function form_ok(): bool { $c = (string)($_COOKIE['nexus_form'] ?? ''); return $c !== '' && is_string($_POST['token'] ?? null) && hash_equals($c, $_POST['token']); }
function field(string $k, int $max = 200): string { $v = $_POST[$k] ?? ''; return is_string($v) ? substr(trim($v), 0, $max) : ''; }
/* Passwords are never trimmed or cut; bcrypt reads 72 bytes, so longer ones are refused */
function secret(string $k): string { $v = $_POST[$k] ?? ''; return is_string($v) ? $v : ''; }
function weak_password(string $p): ?string { return strlen($p) < 10 ? 'pass_short' : (strlen($p) > 72 ? 'pass_long' : null); }
function norm_email(string $e): string { return strtolower(trim($e)); }

/* ---------- Sessions: random token in the cookie, only its hash in the database ---------- */
function start_session(int $account): void {
    $t = bin2hex(random_bytes(32)); $exp = time() + SESSION_DAYS * 86400;
    q('DELETE FROM {t}sessions WHERE expires < ?', [time()]);
    q('INSERT INTO {t}sessions (token, account, csrf, expires) VALUES (?,?,?,?)', [hash('sha256', $t), $account, bin2hex(random_bytes(16)), $exp]);
    q('UPDATE {t}accounts SET last_login = ? WHERE id = ?', [time(), $account]);
    put_cookie(COOKIE, $t, $exp);
}
function session(): ?array {
    static $s = false;
    if ($s !== false) return $s;
    $t = (string)($_COOKIE[COOKIE] ?? '');
    if (!preg_match('/^[a-f0-9]{64}$/', $t)) return $s = null;
    $h = hash('sha256', $t);
    $r = q('SELECT s.token, s.csrf, s.expires, a.id, a.user_id, a.email, a.admin, a.must_change FROM {t}sessions s JOIN {t}accounts a ON a.id = s.account WHERE s.token = ? AND s.expires > ? AND a.active = 1', [$h, time()])->fetch();
    if (!$r) return $s = null;
    if ($r['expires'] < time() + (SESSION_DAYS - 1) * 86400) { $exp = time() + SESSION_DAYS * 86400; q('UPDATE {t}sessions SET expires = ? WHERE token = ?', [$exp, $h]); put_cookie(COOKIE, $t, $exp); }
    return $s = $r;
}
function end_session(): void {
    $t = (string)($_COOKIE[COOKIE] ?? '');
    if ($t !== '') q('DELETE FROM {t}sessions WHERE token = ?', [hash('sha256', $t)]);
    put_cookie(COOKIE, '', 1);
}

/* ---------- Brute-force brake: failures are counted per address, and per address and account together ---------- */
function throttled(string $email): bool {
    $since = time() - 900;
    q('DELETE FROM {t}attempts WHERE at < ?', [$since]);
    $n = function ($k) { return (int)q('SELECT COUNT(*) FROM {t}attempts WHERE k = ?', [$k])->fetchColumn(); };
    return $n('i' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '')) >= 30 || $n('e' . hash('sha256', $email . '|' . ($_SERVER['REMOTE_ADDR'] ?? ''))) >= 8;
}
function failed(string $email): void {
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    foreach (['i' . hash('sha256', $ip), 'e' . hash('sha256', $email . '|' . $ip)] as $k) q('INSERT INTO {t}attempts (k, at) VALUES (?,?)', [$k, time()]);
}
/* Returns the account, or null. Takes the same time whether or not the address exists */
function check_login(string $email, string $pass): ?array {
    $a = q('SELECT * FROM {t}accounts WHERE email = ?', [$email])->fetch();
    $ok = password_verify($pass, $a ? $a['hash'] : meta('dummy'));
    return $a && $ok && $a['active'] ? $a : null;
}
/* Ends every other session of the account */
function set_password(int $id, string $pass, bool $must = false, ?string $keep = null): void {
    q('UPDATE {t}accounts SET hash = ?, must_change = ? WHERE id = ?', [password_hash($pass, PASSWORD_DEFAULT), $must ? 1 : 0, $id]);
    q('DELETE FROM {t}sessions WHERE account = ? AND token <> ?', [$id, $keep ?? '']);
}

/* ---------- Schema ---------- */
/* The installer passes its own query function, because no config exists yet */
function create_schema(callable $q): void {
    $e = ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    $id = 'VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin';
    $q("CREATE TABLE IF NOT EXISTS {t}meta (k VARCHAR(40) CHARACTER SET ascii NOT NULL PRIMARY KEY, v VARCHAR(255) NOT NULL)$e");
    $q("CREATE TABLE IF NOT EXISTS {t}records (n BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, type VARCHAR(16) CHARACTER SET ascii NOT NULL, id $id NOT NULL, owner $id NULL, k VARCHAR(20) CHARACTER SET ascii NULL, data MEDIUMTEXT NOT NULL, rev BIGINT UNSIGNED NOT NULL, deleted TINYINT NOT NULL DEFAULT 0, UNIQUE KEY type_id (type, id), KEY rev (rev), KEY k (k))$e");
    $q("CREATE TABLE IF NOT EXISTS {t}accounts (id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, user_id $id NOT NULL UNIQUE, email VARCHAR(190) NOT NULL UNIQUE, hash VARCHAR(255) NOT NULL, admin TINYINT NOT NULL DEFAULT 0, active TINYINT NOT NULL DEFAULT 1, must_change TINYINT NOT NULL DEFAULT 0, last_login INT UNSIGNED NULL, created INT UNSIGNED NOT NULL)$e");
    $q("CREATE TABLE IF NOT EXISTS {t}sessions (token CHAR(64) CHARACTER SET ascii NOT NULL PRIMARY KEY, account INT UNSIGNED NOT NULL, csrf CHAR(32) NOT NULL, expires INT UNSIGNED NOT NULL, KEY account (account))$e");
    $q("CREATE TABLE IF NOT EXISTS {t}attempts (n BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, k CHAR(65) CHARACTER SET ascii NOT NULL, at INT UNSIGNED NOT NULL, KEY k (k), KEY at (at))$e");
    $q("CREATE TABLE IF NOT EXISTS {t}files (id $id NOT NULL PRIMARY KEY, name VARCHAR(255) NOT NULL, size INT UNSIGNED NOT NULL, account INT UNSIGNED NOT NULL, at INT UNSIGNED NOT NULL, body MEDIUMBLOB NOT NULL)$e");
}
function meta(string $k, string $d = ''): string { $v = q('SELECT v FROM {t}meta WHERE k = ?', [$k])->fetchColumn(); return $v === false ? $d : (string)$v; }
function set_meta(string $k, string $v): void { q('INSERT INTO {t}meta (k, v) VALUES (?,?) ON DUPLICATE KEY UPDATE v = VALUES(v)', [$k, $v]); }
