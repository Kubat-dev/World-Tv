<?php
declare(strict_types=1);

// Geliştirme sunucusu (php -S) statik dosyaları kendi versin
if (PHP_SAPI === 'cli-server' && is_file(__DIR__ . parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)) && $_SERVER['REQUEST_URI'] !== '/') return false;
if (PHP_SAPI === 'cli-server') $_SERVER['SCRIPT_NAME'] = '/index.php';

require dirname(__DIR__) . '/app/bootstrap.php';

header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('X-Frame-Options: DENY');
header('Permissions-Policy: camera=(), microphone=(), geolocation=()');
if (Auth::https()) header('Strict-Transport-Security: max-age=31536000');

$method = $_SERVER['REQUEST_METHOD'];
$path = rawurldecode((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
$path = '/' . trim(substr($path, strlen(base_path())), '/');
$api = str_starts_with($path, '/api/');

try {
    // Takvim aboneliği: oturumsuz, gizli anahtarla
    if (cfg() && preg_match('#^/takvim/([a-f0-9]{40})\.ics$#', $path, $x)) {
        $u = Db::one('SELECT * FROM users WHERE feed_token=? AND active=1', [$x[1]]) ?? throw new AppError('Takvim bulunamadı.', 404);
        date_default_timezone_set($u['timezone']);
        header('Content-Type: text/calendar; charset=utf-8');
        header('Content-Disposition: inline; filename="planner.ics"');
        exit(Calendar::ics($u));
    }
    Auth::start();
    if (!cfg()) Account::install($method === 'POST');
    if ($api) Api::handle($method, substr($path, 5));

    $post = $method === 'POST';
    if (!$post && !in_array($method, ['GET', 'HEAD'], true)) throw new AppError('Desteklenmeyen işlem.', 405);
    match ($path) {
        '/giris' => Account::login($post), '/giris/kod' => Account::code($post), '/kayit' => Account::register($post),
        '/sifremi-unuttum' => Account::forgot($post), '/sifre-sifirla' => Account::reset($post), '/dogrula' => Account::verify(),
        default => null,
    };
    if (!Auth::user()) redirect('/giris');
    if ($post && $path === '/cikis') { csrf_check(); Auth::logout(); redirect('/giris'); }

    $routes = [
        '/' => fn() => Pages::day(today()),
        '/gun/(\d{4}-\d\d-\d\d)' => [Pages::class, 'day'],
        '/hafta' => fn() => Pages::week(today()),
        '/hafta/(\d{4}-\d\d-\d\d)' => [Pages::class, 'week'],
        '/ay' => fn() => Pages::monthCal(date('Y-m')),
        '/ay/(\d{4}-\d\d)' => [Pages::class, 'monthCal'],
        '/ay/(\d{4}-\d\d)/hedef' => [Pages::class, 'monthGoals'],
        '/ay/(\d{4}-\d\d)/butce' => [Pages::class, 'monthBudget'],
        '/yil/(\d{4})' => [Pages::class, 'yearCal'],
        '/yil/(\d{4})/tatiller' => [Pages::class, 'holidays'],
        '/yil/(\d{4})/hedefler' => [Pages::class, 'yearGoals'],
        '/yil/(\d{4})/ceyrekler' => [Pages::class, 'quarters'],
        '/yil/(\d{4})/ozet' => [Pages::class, 'stats'],
        '/gorevler' => [Pages::class, 'tasks'],
        '/dogum-gunleri' => [Pages::class, 'birthdays'],
        '/liste' => [Pages::class, 'media'],
        '/notlar' => [Pages::class, 'notes'],
        '/notlar/(\d{1,9})' => [Pages::class, 'notes'],
        '/ara' => [Pages::class, 'search'],
        '/butce-(\d{4})\.csv' => [Pages::class, 'csv'],
        '/ayarlar' => fn() => Account::settings($post),
        '/yonetim' => fn() => Account::admin($post),
        '/yedek.json' => function (): never {
            header('Content-Disposition: attachment; filename="planner-yedek-' . today() . '.json"');
            json_out(Backup::export(Auth::id()));
        },
    ];
    foreach ($routes as $r => $fn) if (preg_match('#^' . $r . '$#', $path, $x)) { array_shift($x); $fn(...$x); }
    throw new AppError('Sayfa bulunamadı.', 404);
} catch (Throwable $e) {
    $known = $e instanceof AppError;
    $code = $known ? $e->getCode() : 500;
    if (!$known) error_log((string) $e);
    $msg = $known ? $e->getMessage() : (cfg('app.debug') ? (string) $e : 'Bir şeyler ters gitti. Birazdan tekrar dene.');
    if ($api) json_out(['error' => $msg], $code);
    http_response_code($code);
    echo partial('cover', ['title' => 'Hata', 'content' => '<h2>' . ($code === 404 ? 'Bu sayfa planda yok' : 'Bir sorun çıktı') . '</h2><p class="pre">' . e($msg) . '</p><p><a class="btn light" href="' . e(url('/')) . '">Bugüne dön</a></p>']);
}
