<?php
/**
 * Ranked search in both languages at once; the counterpart of src/lib/search.ts.
 * MariaDB has no trigram index, so the table {gram} holds the three-letter
 * pieces of names and keywords. They find misspelled words quickly.
 */
declare(strict_types=1);

/** Three-letter pieces of every word, in order, as PostgreSQL's pg_trgm makes them. */
function trigrams(string $text): array
{
    $out = [];
    foreach (preg_split('/[^\p{L}\p{N}]+/u', $text, -1, PREG_SPLIT_NO_EMPTY) as $word) {
        $s = mb_str_split("  $word ");
        for ($i = 0; $i < count($s) - 2; $i++) $out[] = $s[$i] . $s[$i + 1] . $s[$i + 2];
    }
    return $out;
}
/** pg_trgm's word_similarity: the best resemblance between the query and any run of pieces, 0 to 1. */
function similarity(array $q, array $grams): float
{
    $best = 0.0;
    $size = count($q);
    $n = count($grams);
    for ($i = 0; $i < $n; $i++) {
        if (!isset($q[$grams[$i]])) continue;
        $run = [];
        $common = 0;
        for ($j = $i; $j < $n && count($run) < $size * 2; $j++) {
            $g = $grams[$j];
            if (isset($run[$g])) continue;
            $run[$g] = true;
            if (isset($q[$g])) { $common++; $best = max($best, $common / ($size + count($run) - $common)); }
        }
    }
    return $best;
}

function api_search(string $query, array $options = []): array
{
    $q = mb_substr(fold($query), 0, 100);
    if ($q === '') return ['hits' => [], 'total' => 0];
    $words = array_slice(array_values(array_unique(explode(' ', $q))), 0, 8);
    // Entries with every word first; any one word is enough only when those are few.
    $found = search_run($q, $words, 'AND', $options, 0.45);
    if (count($words) > 1 && $found['total'] < 8) $found = search_run($q, $words, 'OR', $options, 0.45);
    // Nothing at all: several typos in a short query, so accept a weaker resemblance.
    return $found['total'] || mb_strlen($q) < 4 ? $found : search_run($q, $words, 'OR', $options, 0.3);
}

function search_run(string $q, array $words, string $join, array $o, float $threshold): array
{
    // Turkish and English both inflect at the end, so match on the front of longer words.
    $stems = array_map(fn($w) => mb_strlen($w) > 5 ? mb_substr($w, 0, max(4, (int) floor(mb_strlen($w) * 0.75))) : $w, $words);
    $grams = array_fill_keys(trigrams(implode(' ', $words)), true);
    $short = mb_strlen($q) < 4;
    $args = [];
    // fold() leaves only letters, digits and spaces, so LIKE wildcards cannot occur.
    $cover = implode(' + ', array_map(function ($s) use (&$args) {
        array_push($args, "%$s%", "%$s%", "%$s%");
        return '(CASE WHEN s.names LIKE ? THEN 12 WHEN s.keywords LIKE ? THEN 8 WHEN s.body LIKE ? THEN 3 ELSE 0 END)';
    }, $stems));
    $direct = ['s.abbr = ?'];
    $args[] = $q;
    foreach ($short ? [['names', "%|$q%"], ['names', "% $q%"], ['keywords', "%|$q%"]] : [['names', "%$q%"]] as [$column, $like]) { $direct[] = "s.$column LIKE ?"; $args[] = $like; }
    $direct[] = '(' . implode(" $join ", array_fill(0, count($stems), "CONCAT(' ', s.body) LIKE ?")) . ')';
    foreach ($stems as $s) $args[] = "% $s%";
    $direct = implode(' OR ', $direct);

    $near = [];
    if (!$short) {
        $keys = array_map('strval', array_keys($grams));
        $near = array_column(rows('SELECT itemId FROM {gram} WHERE gram IN (' . marks($keys) . ') GROUP BY itemId HAVING COUNT(*) >= ' . (int) ceil($threshold * count($keys)) . ' ORDER BY COUNT(*) DESC LIMIT 1500', $keys), 'itemId');
    }
    $where = LIVE;
    $filter = [];
    foreach (['kind' => 'kind', 'category' => 'categoryId'] as $key => $column) if (!empty($o[$key]) && is_string($o[$key])) { $where .= " AND i.$column = ?"; $filter[] = $o[$key]; }
    $rows = rows(
        "SELECT * FROM (SELECT i.id, i.kind, i.nameEn, s.abbr, s.names, s.keywords, $cover AS cover, ($direct) AS direct FROM {search} s JOIN {item} i ON i.id = s.itemId WHERE $where) x WHERE x.direct OR x.id IN (" . marks($near) . ')',
        [...$args, ...$filter, ...$near],
    );
    $hits = [];
    foreach ($rows as $r) {
        $names = similarity($grams, trigrams($r['names']));
        $keywords = similarity($grams, trigrams($r['keywords']));
        if (!$r['direct'] && max($names, $keywords) < $threshold) continue;
        $exact = str_contains($r['names'], "|$q|") ? 120 : (str_contains($r['keywords'], "|$q|") ? 100 : (str_contains($r['names'], "|$q") ? 50 : (str_contains($r['names'], $q) ? 30 : 0)));
        $hits[] = [
            'id' => $r['id'], 'name' => $r['nameEn'],
            'score' => ($r['abbr'] === $q ? 130 : 0) + $exact + $names * 40 + $keywords * 25 + $r['cover'] / count($stems) + (['COMPARISON' => -15, 'COURSE' => -10][$r['kind']] ?? 0),
        ];
    }
    usort($hits, fn($a, $b) => [$b['score'], $a['name']] <=> [$a['score'], $b['name']]);
    $page = array_slice($hits, max(0, (int) ($o['offset'] ?? 0)), max(1, min(100, (int) ($o['limit'] ?? 20))));
    $ids = array_column($page, 'id');
    $cards = array_column($ids ? rows('SELECT i.id, ' . card_columns() . ' FROM {item} i WHERE i.id IN (' . marks($ids) . ')', $ids) : [], null, 'id');
    return ['hits' => array_map(fn($h) => pick($cards[$h['id']], CARD) + ['score' => $h['score']], $page), 'total' => count($hits)];
}

/** All sector meanings of an abbreviation, e.g. RT in warehousing, rail or medicine. */
function api_senses(string $query): array
{
    $abbr = trim($query);
    return preg_match('/^[\p{L}\d&\/-]{2,8}$/u', $abbr) ? rows('SELECT * FROM {abbreviation} WHERE abbr = ? ORDER BY termSlug IS NULL, termSlug, id', [$abbr]) : [];
}
/** Counts searches that found something; only the query text is kept. */
function api_countSearch(string $query): void
{
    $key = mb_substr(fold($query), 0, 60);
    if (mb_strlen($key) < 2 || !api_search($query, ['limit' => 1])['total']) return;
    q('INSERT INTO {search_count} (query, label, hits, lastSeen) VALUES (?, ?, 1, UTC_TIMESTAMP()) ON DUPLICATE KEY UPDATE hits = hits + 1, lastSeen = UTC_TIMESTAMP()', [$key, mb_substr(trim($query), 0, 60)]);
}
