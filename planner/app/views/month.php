<?= Ui::monthPills($ym, 'cal', $prev, $next) ?>
<div class="head"><h1><?= Calendar::MONTHS[$m] ?></h1><span class="aside"><?= $year ?></span></div>
<div class="cal" role="table" aria-label="<?= Calendar::MONTHS[$m] . " $year" ?>">
<div class="cal-row dows" role="row"><span role="columnheader" aria-label="Hafta"></span><?php foreach (Calendar::DSHORT as $s): ?><span role="columnheader"><?= $s ?></span><?php endforeach ?></div>
<?php foreach (array_chunk(Calendar::range($a, $b), 7) as $w): ?>
<div class="cal-row" role="row"><a class="wk" role="rowheader" href="<?= url("/hafta/$w[0]") ?>" aria-label="Hafta <?= (int) date('W', strtotime($w[0])) ?>">H<?= (int) date('W', strtotime($w[0])) ?></a>
<?php foreach ($w as $i => $d): $out = substr($d, 0, 7) !== $ym; $tasks = $cal['tasks'][$d] ?? []; $left = count(array_filter($tasks, fn($t) => !$t['done'])); ?>
<div role="cell" class="cell<?= $out ? ' out' : '' ?><?= $i > 4 ? ' wknd' : '' ?><?= Ui::offDay($cal, $d) ? ' off' : '' ?><?= $d === today() ? ' today' : '' ?>" data-drop="<?= $d ?>">
<a class="num" href="<?= url("/gun/$d") ?>" aria-label="<?= Calendar::human($d, false, true) ?>"<?= $d === today() ? ' aria-current="date"' : '' ?>><?= (int) substr($d, 8) ?></a><?= Ui::marks($cal, $d) ?>
<?php foreach (array_slice($cal['events'][$d] ?? [], 0, 3) as $ev) echo Ui::chip($ev, $d) ?>
<?php if (count($cal['events'][$d] ?? []) > 3): ?><span class="more">+<?= count($cal['events'][$d]) - 3 ?> etkinlik</span><?php endif ?>
<?php if ($tasks): ?><span class="more"><?= $left ? "$left iş" : 'İşler bitti' ?></span><?php endif ?></div>
<?php endforeach ?></div>
<?php endforeach ?></div>
<div class="duo">
<section class="card"><h2>Bu ayın odağı</h2><textarea class="ruled" rows="4" data-text="focus:<?= $ym ?>" aria-label="Bu ayın odağı"><?= e($focus) ?></textarea></section>
<section class="card"><h2>Unutma</h2><?= Ui::lines('checklist', $remember, ['scope' => 'remember', 'period' => $ym], 4) ?></section>
</div>
