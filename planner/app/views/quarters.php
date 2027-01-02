<?= Ui::yearPills($year, '/ceyrekler') ?>
<div class="head"><h1>Dört çeyrek</h1><span class="aside"><?= $year ?></span></div>
<p class="sub">Yıllık hedefini 90 günlük adımlara çevir.</p>
<div class="duo"><?php for ($i = 1; $i <= 4; $i++): $p = "$year-Q$i"; $l = array_filter($items, fn($x) => $x['period'] === $p); ?>
<section class="card"><h2><?= $i ?>. çeyrek <small><?= Calendar::MONTHS[3 * $i - 2] ?> – <?= Calendar::MONTHS[3 * $i] ?></small></h2><h3>Ana hedef</h3><textarea class="ruled" rows="2" data-text="quarter:<?= $p ?>" aria-label="<?= $i ?>. çeyrek ana hedefi"><?= e($texts["quarter:$p"] ?? '') ?></textarea>
<h3>Adımlar</h3><?= Ui::lines('checklist', $l, ['scope' => 'quarter', 'period' => $p], 8) ?></section><?php endfor ?></div>
