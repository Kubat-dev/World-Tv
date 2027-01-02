<div class="head"><h1>Ara</h1></div>
<form class="bigfind" action="<?= url('/ara') ?>"><input type="search" name="q" value="<?= e($q) ?>" aria-label="Aranacak kelime" autofocus><button class="btn">Ara</button></form>
<?php if (mb_strlen($q) < 2): ?><p class="muted">Görev, etkinlik, not, harcama, hedef, doğum günü ve listelerde arar. En az 2 harf yaz.</p>
<?php elseif (!$results): ?><p class="muted">“<?= e($q) ?>” için bir şey bulunamadı.</p><?php endif ?>
<?php foreach ($results as $k => $l): ?><section class="card"><h2><?= $k ?></h2><ul class="plain"><?php foreach ($l as $r): ?><li><a href="<?= e($r['u']) ?>"><?= e(Calendar::valid((string) $r['t']) ? Calendar::human($r['t'], true) : ($r['t'] ?: 'Başlıksız')) ?></a> <span class="muted"><?= e(mb_strimwidth((string) $r['s'], 0, 120, '…')) ?></span></li><?php endforeach ?></ul></section><?php endforeach ?>
