<?php
declare(strict_types=1);

/** Kullanıcıya gösterilecek hata; kodu HTTP durumu olur. */
class AppError extends RuntimeException
{
    public function __construct(string $msg, int $status = 422) { parent::__construct($msg, $status); }
}

function cfg(?string $path = null, mixed $default = null): mixed
{
    $c = $GLOBALS['planner_cfg'] ??= is_file($f = ROOT . '/config/config.php') ? require $f : [];
    if ($path === null) return $c;
    $v = $c;
    foreach (explode('.', $path) as $k) {
        if (!is_array($v) || !array_key_exists($k, $v)) return $default;
        $v = $v[$k];
    }
    return $v;
}

/** config.php'yi yarım kalmayacak şekilde yeniden yazar. */
function cfg_save(array $c): void
{
    $f = ROOT . '/config/config.php';
    $tmp = ROOT . '/config/config.' . bin2hex(random_bytes(6)) . '.php';
    if (@file_put_contents($tmp, "<?php\nreturn " . var_export($c, true) . ";\n", LOCK_EX) === false || !@chmod($tmp, 0640) || !@rename($tmp, $f)) {
        @unlink($tmp);
        throw new AppError('config/config.php yazılamadı. Klasörün yazma iznini kontrol et ya da ayarı dosyadan değiştir.');
    }
    if (function_exists('opcache_invalidate')) @opcache_invalidate($f, true);
    $GLOBALS['planner_cfg'] = $c;
}

function e(mixed $s): string { return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

/** data-* niteliği için güvenli JSON */
function j(mixed $v): string { return e(json_encode($v, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)); }

/** Uygulamanın çalıştığı alt klasör: '' ya da '/planner' */
function base_path(): string
{
    static $b = null;
    if ($b !== null) return $b;
    if (PHP_SAPI === 'cli') return $b = '';
    $b = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/');
    // Kök .htaccess kullanılıyorsa adres çubuğunda /public görünmez.
    if (str_ends_with($b, '/public') && !str_starts_with($_SERVER['REQUEST_URI'] ?? '', $b)) $b = substr($b, 0, -7);
    return $b;
}

function url(string $p = '/'): string { return base_path() . $p; }
function asset(string $f): string { return url('/assets/' . $f) . '?v=' . substr(md5((string) @filemtime(ROOT . '/public/assets/' . $f)), 0, 8); }
function abs_url(string $p): string { return rtrim((string) cfg('app.url', ''), '/') . $p; }

function redirect(string $p): never { header('Location: ' . url($p)); exit; }

function json_out(mixed $d, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}

function csrf(): string { return $_SESSION['csrf'] ??= bin2hex(random_bytes(20)); }
function csrf_field(): string { return '<input type="hidden" name="_csrf" value="' . e(csrf()) . '">'; }
function csrf_check(): void
{
    $t = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? $_POST['_csrf'] ?? '';
    if (!is_string($t) || !hash_equals(csrf(), $t)) throw new AppError('Oturumun yenilenmiş. Sayfayı tazeleyip tekrar dene.', 403);
}

function flash(?string $msg = null, string $kind = 'ok'): ?array
{
    if ($msg !== null) { $_SESSION['flash'] = [$msg, $kind]; return null; }
    $f = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return $f;
}

function input(string $k, string $d = ''): string { return is_string($_POST[$k] ?? null) ? trim($_POST[$k]) : $d; }
function utc(string $rel = 'now'): string { return gmdate('Y-m-d H:i:s', strtotime($rel)); }
function today(): string { return date('Y-m-d'); }
function client_ip(): string { return $_SERVER['REMOTE_ADDR'] ?? ''; }

function partial(string $name, array $vars = []): string
{
    extract($vars, EXTR_SKIP);
    ob_start();
    require ROOT . '/app/views/' . $name . '.php';
    return (string) ob_get_clean();
}

function page(string $name, array $vars = [], string $layout = 'layout'): never
{
    header('Cache-Control: no-store');
    $vars += ['title' => cfg('app.name', 'Planner'), 'user' => Auth::user()];
    echo partial($layout, $vars + ['content' => partial($name, $vars)]);
    exit;
}

/** "1.250,50", "1250.5", "1250" → "1250.50". Geçersizse null. */
function parse_money(string $s): ?string
{
    $s = preg_replace('/[^\d.,-]/u', '', $s);
    if (str_contains($s, ',')) $s = str_replace(',', '.', str_replace('.', '', $s));
    elseif (preg_match('/^-?\d{1,3}(\.\d{3})+$/', $s)) $s = str_replace('.', '', $s);
    if (!preg_match('/^\d{1,10}(\.\d{1,2})?$/', $s)) return null;
    return number_format((float) $s, 2, '.', '');
}

function num(float|string|null $v): string
{
    $v = (float) $v;
    return number_format($v, abs($v - round($v)) < 0.005 ? 0 : 2, ',', '.');
}
/** Gün ve saat gibi sayılar: 1,5 */
function dec(float|string|null $v): string { return str_replace('.', ',', (string) round((float) $v, 1)); }
function money(float|string|null $v): string { return num($v) . ' ' . (Auth::user()['currency'] ?? '₺'); }

function audit(string $action, string $detail = '', ?int $uid = null): void
{
    Db::insert('audit_log', ['user_id' => $uid ?? (Auth::user()['id'] ?? null), 'action' => $action,
        'detail' => mb_substr($detail, 0, 255), 'ip' => client_ip()]);
}

/** Aynı kova için süre içinde izin verilen deneme sayısını aşarsa hata verir. */
function throttle(string $bucket, int $max, int $seconds): void
{
    $b = hash('sha256', $bucket);
    if (random_int(1, 50) === 1) Db::q('DELETE FROM throttle WHERE created_at < ?', [utc('-1 day')]);
    $n = (int) Db::val('SELECT COUNT(*) FROM throttle WHERE bucket=? AND created_at > ?', [$b, utc("-$seconds seconds")]);
    if ($n >= $max) throw new AppError('Çok fazla deneme yaptın. Birkaç dakika sonra tekrar dene.', 429);
    Db::insert('throttle', ['bucket' => $b, 'created_at' => utc()]);
}
function throttle_clear(string $bucket): void { Db::q('DELETE FROM throttle WHERE bucket=?', [hash('sha256', $bucket)]); }

function setting(string $k, string $d = ''): string { return (string) (Db::val('SELECT value FROM settings WHERE name=?', [$k]) ?? $d); }
