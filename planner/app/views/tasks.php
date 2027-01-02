<div class="head"><h1>Görevler</h1></div>
<p class="sub">Tarihi olmayan işler burada bekler. ⋯ ile gün ver, tekrarlat ya da not ekle.</p>
<?php if ($groups['late']): ?><p class="notice"><?= count($groups['late']) ?> iş gecikmiş. <button type="button" class="link" data-action="rollover">Hepsini bugüne taşı</button></p><?php endif ?>
<div class="duo"><?php foreach (['inbox' => ['Tarihsiz', ['date' => '']], 'today' => ['Bugün', ['date' => today()]], 'late' => ['Gecikmiş', null], 'next' => ['Yaklaşan', null]] as $k => [$n, $new]): if (!$new && !$groups[$k]) continue; ?>
<section class="card"><h2><?= $n ?></h2><?php if ($new) echo Ui::lines('tasks', $groups[$k], $new, 5, 0, 'İş ekle', true); else { $last = null;
foreach ($groups[$k] as $t) { if ($t['date'] !== $last) { echo ($last ? '</ul>' : '') . '<h3><a href="' . url("/gun/{$t['date']}") . '">' . Calendar::human($last = $t['date'], false, true) . '</a></h3><ul class="lines">'; } echo Ui::line('tasks', $t, [], '', true); } echo '</ul>'; } ?></section>
<?php endforeach ?></div>
<?php if ($groups['done']): ?><details class="card"><summary>Son bitenler</summary><ul class="lines"><?php foreach ($groups['done'] as $t) echo Ui::line('tasks', $t, [], '', true) ?></ul></details><?php endif ?>
