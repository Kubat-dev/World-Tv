<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') exit(1);
require dirname(__DIR__) . '/app/bootstrap.php';

$a = [];
foreach (array_slice($argv, 2) as $x) if (preg_match('/^--([a-z-]+)=(.*)$/s', $x, $y)) $a[$y[1]] = $y[2];
try {
    switch ($argv[1] ?? '') {
        case 'install':
            if (cfg()) throw new AppError('Zaten kurulu: config/config.php var.');
            $r = Installer::install(['host' => $a['db-host'] ?? 'localhost', 'port' => (int) ($a['db-port'] ?? 3306), 'name' => $a['db-name'] ?? '', 'user' => $a['db-user'] ?? '', 'pass' => $a['db-pass'] ?? ''],
                $a['url'] ?? '', $a['name'] ?? '', $a['email'] ?? '', $a['password'] ?? '');
            echo $r === null ? "Kurulum tamam.\n" : "config/ yazılamadı, içeriği elle kaydet:\n$r";
            break;
        case 'migrate':
            echo ($m = Installer::migrate()) ? 'Uygulandı: ' . implode(', ', $m) . "\n" : "Veritabanı güncel.\n";
            break;
        case 'cron':
            Cron::run();
            break;
        default:
            echo "php bin/console.php install --db-name= --db-user= --db-pass= --url= --name= --email= --password=\nphp bin/console.php migrate\nphp bin/console.php cron      (5 dakikada bir çalıştır)\n";
    }
} catch (Throwable $e) {
    fwrite(STDERR, ($e instanceof AppError ? $e->getMessage() : $e) . "\n");
    exit(1);
}
