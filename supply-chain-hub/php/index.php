<?php
/** Every address of the site ends up here: the calls of the pages (?api), the site map and the pages themselves. */
declare(strict_types=1);
require __DIR__ . '/inc/boot.php';
foreach (['read', 'search', 'write', 'admin'] as $file) require __DIR__ . "/inc/$file.php";

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'");
if (!config()) { header('Location: ' . base() . '/install.php'); exit; }

if (isset($_GET['api'])) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    $batch = $_SERVER['REQUEST_METHOD'] === 'POST' && ($_SERVER['HTTP_X_HUB'] ?? '') === '1' ? json_decode(file_get_contents('php://input'), false, 128) : null;
    if (!is_array($batch) || count($batch) > 40) { http_response_code(400); exit('[]'); }
    $answers = [];
    foreach ($batch as $call) {
        $name = is_array($call) && is_string($call[0] ?? null) && preg_match('/^[a-zA-Z]+$/', $call[0]) ? $call[0] : '';
        try {
            if (function_exists("admin_$name")) {
                if (!is_admin()) {
                    $answers[] = str_starts_with($name, 'save') || str_starts_with($name, 'delete') ? ['value' => ['ok' => false, 'message' => 'session']] : ['error' => 'session'];
                    continue;
                }
                // Filters come as lists; entries keep their objects (see write.php).
                $args = str_starts_with($name, 'save') ? array_slice($call, 1) : json_decode(encode(array_slice($call, 1)), true);
                $answers[] = ['value' => "admin_$name"(...$args)];
            } elseif (function_exists("api_$name")) {
                $result = "api_$name"(...json_decode(encode(array_slice($call, 1)), true));
                $answers[] = ['value' => $result];
            } else $answers[] = ['error' => 'unknown'];
        } catch (Throwable $e) {
            error_log("supply-chain-hub $name: $e");
            $answers[] = ['error' => 'unexpected'];
        }
    }
    exit(encode($answers));
}

$path = rawurldecode((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
$path = trim(substr($path, strlen(base())), '/');
if ($path === 'index.php') $path = '';
$site = (https() ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost') . base();
$sections = ['terms' => 'TERM', 'kpis' => 'KPI', 'processes' => 'PROCESS', 'excellence' => 'METHOD', 'compare' => 'COMPARISON', 'learn' => 'COURSE'];

if ($path === 'sitemap.xml') {
    header('Content-Type: application/xml; charset=utf-8');
    $paths = ['', 'terms', 'categories', 'equipment', 'learn', 'daily', 'compare', 'graph', 'standards', 'processes', 'kpis', 'excellence'];
    foreach (rows('SELECT id FROM {category} ORDER BY position') as $c) $paths[] = "categories/{$c['id']}";
    foreach (rows('SELECT i.kind, i.slug FROM {item} i WHERE ' . LIVE . ' ORDER BY i.id LIMIT 24000') as $i) $paths[] = array_search($i['kind'], $sections, true) . "/{$i['slug']}";
    echo '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
    foreach ($paths as $p) foreach (['tr', 'en'] as $l) echo '<url><loc>' . h(rtrim("$site/$l/$p", '/')) . '</loc></url>';
    exit('</urlset>');
}

[$locale, $section, $slug, $more] = explode('/', $path, 4) + ['', '', '', ''];
if (!in_array($locale, ['tr', 'en'], true)) {
    $cookie = $_COOKIE['locale'] ?? '';
    $choice = in_array($cookie, ['tr', 'en'], true) ? $cookie : (preg_match('/^\s*en\b/i', $_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? '') ? 'en' : 'tr');
    if ($path === '') { ensure_rewrite(); header('Cache-Control: no-store'); header('Vary: Cookie, Accept-Language'); header('Location: ' . base() . "/$choice"); exit; }
    http_response_code(404);
    $locale = $choice;
}

/* The pages are drawn in the browser. Title, description and the definition are written here too, for search engines and shared links. */
$tr = $locale === 'tr';
$name = 'Supply Chain Knowledge Hub';
$title = $name;
$text = $tr ? 'Tedarik Zincirinin Evrensel Dilini Keşfedin.' : 'Explore the Universal Language of Supply Chain.';
$known = in_array($section, ['', 'categories', 'equipment', 'daily', 'graph', 'standards', 'search', 'favorites', 'admin', ...array_keys($sections)], true);
if ($slug !== '' && $known && $section !== 'admin') {
    $found = null;
    if ($more === '' && $section === 'equipment' && $slug === 'compare') $found = ['', '', ''];
    elseif ($more === '' && isset($sections[$section]) && ($i = row('SELECT i.* FROM {item} i WHERE i.slug = ? AND i.kind = ? AND ' . LIVE, [$slug, $sections[$section]]))) $found = [$i['nameEn'], $i['nameTr'], $tr ? $i['definitionTr'] : $i['definitionEn']];
    elseif ($more === '' && $section === 'categories' && ($c = category_row($slug))) $found = [$c['nameEn'], $c['nameTr'], $tr ? $c['descriptionTr'] : $c['descriptionEn']];
    if (!$found) $known = false;
    elseif ($found[0] !== '') {
        $title = ($tr && $found[1] !== $found[0] ? "$found[0] ($found[1])" : $found[0]) . " | $name";
        $text = $found[2];
    }
}
if (!$known) http_response_code(404);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
$assets = base() . '/assets/';
$build = require __DIR__ . '/inc/build.php';
$rest = implode('/', array_slice(explode('/', $path), 1));
?>
<!DOCTYPE html>
<html lang="<?= $locale ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= h($title) ?></title>
<meta name="description" content="<?= h($text) ?>">
<meta name="hub-base" content="<?= h(base()) ?>">
<meta name="theme-color" content="#10233b">
<?php if ($known && $section !== 'admin'): ?>
<link rel="canonical" href="<?= h(rtrim("$site/$locale/$rest", '/')) ?>">
<?php foreach (['tr', 'en'] as $l): ?>
<link rel="alternate" hreflang="<?= $l ?>" href="<?= h(rtrim("$site/$l/$rest", '/')) ?>">
<?php endforeach ?>
<?php else: ?>
<meta name="robots" content="noindex">
<?php endif ?>
<link rel="icon" href="<?= h($assets) ?>icon.svg">
<script src="<?= h("{$assets}theme.js?$build") ?>"></script>
<link rel="stylesheet" href="<?= h("{$assets}app.css?$build") ?>">
<script defer src="<?= h("{$assets}app.js?$build") ?>"></script>
</head>
<body>
<div id="app"><div style="max-width:48rem;margin:3rem auto;padding:0 1rem"><h1><?= h($title) ?></h1><p><?= h($text) ?></p></div></div>
<noscript><p style="text-align:center">Bu site JavaScript ister. / This site needs JavaScript.</p></noscript>
</body>
</html>
