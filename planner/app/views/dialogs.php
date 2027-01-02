<?php
$colors = '<fieldset class="swatches"><legend>Renk</legend>';
foreach (Ui::COLORS as $c => $n) $colors .= "<label style=\"--e:$c\" title=\"$n\"><input type=\"radio\" name=\"color\" value=\"$c\" aria-label=\"$n\"" . ($c === '#e85a0d' ? ' checked' : '') . '></label>';
$colors .= '</fieldset>';
echo Ui::dialog('task', 'tasks', 'Görev',
    Ui::field('Yapılacak iş', '<input name="title" required maxlength="255">')
    . '<div class="two">' . Ui::field('Gün', '<input type="date" name="date">') . Ui::field('Tekrar', Ui::select('repeat_every', ['none' => 'Tekrarlama', 'daily' => 'Her gün', 'weekday' => 'Hafta içi her gün', 'weekly' => 'Her hafta', 'monthly' => 'Her ay', 'yearly' => 'Her yıl'])) . '</div>'
    . Ui::field('Kategori', '<input name="category" maxlength="60">') . Ui::field('Not', '<textarea name="note" rows="3"></textarea>')
    . '<label class="check"><input type="checkbox" name="priority"> Günün 3 önceliğinden biri</label>');
echo Ui::dialog('event', 'events', 'Etkinlik',
    Ui::field('Ne var?', '<input name="title" required maxlength="255">')
    . '<div class="two">' . Ui::field('Başlangıç', '<input type="date" name="start_date" required>') . Ui::field('Saat (boşsa tüm gün)', '<input type="time" name="start_time">')
    . Ui::field('Bitiş', '<input type="date" name="end_date" required>') . Ui::field('Saat', '<input type="time" name="end_time">') . '</div>'
    . Ui::field('Yer', '<input name="location" maxlength="190">')
    . '<div class="two">' . Ui::field('Tekrar', Ui::select('repeat_every', ['none' => 'Tekrarlama', 'daily' => 'Her gün', 'weekly' => 'Her hafta', 'monthly' => 'Her ay', 'yearly' => 'Her yıl'])) . Ui::field('Tekrar bitişi', '<input type="date" name="repeat_until">') . '</div>'
    . Ui::field('Hatırlat', Ui::select('remind_min', ['' => 'Hatırlatma', '0' => 'Başladığında', '10' => '10 dakika önce', '30' => '30 dakika önce', '60' => '1 saat önce', '1440' => '1 gün önce', '10080' => '1 hafta önce']))
    . $colors . Ui::field('Not', '<textarea name="note" rows="2"></textarea>'),
    '<button type="button" class="btn ghost" data-skip hidden>Yalnızca bu günü sil</button>');
?>
<dialog id="dlg-help"><form method="dialog"><h2>Klavye kısayolları</h2>
<dl class="keys"><dt>T</dt><dd>Bugüne git</dd><dt>← →</dt><dd>Önceki, sonraki sayfa</dd><dt>H</dt><dd>Hafta</dd><dt>A</dt><dd>Ay</dd><dt>E</dt><dd>Etkinlik ekle</dd><dt>/</dt><dd>Ara</dd><dt>?</dt><dd>Bu liste</dd></dl>
<div class="dlg-foot"><span class="sp"></span><button class="btn">Kapat</button></div></form></dialog>
