<?= Ui::yearPills($year, '/hedefler') ?>
<div class="head"><h1>Yılın hedefleri</h1><span class="aside" data-live="g"><?= count(array_filter($items, fn($i) => $i['done'])) ?>/<?= count($items) ?></span></div>
<p class="sub">Her alana en fazla beş madde yaz. Az ama net.</p>
<div class="duo"><?php foreach (Ui::AREAS as $k => $n): ?><section class="card"><h2><?= $n ?></h2><?= Ui::lines('checklist', array_filter($items, fn($i) => $i['area'] === $k), ['scope' => 'year', 'period' => (string) $year, 'area' => $k], 5, 5) ?></section><?php endforeach ?></div>
<section class="card"><h2><?= $year ?> bittiğinde nerede olmak istiyorum?</h2><textarea class="ruled" rows="5" data-text="vision:<?= $year ?>" aria-label="<?= $year ?> bittiğinde nerede olmak istiyorum?"><?= e($vision) ?></textarea></section>
