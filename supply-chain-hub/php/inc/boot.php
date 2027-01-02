<?php
/** Settings, database access and small helpers shared by the site and the installer. */
declare(strict_types=1);

const ROOT = __DIR__ . '/..';
ini_set('display_errors', '0');
ini_set('log_errors', '1');
ini_set('serialize_precision', '-1');
mb_internal_encoding('UTF-8');

/** The settings written by the installer, or null before that. The installer passes them in as it writes them. */
function settings(?array $set = null): ?array
{
    static $config = false;
    if ($set) $config = $set;
    if ($config === false) $config = is_file(ROOT . '/config.php') ? require ROOT . '/config.php' : null;
    return $config;
}
function config(): ?array { return settings(); }

function connect(array $c): PDO
{
    $port = empty($c['port']) ? '' : ';port=' . (int) $c['port'];
    return new PDO("mysql:host={$c['host']}$port;dbname={$c['name']};charset=utf8mb4", $c['user'], $c['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_TIMEOUT => 10,
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET time_zone = '+00:00', sql_mode = 'STRICT_TRANS_TABLES,NO_ENGINE_SUBSTITUTION'",
    ]);
}

function db(?PDO $set = null): PDO
{
    static $pdo = null;
    if ($set) $pdo = $set;
    return $pdo ??= connect(config());
}

/** Runs SQL in which {name} stands for a table, with the prefix from the settings. */
function q(string $sql, array $args = []): PDOStatement
{
    $sql = preg_replace_callback('/\{(\w+)\}/', fn($m) => '`' . (config()['prefix'] ?? 'hub_') . $m[1] . '`', $sql);
    $st = db()->prepare($sql);
    $st->execute(array_values($args));
    return $st;
}
function rows(string $sql, array $args = []): array { return q($sql, $args)->fetchAll(); }
function row(string $sql, array $args = []): ?array { return q($sql, $args)->fetch() ?: null; }
function value(string $sql, array $args = []) { $v = q($sql, $args)->fetchColumn(); return $v === false ? null : $v; }
/** "?,?,?" for an IN list; an empty list matches nothing. */
function marks(array $list): string { return $list ? implode(',', array_fill(0, count($list), '?')) : 'NULL'; }

/** All or nothing. */
function transaction(callable $work)
{
    db()->beginTransaction();
    try {
        $result = $work();
        db()->commit();
        return $result;
    } catch (Throwable $e) {
        if (db()->inTransaction()) db()->rollBack();
        throw $e;
    }
}

function encode($v): string { return json_encode($v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR); }
function decode(?string $json) { return $json === null ? null : json_decode($json, true, 64, JSON_THROW_ON_ERROR); }
function iso(?string $date): ?string { return $date === null ? null : str_replace(' ', 'T', strlen($date) === 10 ? "$date 00:00:00" : $date) . 'Z'; }

/** Lower-case without accents, the same as fold() in src/lib/text.ts. The table is made by scripts/php.ts. */
function fold(string $s): string
{
    static $map = null;
    $map ??= require __DIR__ . '/fold.php';
    $s = preg_replace('/\p{M}/u', '', strtr(mb_strtolower(strtr($s, ['İ' => 'i', 'I' => 'i', 'ı' => 'i'])), $map));
    return trim(preg_replace('/[^\p{L}\p{N}]+/u', ' ', $s));
}

/** The folder the site lives in: "" at the top of a domain, "/hub" below it. */
function base(): string { return rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/'); }
/** Also true behind a proxy that ends the encryption. */
function https(): bool { return ($_SERVER['HTTPS'] ?? 'off') !== 'off' || strtolower($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https'; }
function h(string $s): string { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); }
