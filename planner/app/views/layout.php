<?php
$y = $year ?? (int) date('Y');
$nav = [['Bugün', '/'], ['Hafta', '/hafta'], ['Ay', '/ay'], ['Yıl', "/yil/$y"], null, ['Görevler', '/gorevler'], ['Notlar', '/notlar'], null,
    ['Yılın hedefleri', "/yil/$y/hedefler"], ['Dört çeyrek', "/yil/$y/ceyrekler"], ['Tatiller ve izin', "/yil/$y/tatiller"], ['Doğum günleri', '/dogum-gunleri'], ['Kitap, film, dizi', '/liste'], ['Yıl özeti', "/yil/$y/ozet"], null,
    ['Ayarlar', '/ayarlar'], ...($user['role'] === 'admin' ? [['Yönetim', '/yonetim']] : [])];
$here = '/' . trim(substr((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), strlen(base_path())), '/');
$active = fn(string $u) => $here === $u || ($u === '/hafta' && str_starts_with($here, '/hafta')) || ($u === '/ay' && str_starts_with($here, '/ay/')) || ($u === '/' && $here === '/gun/' . today()) || ($u === '/notlar' && str_starts_with($here, '/notlar'));
$f = flash();
?>
<!doctype html>
<html lang="tr" data-theme="<?= e($user['theme']) ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="csrf" content="<?= e(csrf()) ?>">
<meta name="base" content="<?= e(base_path()) ?>">
<meta name="theme-color" content="#0e0b08">
<title><?= e($title) ?> · <?= e(cfg('app.name')) ?></title>
<link rel="icon" href="<?= asset('icon.svg') ?>">
<link rel="apple-touch-icon" href="<?= asset('icon-192.png') ?>">
<link rel="manifest" href="<?= url('/manifest.webmanifest') ?>">
<link rel="stylesheet" href="<?= asset('app.css') ?>">
<script src="<?= asset('app.js') ?>" defer></script>
</head>
<body class="m<?= $m ?? 0 ?>">
<a class="skip" href="#main">İçeriğe geç</a>
<header class="top">
  <a class="brand" href="<?= url('/') ?>"><b><?= (int) date('Y') ?></b> <i>Planner</i></a>
  <form class="find" action="<?= url('/ara') ?>" role="search"><input type="search" name="q" placeholder="Planlayıcıda ara" aria-label="Planlayıcıda ara" value="<?= e($q ?? '') ?>"></form>
  <span class="status" id="status" role="status"></span>
  <button type="button" class="btn" data-open="event" data-row="<?= j(['start_date' => $d ?? today(), 'end_date' => $d ?? today()]) ?>">Etkinlik ekle</button>
</header>
<nav class="side" id="menu" aria-label="Bölümler">
  <?php foreach ($nav as $n): ?><?php if (!$n): ?><hr><?php else: ?><a href="<?= e(url($n[1])) ?>"<?= $active($n[1]) ? ' aria-current="page"' : '' ?>><?= e($n[0]) ?></a><?php endif ?><?php endforeach ?>
  <form method="post" action="<?= url('/cikis') ?>"><?= csrf_field() ?><button>Çıkış yap</button></form>
</nav>
<main id="main" tabindex="-1">
<?php if ($f): ?><p class="notice <?= $f[1] ?>" role="status"><?= e($f[0]) ?></p><?php endif ?>
<?= $content ?>
</main>
<nav class="months" aria-label="Aylar">
  <?php foreach (Calendar::MSHORT as $i => $s): ?><a class="m<?= $i ?>" href="<?= url(sprintf('/ay/%d-%02d', $y, $i)) ?>"<?= ($m ?? 0) === $i ? ' aria-current="true"' : '' ?> aria-label="<?= Calendar::MONTHS[$i] . " $y" ?>"><?= $s ?></a><?php endforeach ?>
</nav>
<nav class="dock" aria-label="Hızlı geçiş">
  <?php foreach (array_slice($nav, 0, 4) as $n): ?><a href="<?= e(url($n[1])) ?>"<?= $active($n[1]) ? ' aria-current="page"' : '' ?>><?= e($n[0]) ?></a><?php endforeach ?>
  <button type="button" data-menu-toggle aria-controls="menu" aria-expanded="false">Menü</button>
</nav>
<?= partial('dialogs') ?>
<div id="toasts" aria-live="polite"></div>
</body>
</html>
