<?= Ui::yearPills($year, '') ?>
<div class="head"><h1><?= $year ?></h1></div>
<p class="sub">Aya ya da güne dokun. Renkli kutular resmî tatil, altı noktalı günlerde planın var.</p>
<div class="year">
<?php foreach (Calendar::MONTHS as $i => $n): $f = sprintf('%d-%02d-01', $year, $i); ?>
<section class="m<?= $i ?>"><h2><a href="<?= url('/ay/' . substr($f, 0, 7)) ?>"><?= $n ?></a></h2><div class="mini"><?php foreach (Calendar::DSHORT as $s): ?><span><?= mb_substr($s, 0, 1) ?></span><?php endforeach ?>
<?php foreach (Calendar::range($f, date('Y-m-t', strtotime($f))) as $k => $d): $dow = Calendar::dow($d);
$tip = implode(', ', [...array_column($cal['holidays'][$d] ?? [], 'name'), ...array_map(fn($b) => $b['name'] . ' doğum günü', $cal['birthdays'][$d] ?? []), ...array_column($cal['events'][$d] ?? [], 'title'), ...(isset($cal['leaves'][$d]) ? ['İzin'] : [])]);
$busy = isset($cal['events'][$d]) || isset($cal['tasks'][$d]) || isset($cal['birthdays'][$d]) || isset($cal['leaves'][$d]); ?>
<a href="<?= url("/gun/$d") ?>"<?= $k ? '' : " style=\"grid-column:$dow\"" ?> class="<?= ($dow > 5 ? 'wknd ' : '') . (Ui::offDay($cal, $d) ? 'off ' : '') . ($busy ? 'busy ' : '') . ($d === today() ? 'today' : '') ?>"<?= $tip ? ' data-tip="' . e($tip) . '"' : '' ?>><?= (int) substr($d, 8) ?></a>
<?php endforeach ?></div></section>
<?php endforeach ?></div>
