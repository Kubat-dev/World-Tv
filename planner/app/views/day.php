<?php
$u = $user; $mon = Calendar::monday($d); $ym = substr($d, 0, 7);
echo Ui::pills([[$year, "/yil/$year", ''], [Calendar::MONTHS[$m], "/ay/$ym", ''], ['Hafta', "/hafta/$mon", ''], ['‹ Dün', '/gun/' . Calendar::add($d, '-1 day'), 'data-prev'], ['Yarın ›', '/gun/' . Calendar::add($d, '+1 day'), 'data-next'], ...($d !== today() ? [['Bugün', '/', '']] : [])]);
$dots = function (string $f, int $n, int $v, string $cls, array $names = []) use ($d): string {
    $h = "<div class=\"dots $cls\" data-dots=\"$f\" data-date=\"$d\" data-value=\"$v\">";
    for ($i = 1; $i <= $n; $i++) $h .= "<button type=\"button\" data-n=\"$i\" aria-pressed=\"" . ($i <= $v ? 'true' : 'false') . '" aria-label="' . ($names[$i] ?? $i) . '" title="' . ($names[$i] ?? $i) . '"></button>';
    return $h . '</div>';
};
$timed = []; $allDay = [];
foreach ($cal['events'][$d] ?? [] as $ev) {
    $h = (int) substr((string) $ev['start_time'], 0, 2);
    if ($ev['start_time'] && $ev['on'] === $d) $timed[max($u['day_start'], min($u['day_end'], $h))][] = $ev; else $allDay[] = $ev;
}
?>
<div class="head"><h1 class="big"><b><?= (int) substr($d, 8) ?></b> <?= Calendar::MONTHS[$m] ?></h1><span class="aside"><?= (int) date('z', strtotime($d)) + 1 ?>/<?= date('L', strtotime($d)) ? 366 : 365 ?></span></div>
<p class="sub"><?= Calendar::DAYS[Calendar::dow($d)] ?><?= $d === today() ? ', bugün' : '' ?> <?= Ui::marks($cal, $d) ?></p>
<?php if ($late): ?><p class="notice">Önceki günlerden <?= $late ?> iş bitmeden kaldı. <button type="button" class="link" data-action="rollover">Bugüne taşı</button> <a href="<?= url('/gorevler') ?>">Listeyi gör</a></p><?php endif ?>
<?php if ($allDay): ?><div class="chips"><?php foreach ($allDay as $ev) echo Ui::chip($ev, $d) ?></div><?php endif ?>
<div class="day-grid">
<section class="card hours"><h2>Saat planı</h2>
<?php $hours = array_unique([...range($u['day_start'], $u['day_end']), ...array_keys($slots)]); sort($hours);
foreach ($hours as $h): ?>
<div class="hour<?= $d === today() && $h === (int) date('G') ? ' now' : '' ?>"><label for="h<?= $h ?>"><?= sprintf('%02d', $h) ?></label><div><?php foreach ($timed[$h] ?? [] as $ev) echo Ui::chip($ev, $d) ?><input id="h<?= $h ?>" data-slot="<?= $h ?>" data-date="<?= $d ?>" maxlength="255" autocomplete="off" value="<?= e($slots[$h] ?? '') ?>"></div></div>
<?php endforeach ?></section>
<div class="stack">
<section class="card"><h2>Bugünün 3 önceliği</h2><?= Ui::lines('tasks', $top, ['date' => $d, 'priority' => 1], 3, 3, 'En önemli iş', true) ?></section>
<section class="card"><h2>Yapılacaklar</h2><?= Ui::lines('tasks', $todo, ['date' => $d, 'priority' => 0], 6, 0, 'İş ekle', true) ?></section>
<section class="card"><h2>Notlar</h2><textarea class="ruled" rows="4" data-day="notes" data-date="<?= $d ?>" aria-label="Notlar"><?= e($entry['notes'] ?? '') ?></textarea></section>
<div class="trio">
<section class="card"><h2>Su</h2><?= $dots('water', (int) $u['water_goal'], (int) ($entry['water'] ?? 0), 'cups') ?></section>
<section class="card"><h2>Enerji</h2><?= $dots('energy', 5, (int) ($entry['energy'] ?? 0), 'rounds') ?></section>
<section class="card"><h2>Ruh hali</h2><?= $dots('mood', 5, (int) ($entry['mood'] ?? 0), 'rounds', Ui::MOODS) ?></section>
</div>
<section class="card"><h2>Günün kazanımı</h2><textarea class="ruled" rows="2" data-day="win" data-date="<?= $d ?>" aria-label="Günün kazanımı"><?= e($entry['win'] ?? '') ?></textarea></section>
<div class="duo">
<section class="card"><h2>Alışkanlıklar</h2><?php if ($habits): ?><ul class="habit-day"><?php foreach ($habits as $h): ?><li><button type="button" data-habit="<?= $h['id'] ?>" data-date="<?= $d ?>" aria-pressed="<?= $h['logged'] ? 'true' : 'false' ?>"><?= e($h['name']) ?></button></li><?php endforeach ?></ul><?php else: ?><p class="muted">Henüz alışkanlık yok. <a href="<?= url("/ay/$ym/hedef") ?>">İlkini ekle</a></p><?php endif ?></section>
<section class="card"><h2>Odak</h2><div class="focus" id="focus"><output id="focus-time">25:00</output><select id="focus-min" aria-label="Süre"><option value="15">15 dk</option><option value="25" selected>25 dk</option><option value="50">50 dk</option></select><button type="button" class="btn" id="focus-btn">Başlat</button></div><p class="muted" data-live="focus"><?= $focus ? "Bu gün toplam $focus dakika odaklandın." : 'Süre bitince bu güne yazılır.' ?></p></section>
</div>
</div></div>
