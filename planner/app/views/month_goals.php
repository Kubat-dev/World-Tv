<?php echo Ui::monthPills($ym, 'hedef', $prev, $next); $days = Calendar::range($first, $last); $past = count(array_filter($days, fn($d) => $d <= today())); ?>
<div class="head"><h1><?= Calendar::MONTHS[$m] ?> hedefleri</h1></div>
<p class="sub">Alışkanlığını sola yaz, yaptığın günü boya.</p>
<section class="card"><h2>Bu ay bitirmek istediğim 3 şey</h2><?= Ui::lines('checklist', $items, ['scope' => 'month', 'period' => $ym], 3, 3) ?></section>
<section class="card"><h2>Alışkanlık takibi</h2><div class="scroll" tabindex="0" role="region" aria-label="Alışkanlık tablosu"><table class="habits">
<thead><tr><th scope="col">Alışkanlık</th><?php foreach ($days as $d): ?><th scope="col"<?= $d === today() ? ' class="today"' : '' ?>><?= (int) substr($d, 8) ?></th><?php endforeach ?><th scope="col">Bu ay</th><th scope="col">Seri</th></tr></thead><tbody>
<?php foreach ($habits as $h): $l = $logs[$h['id']] ?? []; $n = count(array_filter($days, fn($d) => isset($l[$d]))); $goal = max(1, (int) round($h['target'] * count($days) / 7)); ?>
<tr><th scope="row"><button type="button" class="link" data-open="habit" data-row="<?= j($h) ?>"><?= e($h['name']) ?></button></th>
<?php foreach ($days as $d): ?><td><button type="button" data-habit="<?= $h['id'] ?>" data-date="<?= $d ?>" aria-pressed="<?= isset($l[$d]) ? 'true' : 'false' ?>" aria-label="<?= e($h['name']) . ', ' . Calendar::human($d) ?>"<?= $d > today() ? ' disabled' : '' ?>></button></td><?php endforeach ?>
<td class="n" data-live="h<?= $h['id'] ?>"><?= $n ?>/<?= $goal ?></td><td class="n" data-live="s<?= $h['id'] ?>"><?= Pages::streak($l, $last) ?> gün</td></tr>
<?php endforeach ?></tbody></table></div>
<?php if (!$habits): ?><p class="muted">Küçük başla: su içmek, 10 sayfa okumak, 15 dakika yürümek.</p><?php endif ?>
<p><button type="button" class="btn" data-open="habit">Alışkanlık ekle</button></p>
<?php if ($archived): ?><details><summary>Arşivdeki alışkanlıklar (<?= count($archived) ?>)</summary><ul class="plain"><?php foreach ($archived as $h): ?><li><?= e($h['name']) ?> <button type="button" class="link" data-patch="habits/<?= $h['id'] ?>" data-body="<?= j(['archived' => 0]) ?>">Geri al</button></li><?php endforeach ?></ul></details><?php endif ?></section>
<div class="duo">
<section class="card"><h2>Ay sonu: ne iyi gitti?</h2><textarea class="ruled" rows="6" data-text="good:<?= $ym ?>" aria-label="Ay sonu: ne iyi gitti?"><?= e($texts["good:$ym"] ?? '') ?></textarea></section>
<section class="card"><h2>Gelecek ay neyi değiştireceğim?</h2><textarea class="ruled" rows="6" data-text="change:<?= $ym ?>" aria-label="Gelecek ay neyi değiştireceğim?"><?= e($texts["change:$ym"] ?? '') ?></textarea></section>
</div>
<?= Ui::dialog('habit', 'habits', 'Alışkanlık', Ui::field('Adı', '<input name="name" required maxlength="80">') . Ui::field('Haftada kaç gün?', Ui::select('target', array_combine(range(7, 1), array_map(fn($n) => $n === 7 ? 'Her gün' : "$n gün", range(7, 1)))))
    . '<label class="check"><input type="checkbox" name="archived"> Arşivle (geçmişi korur, listeden kaldırır)</label>') ?>
