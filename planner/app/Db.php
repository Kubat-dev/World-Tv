<?php
declare(strict_types=1);

final class Db
{
    private static ?PDO $pdo = null;

    public static function connect(array $c): PDO
    {
        $dsn = "mysql:host={$c['host']};port={$c['port']};dbname={$c['name']};charset=utf8mb4";
        $pdo = new PDO($dsn, $c['user'], $c['pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        $pdo->exec("SET time_zone='+00:00', sql_mode='STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION', NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
        return self::$pdo = $pdo;
    }

    public static function pdo(): PDO { return self::$pdo ?? self::connect(cfg('db')); }

    public static function q(string $sql, array $p = []): PDOStatement
    {
        $s = self::pdo()->prepare($sql);
        $s->execute($p);
        return $s;
    }
    public static function all(string $sql, array $p = []): array { return self::q($sql, $p)->fetchAll(); }
    public static function one(string $sql, array $p = []): ?array { return self::q($sql, $p)->fetch() ?: null; }
    public static function val(string $sql, array $p = []): mixed { $v = self::q($sql, $p)->fetchColumn(); return $v === false ? null : $v; }
    /** İlk sütun anahtar, ikinci sütun değer */
    public static function pairs(string $sql, array $p = []): array { return self::q($sql, $p)->fetchAll(PDO::FETCH_KEY_PAIR); }

    /** Sütun adları yalnızca koddan gelir, istekten asla doğrudan alınmaz. */
    public static function insert(string $t, array $d): int
    {
        $cols = '`' . implode('`,`', array_keys($d)) . '`';
        self::q("INSERT INTO `$t` ($cols) VALUES (" . implode(',', array_fill(0, count($d), '?')) . ')', array_values($d));
        return (int) self::pdo()->lastInsertId();
    }

    public static function upsert(string $t, array $d, array $update): void
    {
        $cols = '`' . implode('`,`', array_keys($d)) . '`';
        $set = implode(',', array_map(fn($c) => "`$c`=VALUES(`$c`)", $update));
        self::q("INSERT INTO `$t` ($cols) VALUES (" . implode(',', array_fill(0, count($d), '?')) . ") ON DUPLICATE KEY UPDATE $set", array_values($d));
    }

    public static function update(string $t, array $d, array $where): void
    {
        $f = fn(array $a, string $sep) => implode($sep, array_map(fn($c) => "`$c`=?", array_keys($a)));
        self::q("UPDATE `$t` SET {$f($d, ',')} WHERE {$f($where, ' AND ')}", [...array_values($d), ...array_values($where)]);
    }

    public static function tx(callable $fn): mixed
    {
        $pdo = self::pdo();
        $pdo->beginTransaction();
        try { $r = $fn(); $pdo->commit(); return $r; }
        catch (Throwable $e) { if ($pdo->inTransaction()) $pdo->rollBack(); throw $e; }
    }
}
