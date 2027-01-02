<?php echo Ui::yearPills($year, '/tatiller');
$tbl = function (string $type) use ($hol): void { echo '<table class="dates">';
    foreach ($hol as $d => $hs) foreach ($hs as $h) if ($h['type'] === $type) echo '<tr><th scope="row"><a href="' . url("/gun/$d") . '">' . Calendar::human($d) . '</a></th><td>' . e($h['name']) . ($h['half'] ? ' (yarım gün)' : '') . '</td><td class="n">' . Calendar::DSHORT[Calendar::dow($d)] . '</td></tr>';
    echo '</table>'; }; ?>
<div class="head"><h1>Tatiller ve izin planı</h1><span class="aside"><?= $year ?></span></div>
<p class="sub">Köprüler hafta sonu çalışmayanlar için hesaplanır.</p>
<?php if (!$hasReligious): ?><p class="notice"><?= $year ?> dini bayramları henüz girilmemiş, bu yüzden köprü hesabında yoklar.<?php if ($user['role'] === 'admin'): ?> <a href="<?= url('/yonetim') ?>">Yönetimden ekle</a><?php endif ?></p><?php endif ?>
<section class="card"><h2>Uzun tatil fırsatları</h2><ul class="bridges">
<?php foreach ($bridges as $b): $half = fn($d) => Calendar::workCost($d, $hol) == 0.5; ?><li><div><strong><?= Calendar::span($b['from'], $b['to']) ?></strong><span><?= $b['cost'] ? implode(', ', array_map(fn($d) => Calendar::human($d, false, true) . ($half($d) ? ' (yarım)' : ''), $b['leave'])) . ' izin (' . dec($b['cost']) . ' gün)' : 'İzin gerekmez' ?></span></div><b class="n"><?= $b['days'] ?> gün</b>
<?php if ($b['cost']): ?><button type="button" class="btn ghost" data-open="leave" data-row="<?= j(['start_date' => $b['leave'][0], 'end_date' => end($b['leave'])]) ?>">Planla</button><?php endif ?></li><?php endforeach ?></ul></section>
<section class="card"><h2>İzinlerim</h2><p><strong><?= dec($used) ?></strong> gün planlandı, <strong><?= dec($user['leave_allowance'] - $used) ?></strong> gün kaldı. Yıllık hakkın <?= dec($user['leave_allowance']) ?> gün, <a href="<?= url('/ayarlar') ?>">ayarlardan değiştir</a>.</p>
<?php if ($leaves): ?><table class="dates"><?php foreach ($leaves as $l): ?><tr><th scope="row"><button type="button" class="link" data-open="leave" data-row="<?= j($l) ?>"><?= Calendar::span($l['start_date'], $l['end_date']) ?></button></th><td><?= e($l['note']) ?></td><td class="n"><?= dec($l['cost']) ?> iş günü</td></tr><?php endforeach ?></table><?php endif ?>
<button type="button" class="btn" data-open="leave">İzin ekle</button></section>
<div class="duo"><section class="card"><h2>Resmî tatiller</h2><?php $tbl('official') ?></section>
<div class="stack"><?php if ($hasReligious): ?><section class="card"><h2>Dini günler</h2><?php $tbl('religious') ?></section><?php endif ?><section class="card"><h2>Özel günler</h2><?php $tbl('special') ?></section></div></div>
<?= Ui::dialog('leave', 'leaves', 'İzin', '<div class="two">' . Ui::field('İlk gün', '<input type="date" name="start_date" required>') . Ui::field('Son gün', '<input type="date" name="end_date" required>') . '</div>' . Ui::field('Not', '<input name="note" maxlength="190">') . '<p class="muted">Hafta sonları ve resmî tatiller izninden düşmez.</p>') ?>
