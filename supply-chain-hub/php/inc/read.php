<?php
/** What the public pages read; the counterpart of src/lib/items.ts. Only published entries leave this file. */
declare(strict_types=1);

const CARD = ['slug', 'kind', 'nameEn', 'nameTr', 'abbreviation', 'definitionEn', 'definitionTr', 'categoryId', 'verification'];
const KINDS = ['TERM', 'KPI', 'PROCESS', 'METHOD', 'COMPARISON', 'COURSE'];
const DETAIL = ['TERM' => 'term', 'KPI' => 'kpi', 'PROCESS' => 'process', 'METHOD' => 'method', 'COMPARISON' => 'comparison', 'COURSE' => 'course'];
const STATUSES = ['DRAFT', 'SOURCE_PENDING', 'VERIFIED'];
/** In order of weight: of two links between the same entries the later kind is shown. */
const LINK_TYPES = ['RELATED_TO', 'PART_OF', 'USED_IN', 'MEASURED_BY', 'DEPENDS_ON', 'SIMILAR_TO', 'OPPOSITE_OF', 'PROCESS_STEP', 'EQUIPMENT_USED_IN', 'CONFUSED_WITH'];
const LIVE = "i.publishState = 'PUBLISHED'";

function card_columns(): string { return 'i.' . implode(', i.', CARD); }
function pick(array $row, array $keys): array { return array_intersect_key($row, array_flip($keys)); }
function strings($v): array { return is_array($v) ? array_values(array_filter($v, 'is_string')) : []; }

/** A stored row as the pages expect it: lists decoded, and the part of its kind under its own name. */
function full(array $r): array
{
    $detail = decode($r['detail']);
    if ($r['kind'] === 'TERM') $detail += array_fill_keys(['operation', 'principle', 'purpose', 'example', 'pros', 'cons', 'sentence'], null);
    $out = pick($r, ['id', 'version', 'publishState', 'verificationNote', 'subcategoryId', ...CARD]);
    foreach (DETAIL as $kind => $key) $out[$key] = $r['kind'] === $kind ? $detail : null;
    return $out + [
        'synonyms' => decode($r['synonyms']), 'industries' => decode($r['industries']), 'equipment' => decode($r['equipment']),
        'verifiedAt' => iso($r['verifiedAt']), 'createdAt' => iso($r['createdAt']), 'updatedAt' => iso($r['updatedAt']),
    ];
}
function category_row(string $id): ?array { return row('SELECT * FROM {category} WHERE id = ?', [$id]); }

function api_categories(): array
{
    $counts = [];
    foreach (rows('SELECT i.categoryId c, i.subcategoryId s, i.kind k, COUNT(*) n FROM {item} i WHERE ' . LIVE . ' GROUP BY c, s, k') as $r) {
        $counts['c'][$r['c']] = ($counts['c'][$r['c']] ?? 0) + $r['n'];
        if ($r['s'] !== null) $counts['s'][$r['s']] = ($counts['s'][$r['s']] ?? 0) + $r['n'];
        if ($r['k'] === 'TERM') $counts['t'][$r['c']] = ($counts['t'][$r['c']] ?? 0) + $r['n'];
    }
    $subs = [];
    foreach (rows('SELECT * FROM {subcategory} ORDER BY position') as $s) $subs[$s['categoryId']][] = $s + ['count' => $counts['s'][$s['id']] ?? 0];
    return array_map(fn($c) => $c + ['count' => $counts['c'][$c['id']] ?? 0, 'terms' => $counts['t'][$c['id']] ?? 0, 'subcategories' => $subs[$c['id']] ?? []], rows('SELECT * FROM {category} ORDER BY position'));
}

function api_totals(): array
{
    $by = fn($column) => (object) array_column(rows("SELECT i.$column k, COUNT(*) n FROM {item} i WHERE " . LIVE . " GROUP BY i.$column"), 'n', 'k');
    return ['kinds' => $by('kind'), 'statuses' => $by('verification'), 'equipment' => value('SELECT COUNT(*) FROM {item} i WHERE i.equipmentGroup IS NOT NULL AND ' . LIVE)];
}

function api_listItems(array $o): array
{
    $where = [LIVE];
    $args = [];
    $text = fn($k) => isset($o[$k]) && is_string($o[$k]) && $o[$k] !== '' ? $o[$k] : null;
    foreach (['kind' => 'kind', 'category' => 'categoryId', 'sub' => 'subcategoryId', 'group' => 'kpiGroup'] as $key => $column) if (($v = $text($key)) !== null) { $where[] = "i.$column = ?"; $args[] = $v; }
    if (in_array($text('status'), STATUSES, true)) { $where[] = 'i.verification = ?'; $args[] = $o['status']; }
    if (($v = $text('industry')) !== null && preg_match('/^[a-z0-9-]+$/', $v)) { $where[] = 'i.industries LIKE ?'; $args[] = "%\"$v\"%"; }
    if (preg_match('/^[a-z]$/i', $text('letter') ?? '')) { $where[] = 'i.nameEn LIKE ?'; $args[] = $o['letter'] . '%'; }
    $where = implode(' AND ', $where);
    $size = max(1, min(200, (int) ($o['size'] ?? 30)));
    $page = max(1, min(100000, (int) ($o['page'] ?? 1)));
    $order = ['new' => 'i.createdAt DESC, i.slug', 'views' => 'i.views DESC, (SELECT COUNT(*) FROM {relation} r WHERE r.toId = i.id) DESC, i.nameEn'][$text('sort') ?? ''] ?? 'i.nameEn, i.id';
    $total = (int) value("SELECT COUNT(*) FROM {item} i WHERE $where", $args);
    return [
        'items' => rows('SELECT ' . card_columns() . " FROM {item} i WHERE $where ORDER BY $order LIMIT $size OFFSET " . ($page - 1) * $size, $args),
        'total' => $total, 'page' => $page, 'pages' => max(1, (int) ceil($total / $size)),
    ];
}

function api_item(string $kind, string $slug): ?array
{
    $r = row('SELECT i.* FROM {item} i WHERE i.slug = ? AND i.kind = ? AND ' . LIVE, [$slug, $kind]);
    if (!$r) return null;
    $out = full($r);
    if ($kind === 'COMPARISON') {
        $sides = array_column(rows('SELECT * FROM {item} WHERE id IN (?, ?)', [$r['leftId'], $r['rightId']]), null, 'id');
        foreach (['left', 'right'] as $side) $out['comparison'][$side] = full($sides[$r[$side . 'Id']]);
    }
    $out['category'] = category_row($r['categoryId']);
    $out['subcategory'] = $r['subcategoryId'] === null ? null : row('SELECT * FROM {subcategory} WHERE id = ?', [$r['subcategoryId']]);
    $out['citations'] = array_map(fn($s) => ['sourceId' => $s['id'], 'source' => $s], rows('SELECT s.* FROM {citation} c JOIN {source} s ON s.id = c.sourceId WHERE c.itemId = ? ORDER BY c.position', [$r['id']]));
    return $out;
}

function api_cards(array $slugs): array
{
    $slugs = array_slice(array_values(array_unique(strings($slugs))), 0, 500);
    return rows('SELECT ' . card_columns() . ' FROM {item} i WHERE i.slug IN (' . marks($slugs) . ') AND ' . LIVE, $slugs);
}

/** Columns of a linked entry; the formula is shown beside linked KPIs. */
const LINK_COLUMNS = ", i.equipmentGroup `group`, IF(i.kind = 'KPI', i.detail, NULL) kpi";
function to_link(array $r, string $type, string $direction): array
{
    $kpi = decode($r['kpi']);
    return pick($r, [...CARD, 'group']) + ['type' => $type, 'direction' => $direction, 'expression' => $kpi['expression'] ?? null, 'unit' => $kpi['unit'] ?? null];
}
function api_links(int $id): array
{
    $types = "'" . implode("','", LINK_TYPES) . "'";
    $select = 'SELECT r.type, ' . card_columns() . LINK_COLUMNS . ' FROM {relation} r JOIN {item} i ON ';
    $out = [];
    foreach (rows("$select i.id = r.toId WHERE r.fromId = ? AND " . LIVE . ' ORDER BY r.id', [$id]) as $r) $out[$r['slug']] ??= to_link($r, $r['type'], 'out');
    foreach (rows("$select i.id = r.fromId WHERE r.toId = ? AND " . LIVE . " ORDER BY i.nameEn, FIELD(r.type, $types) DESC LIMIT 60", [$id]) as $r) $out[$r['slug']] ??= to_link($r, $r['type'], 'in');
    return array_values($out);
}
function api_related(string $slug): array
{
    $id = value('SELECT id FROM {item} WHERE slug = ?', [$slug]);
    return $id === null ? [] : api_links((int) $id);
}

/** Ids next to the given ones, with how often each is met. */
function around(array $ids): array
{
    $in = marks($ids);
    return rows("SELECT fromId via, toId far FROM {relation} WHERE fromId IN ($in) UNION ALL SELECT toId, fromId FROM {relation} WHERE toId IN ($in)", [...$ids, ...$ids]);
}
/** Processes, KPIs or equipment two links away, strongest connection first. */
function api_indirect(int $id, string $what, int $limit = 3): array
{
    $near = array_values(array_unique(array_column(around([$id]), 'far')));
    if (!$near) return [];
    $near = array_column(rows("SELECT id FROM {item} WHERE kind <> 'COURSE' AND id IN (" . marks($near) . ')', $near), 'id');
    $found = [];
    foreach ($near ? around($near) : [] as $r) $found[$r['far']][$r['via']] = true;
    unset($found[$id]);
    if (!$found) return [];
    $ids = array_keys($found);
    $test = $what === 'EQUIPMENT' ? 'i.equipmentGroup IS NOT NULL' : 'i.kind = ?';
    $list = rows('SELECT i.id, ' . card_columns() . LINK_COLUMNS . ' FROM {item} i WHERE ' . LIVE . " AND i.id IN (" . marks($ids) . ") AND $test", $what === 'EQUIPMENT' ? $ids : [...$ids, $what]);
    usort($list, fn($a, $b) => [count($found[$b['id']]), $a['slug']] <=> [count($found[$a['id']]), $b['slug']]);
    return array_map(fn($r) => to_link($r, 'RELATED_TO', 'out'), array_slice($list, 0, max(1, min(20, $limit))));
}

function api_measures(array $slugs): array
{
    $slugs = array_slice(strings($slugs), 0, 200);
    return array_map(
        fn($r) => ['from' => ['slug' => $r['fromSlug']], 'to' => pick($r, ['slug', 'kind', 'nameEn'])],
        rows("SELECT f.slug fromSlug, i.slug, i.kind, i.nameEn FROM {relation} r JOIN {item} f ON f.id = r.fromId JOIN {item} i ON i.id = r.toId WHERE r.type = 'MEASURED_BY' AND i.kind = 'KPI' AND " . LIVE . ' AND f.slug IN (' . marks($slugs) . ') ORDER BY r.id', $slugs),
    );
}
function api_equipment(): array
{
    return array_map(function ($r) {
        $term = decode($r['detail']);
        return decode($r['equipment']) + ['itemId' => $r['id'], 'item' => pick($r, CARD) + ['term' => ['purpose' => $term['purpose'] ?? null, 'pros' => $term['pros'] ?? null, 'cons' => $term['cons'] ?? null]]];
    }, rows('SELECT i.* FROM {item} i WHERE i.equipmentGroup IS NOT NULL AND ' . LIVE . ' ORDER BY i.nameEn'));
}
function api_courses(): array
{
    return array_map(fn($r) => decode($r['detail']) + ['itemId' => $r['id'], 'item' => pick($r, CARD)], rows("SELECT i.* FROM {item} i WHERE i.kind = 'COURSE' AND " . LIVE . ' ORDER BY i.nameEn'));
}
function api_organizations(): array
{
    return array_map(fn($r) => ['frameworks' => decode($r['frameworks'])] + $r, rows('SELECT * FROM {organization} ORDER BY position'));
}
function api_sources(): array
{
    return with_count('citations', rows('SELECT s.*, (SELECT COUNT(*) FROM {citation} c JOIN {item} i ON i.id = c.itemId WHERE c.sourceId = s.id AND ' . LIVE . ') n FROM {source} s ORDER BY s.publisher, s.title'));
}
/** Moves the count in column n to where Prisma puts it. */
function with_count(string $name, array $rows): array
{
    return array_map(function ($r) use ($name) { $n = $r['n']; unset($r['n']); return $r + ['_count' => [$name => $n]]; }, $rows);
}
function api_side(string $slug): ?array
{
    $r = row('SELECT i.* FROM {item} i WHERE i.slug = ? AND ' . LIVE, [$slug]);
    return $r ? full($r) + ['category' => category_row($r['categoryId'])] : null;
}
function api_comparisonOf(int $a, int $b): ?array
{
    $r = row('SELECT i.slug, i.kind, i.nameEn FROM {item} i WHERE ((i.leftId = ? AND i.rightId = ?) OR (i.leftId = ? AND i.rightId = ?)) AND ' . LIVE, [$a, $b, $b, $a]);
    return $r ? ['item' => $r] : null;
}

/** A step that shares no factor with $n visits every entry once before repeating. */
function day_index(int $day, int $n): int
{
    $gcd = function (int $a, int $b) { while ($b) [$a, $b] = [$b, $a % $b]; return $a; };
    for ($step = max(1, (int) floor($n * 0.618)); $gcd($step, $n) !== 1; $step++);
    return ((($day * $step) % $n) + $n) % $n;
}
function api_daily(string $key, array $industries): array
{
    $industries = strings($industries);
    if (!preg_match('/^\d{4}-\d\d-\d\d$/', $key) || !$industries) throw new InvalidArgumentException('day');
    $day = intdiv((int) strtotime("$key 00:00:00 UTC"), 86400);
    $sector = $industries[day_index($day, count($industries))];
    $of = function (string $where, array $args = []) use ($day) {
        $n = (int) value('SELECT COUNT(*) FROM {item} i WHERE ' . LIVE . " AND $where", $args);
        if (!$n) return null;
        $r = row('SELECT i.* FROM {item} i WHERE ' . LIVE . " AND $where ORDER BY i.slug LIMIT 1 OFFSET " . day_index($day, $n), $args);
        return pick($r, CARD) + ['term' => $r['kind'] === 'TERM' ? ['example' => decode($r['detail'])['example'] ?? null] : null];
    };
    $term = "i.kind = 'TERM' AND i.equipmentGroup IS NULL AND i.categoryId";
    return [
        'term' => $of("$term NOT IN ('warehouse', 'opex')"), 'kpi' => $of("i.kind = 'KPI'"), 'concept' => $of("$term IN ('warehouse', 'opex')"), 'method' => $of("i.kind = 'METHOD'"),
        'equipment' => $of('i.equipmentGroup IS NOT NULL'), 'sector' => $sector, 'sectorItem' => $of("i.kind = 'TERM' AND i.industries LIKE ?", ['%"' . addcslashes($sector, '%_\\') . '"%']),
    ];
}

function api_popularSearches(): array { return array_column(rows('SELECT label FROM {search_count} ORDER BY hits DESC, lastSeen DESC LIMIT 8'), 'label'); }

/** The entry with its neighbours up to two links away, closest and best connected first. */
function api_graph(string $focus, int $depth, int $max = 90): ?array
{
    $start = value('SELECT i.id FROM {item} i WHERE i.slug = ? AND ' . LIVE, [$focus]);
    if ($start === null) return null;
    $max = min(150, max(10, $max));
    $level = [$start => 0];
    $met = [];
    $edge = [$start];
    for ($d = 1; $d <= min(2, $depth) && $edge; $d++) {
        // Courses and comparisons touch many terms and would pull unrelated ones together, so they are end points only.
        if ($d > 1) $edge = array_column(rows("SELECT id FROM {item} WHERE kind NOT IN ('COURSE', 'COMPARISON') AND id IN (" . marks($edge) . ')', $edge), 'id');
        $next = [];
        foreach ($edge ? around($edge) : [] as ['far' => $far]) {
            $met[$far] = ($met[$far] ?? 0) + 1;
            if (!isset($level[$far])) { $level[$far] = $d; $next[] = $far; }
        }
        $edge = $next;
    }
    $ids = array_keys($level);
    $nodes = rows('SELECT i.id, i.equipmentGroup, ' . card_columns() . ' FROM {item} i WHERE ' . LIVE . ' AND i.id IN (' . marks($ids) . ')', $ids);
    usort($nodes, fn($a, $b) => [$level[$a['id']], $met[$b['id']] ?? 0, $a['slug']] <=> [$level[$b['id']], $met[$a['id']] ?? 0, $b['slug']]);
    $truncated = count($nodes) > $max;
    $nodes = array_slice($nodes, 0, $max);
    $slugs = array_column($nodes, 'slug', 'id');
    $in = marks($slugs);
    $degree = [];
    $edges = [];
    foreach (rows("SELECT fromId, toId, type FROM {relation} WHERE fromId IN ($in) AND toId IN ($in) ORDER BY id", [...array_keys($slugs), ...array_keys($slugs)]) as $r) {
        $edges[] = ['from' => $slugs[$r['fromId']], 'to' => $slugs[$r['toId']], 'type' => $r['type']];
        foreach ([$r['fromId'], $r['toId']] as $id) $degree[$id] = ($degree[$id] ?? 0) + 1;
    }
    return ['nodes' => array_map(fn($n) => pick($n, CARD) + ['equipment' => $n['equipmentGroup'] !== null, 'degree' => $degree[$n['id']] ?? 0], $nodes), 'edges' => $edges, 'truncated' => $truncated];
}

function api_view(string $slug): void { q("UPDATE {item} SET views = views + 1 WHERE slug = ? AND publishState = 'PUBLISHED'", [$slug]); }
