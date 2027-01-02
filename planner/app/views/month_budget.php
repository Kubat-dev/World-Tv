<?php echo Ui::monthPills($ym, 'butce', $prev, $next); $out = $sum['fixed'] + $sum['expense']; $left = $sum['income'] - $out - $sum['saving'];
$def = $ym === date('Y-m') ? today() : $first;
$list = function (string $type, int $min, bool $full, string $ph) use ($rows, $first, $def): string {
    $h = '<ul class="lines">';
    foreach ($rows[$type] as $r) $h .= Ui::money($r, ['type' => $type, 'date' => $first], $full, '');
    for ($i = 0; $i < max(1, $min - count($rows[$type])); $i++) $h .= Ui::money(null, ['type' => $type, 'date' => $full ? $def : $first], $full, $i ? '' : $ph);
    return $h . '</ul>';
}; ?>
<div class="head"><h1><?= Calendar::MONTHS[$m] ?> bütçesi</h1><span class="aside"><?= $year ?></span></div>
<p class="sub">Önce geliri ve sabit giderleri yaz, kalanı planla.</p>
<div class="tiles" data-live="totals">
<div><span>Toplam gelir</span><strong><?= money($sum['income']) ?></strong></div><div><span>Toplam gider</span><strong><?= money($out) ?></strong></div>
<div><span>Kenara koyduğum</span><strong><?= money($sum['saving']) ?></strong></div><div<?= $left < 0 ? ' class="neg"' : '' ?>><span><?= $left < 0 ? 'Bütçe aşıldı' : 'Kalan' ?></span><strong><?= money($left) ?></strong></div></div>
<div class="trio">
<section class="card"><h2>Gelir</h2><?= $list('income', 4, false, 'Kaynak') ?></section>
<section class="card"><h2>Sabit giderler</h2><?= $list('fixed', 4, false, 'Kira, fatura, abonelik') ?></section>
<section class="card"><h2>Kenara koyduğum</h2><?= $list('saving', 4, false, 'Nereye?') ?></section>
</div>
<p class="actions"><button type="button" class="btn ghost" data-action="copy-fixed" data-body="<?= j(['month' => $ym]) ?>">Geçen ayın gelir ve sabit giderlerini kopyala</button> <a class="btn ghost" href="<?= url("/butce-$year.csv") ?>"><?= $year ?> bütçesini Excel'e aktar</a></p>
<section class="card"><h2>Harcamalar</h2><?= $list('expense', 8, true, 'Ne için?') ?></section>
<datalist id="cats"><?php foreach (array_unique([...$known, 'Market', 'Ulaşım', 'Yemek', 'Ev', 'Sağlık', 'Giyim', 'Eğlence', 'Eğitim']) as $c): ?><option value="<?= e($c) ?>"></option><?php endforeach ?></datalist>
<section class="card"><h2>Nereye gitti?</h2><div data-live="cats">
<?php $lim = array_column($limits, null, 'category'); foreach ($lim as $c => $_) $cats += [$c => 0.0]; $max = $cats ? max(1, max($cats)) : 1; ?>
<?php if ($cats): ?><ul class="meters"><?php foreach ($cats as $c => $v): $l = isset($lim[$c]) ? (float) $lim[$c]['amount'] : null; $over = $l !== null && $v > $l; ?>
<li><span><?= e($c) ?></span><span class="bar<?= $over ? ' over' : '' ?>"><i style="width:<?= round(min(100, 100 * $v / ($l ?: $max)), 1) ?>%"></i></span><span class="n"><?= money($v) ?><?= $l !== null ? ' / ' . money($l) : '' ?><?= $over ? ' <b class="bad">⚠ aşıldı</b>' : '' ?></span></li>
<?php endforeach ?></ul><p class="muted">Sınır koyduğun kategorilerde çubuk sınıra göre, diğerlerinde en büyük harcamaya göre dolar.</p><?php else: ?><p class="muted">Harcama yazdıkça kategorilere dağılımı burada görünür.</p><?php endif ?></div>
<h3>Aylık kategori sınırları</h3><ul class="plain"><?php foreach ($limits as $l): ?><li><button type="button" class="link" data-open="limit" data-row="<?= j(['amount' => num($l['amount'])] + $l) ?>"><?= e($l['category']) ?></button> <?= money($l['amount']) ?></li><?php endforeach ?></ul>
<button type="button" class="btn ghost" data-open="limit">Sınır ekle</button></section>
<?= Ui::dialog('limit', 'budget_limits', 'Aylık kategori sınırı', Ui::field('Kategori', '<input name="category" required maxlength="60" list="cats">') . Ui::field('Sınır', '<input name="amount" required inputmode="decimal" placeholder="5.000">')) ?>
