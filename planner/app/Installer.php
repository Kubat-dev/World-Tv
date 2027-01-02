<?php
declare(strict_types=1);

final class Installer
{
    /** Uygulanmamış göçleri sırayla çalıştırır. */
    public static function migrate(): array
    {
        Db::q('CREATE TABLE IF NOT EXISTS migrations (name VARCHAR(120) PRIMARY KEY, applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP) DEFAULT CHARSET=utf8mb4');
        $done = Db::q('SELECT name FROM migrations')->fetchAll(PDO::FETCH_COLUMN);
        $ran = [];
        foreach (glob(ROOT . '/database/migrations/*.sql') as $f) {
            $name = basename($f);
            if (in_array($name, $done, true)) continue;
            foreach (preg_split('/;\s*(\r?\n|$)/', (string) file_get_contents($f)) as $sql) {
                if (trim($sql) === '') continue;
                if (preg_match('/^\s*CREATE TABLE/i', $sql)) $sql .= ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
                Db::pdo()->exec($sql);
            }
            Db::insert('migrations', ['name' => $name]);
            $ran[] = $name;
        }
        return $ran;
    }

    public static function install(array $db, string $appUrl, string $name, string $email, string $pass): ?string
    {
        if (!filter_var($appUrl, FILTER_VALIDATE_URL)) throw new AppError('Site adresi https:// ile başlayan tam bir adres olmalı.');
        Auth::validateNew($name, $email, $pass);
        try { Db::connect($db); }
        catch (PDOException $e) { throw new AppError('Veritabanına bağlanılamadı: ' . $e->getMessage()); }
        self::migrate();
        if (!Db::val("SELECT COUNT(*) FROM users WHERE role='admin'")) {
            $id = Auth::create($name, $email, $pass, 'admin');
            Db::update('users', ['email_verified_at' => utc()], ['id' => $id]);
        }
        $c = require ROOT . '/config/config.example.php';
        $c['app']['url'] = rtrim($appUrl, '/');
        $c['db'] = $db;
        $c['mail']['from'] = 'planner@' . preg_replace('/^www\./', '', (string) parse_url($appUrl, PHP_URL_HOST));
        $php = "<?php\nreturn " . var_export($c, true) . ";\n";
        $f = ROOT . '/config/config.php';
        if (@file_put_contents($f, $php, LOCK_EX) === false) return $php;   // klasör yazılabilir değil: içeriği ekranda ver
        @chmod($f, 0640);
        return null;
    }
}
