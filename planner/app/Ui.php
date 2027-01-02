<?php
declare(strict_types=1);

/** Görünümlerin ortak parçaları */
final class Ui
{
    public const AREAS = ['is' => 'İş ve kariyer', 'para' => 'Para', 'saglik' => 'Sağlık', 'ogrenme' => 'Öğrenmek istediklerim', 'aile' => 'Aile ve arkadaşlar', 'kendim' => 'Kendim için'];
    public const COLORS = ['#e85a0d' => 'Turuncu', '#2f6fde' => 'Mavi', '#0e9f6e' => 'Yeşil', '#c2255c' => 'Pembe', '#6741d9' => 'Mor', '#12889b' => 'Turkuaz', '#a87d3a' => 'Kahve', '#c92a2a' => 'Kırmızı'];
    public const MOODS = [1 => 'Kötü', 'Düşük', 'Normal', 'İyi', 'Harika'];

    /** Tek bir çizgili satır. $row boşsa yazılınca kayda dönüşen boş satırdır. */
    public static function line(string $res, ?array $row, array $new, string $ph = '', bool $menu = false): string
    {
        $id = $row['id'] ?? '';
        $done = !empty($row['done']);
        $title = $row['title'] ?? '';
        return '<li class="line' . ($done ? ' done' : '') . '" data-res="' . $res . '" data-id="' . $id . '" data-new="' . j($new ?: new stdClass) . '"' . ($row ? ' data-row="' . j($row) . '"' : '') . ($menu ? ' data-menu' : '') . '>'
            . '<input type="checkbox" data-f="done" aria-label="Tamamlandı"' . ($done ? ' checked' : '') . '>'
            . '<input class="txt" data-f="title" maxlength="255" autocomplete="off" aria-label="' . e($ph ?: 'Yeni satır') . '" value="' . e($title) . '" placeholder="' . e($ph) . '">'
            . ($menu ? '<button type="button" class="ico" data-open="task" aria-label="Görevi düzenle" title="Düzenle, taşı, tekrarla">⋯</button>' : '<button type="button" class="ico" data-del aria-label="Sil">×</button>') . '</li>';
    }

    /** Dolu satırlar + en az $min satıra tamamlayan boşlar; $max varsa üstüne çıkılmaz. */
    public static function lines(string $res, array $rows, array $new, int $min, int $max = 0, string $ph = '', bool $menu = false): string
    {
        $h = '';
        foreach ($rows as $r) $h .= self::line($res, $r, $new, '', $menu);
        $blank = max($min - count($rows), $max && count($rows) >= $max ? 0 : 1);
        for ($i = 0; $i < $blank; $i++) $h .= self::line($res, null, $new, $i ? '' : $ph, $menu);
        return '<ul class="lines"' . ($max ? " data-max=\"$max\"" : '') . '>' . $h . '</ul>';
    }

    public static function money(?array $r, array $new, bool $full, string $ph): string
    {
        $i = fn(string $f, string $attr, mixed $v, string $l) => "<input data-f=\"$f\" $attr aria-label=\"$l\" value=\"" . e($v) . '">';
        return '<li class="line mrow' . ($full ? ' full' : '') . '" data-res="transactions" data-id="' . ($r['id'] ?? '') . '" data-new="' . j($new) . '">'
            . ($full ? $i('date', 'type="date" required', $r['date'] ?? $new['date'], 'Tarih') : '')
            . $i('title', 'class="txt" maxlength="190" required autocomplete="off" placeholder="' . e($ph) . '"', $r['title'] ?? '', 'Açıklama')
            . ($full ? $i('category', 'class="txt" maxlength="60" list="cats" placeholder="Kategori"', $r['category'] ?? '', 'Kategori') : '')
            . $i('amount', 'class="amt" inputmode="decimal" required placeholder="0"', isset($r['amount']) ? num($r['amount']) : '', 'Tutar')
            . '<button type="button" class="ico" data-del aria-label="Sil">×</button></li>';
    }

    public static function chip(array $ev, string $d): string
    {
        $t = $ev['start_time'] && $ev['on'] === $d ? '<b>' . substr($ev['start_time'], 0, 5) . '</b> ' : '';
        return '<button type="button" class="chip" style="--e:' . e($ev['color']) . '" data-open="event" data-row="' . j($ev) . '">' . $t . e($ev['title']) . '</button>';
    }

    public static function marks(array $cal, string $d): string
    {
        $h = '';
        foreach ($cal['holidays'][$d] ?? [] as $x) $h .= '<span class="mark ' . $x['type'] . '">' . e($x['name']) . '</span>';
        foreach ($cal['birthdays'][$d] ?? [] as $b) $h .= '<span class="mark bday">' . e($b['name']) . ($b['age'] ? " {$b['age']} yaşında" : ' doğum günü') . '</span>';
        if (isset($cal['leaves'][$d])) $h .= '<span class="mark leave">İzin' . ($cal['leaves'][$d]['note'] ? ': ' . e($cal['leaves'][$d]['note']) : '') . '</span>';
        return $h;
    }

    public static function offDay(array $cal, string $d): bool
    {
        foreach ($cal['holidays'][$d] ?? [] as $h) if ($h['type'] === 'official' && !$h['half']) return true;
        return false;
    }

    public static function pills(array $links): string
    {
        $h = '<nav class="pills" aria-label="Sayfa">';
        foreach ($links as [$t, $u, $attr]) $h .= '<a href="' . e(url($u)) . '"' . ($attr === true ? ' aria-current="page"' : ($attr ? ' ' . $attr : '')) . '>' . e($t) . '</a>';
        return $h . '</nav>';
    }

    public static function monthPills(string $ym, string $tab, string $prev, string $next): string
    {
        $s = ['cal' => '', 'hedef' => '/hedef', 'butce' => '/butce'][$tab];
        return self::pills([[substr($ym, 0, 4), '/yil/' . substr($ym, 0, 4), ''], ['Takvim', "/ay/$ym", $tab === 'cal'], ['Hedef ve alışkanlık', "/ay/$ym/hedef", $tab === 'hedef'], ['Bütçe', "/ay/$ym/butce", $tab === 'butce'],
            ['‹ Önceki', "/ay/$prev$s", 'data-prev'], ['Sonraki ›', "/ay/$next$s", 'data-next']]);
    }

    public static function yearPills(int $y, string $tab): string
    {
        $l = [];
        foreach (['' => 'Takvim', '/hedefler' => 'Hedefler', '/ceyrekler' => 'Dört çeyrek', '/tatiller' => 'Tatiller', '/ozet' => 'Özet'] as $s => $n) $l[] = [$n, "/yil/$y$s", $s === $tab];
        $l[] = ['‹ ' . ($y - 1), '/yil/' . ($y - 1) . $tab, 'data-prev'];
        $l[] = [($y + 1) . ' ›', '/yil/' . ($y + 1) . $tab, 'data-next'];
        return self::pills($l);
    }

    public static function dialog(string $id, string $res, string $title, string $fields, string $extra = ''): string
    {
        return "<dialog id=\"dlg-$id\" aria-labelledby=\"dlg-$id-t\"><form data-form=\"$res\"><h2 id=\"dlg-$id-t\">" . e($title) . "</h2>$fields<p class=\"err\" role=\"alert\" hidden></p>"
            . "<div class=\"dlg-foot\"><button type=\"button\" class=\"btn danger\" data-dlg-del hidden>Sil</button>$extra<span class=\"sp\"></span><button type=\"button\" class=\"btn ghost\" data-close>Vazgeç</button><button class=\"btn\">Kaydet</button></div></form></dialog>";
    }

    public static function field(string $label, string $control): string { return "<label class=\"field\"><span>$label</span>$control</label>"; }
    public static function select(string $name, array $opts, mixed $cur = null, string $attr = ''): string
    {
        $h = "<select name=\"$name\" $attr>";
        foreach ($opts as $v => $l) $h .= '<option value="' . e($v) . '"' . ((string) $v === (string) $cur ? ' selected' : '') . '>' . e($l) . '</option>';
        return $h . '</select>';
    }
}
