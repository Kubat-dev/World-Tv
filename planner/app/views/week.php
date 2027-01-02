<?= Ui::pills([[$year, "/yil/$year", ''], [Calendar::MONTHS[$m], sprintf('/ay/%d-%02d', $year, $m), ''], ['‹ Önceki', '/hafta/' . Calendar::add($a, '-7 days'), 'data-prev'], ['Sonraki ›', '/hafta/' . Calendar::add($a, '+7 days'), 'data-next'], ['Bu hafta', '/hafta', '']]) ?>
<div class="head"><h1><?= Calendar::span($a, $b) ?></h1><span class="aside">Hafta <?= (int) substr($period, 6) ?></span></div>
<p class="sub">Bir işi başka güne sürükle ya da ⋯ ile tarihini değiştir.</p>
<div class="week">
<?php foreach (Calendar::range($a, $b) as $d): $t = $cal['tasks'][$d] ?? []; ?>
<section class="card<?= $d === today() ? ' today' : '' ?>" data-drop="<?= $d ?>"><h2><a href="<?= url("/gun/$d") ?>"><b><?= (int) substr($d, 8) ?></b> <?= Calendar::DAYS[Calendar::dow($d)] ?></a> <?= Ui::marks($cal, $d) ?></h2>
<?php if (!empty($cal['events'][$d])): ?><div class="chips"><?php foreach ($cal['events'][$d] as $ev) echo Ui::chip($ev, $d) ?></div><?php endif ?>
<?= Ui::lines('tasks', $t, ['date' => $d, 'priority' => 0], 4, 0, 'İş ekle', true) ?></section>
<?php endforeach ?>
<section class="card tint"><h2>Haftanın 3 önceliği</h2><?= Ui::lines('checklist', $items, ['scope' => 'week', 'period' => $period], 3, 3) ?></section>
</div>
