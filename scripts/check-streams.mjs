// Yayın adreslerini dener: DEAD = kesin kapalı, NOCORS = tarayıcıya izin vermiyor.
// Zaman aşımı ve 403 işaretlenmez: deneme yurt dışından yapıldığı için bölge kısıtı olabilir.
export const DEAD = 16, NOCORS = 32;   // js/util.js ile aynı bayraklar

// Bazı yayıncılar siteye göre izin verir; sitenin kendi adresiyle sor
const ORIGIN = `https://${(process.env.GITHUB_REPOSITORY_OWNER || 'example').toLowerCase()}.github.io`;
export const tally = {};   // yanıtların dökümü: denemenin sağlıklı olup olmadığını gösterir
const count = k => { tally[k] = (tally[k] || 0) + 1; };

async function probe(url, ms) {
  const ac = new AbortController(), timer = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch(url, { signal: ac.signal, headers: { Origin: ORIGIN, 'User-Agent': 'Mozilla/5.0' } });
    count(r.status);
    if (r.status === 404 || r.status === 410) return DEAD;
    if (!r.ok) return r.status >= 500 ? 'retry' : null;
    const cors = r.headers.get('access-control-allow-origin');
    if (/\.m3u8($|\?)/i.test(url)) {
      const { value } = await r.body.getReader().read();
      if (!new TextDecoder().decode(value).includes('#EXTM3U')) return DEAD;
    }
    return cors ? 0 : NOCORS;
  } catch (e) {
    if (ac.signal.aborted) { count('zaman aşımı'); return 'timeout'; }
    count(e.cause?.code || e.name);
    return ['ENOTFOUND', 'ECONNREFUSED'].includes(e.cause?.code) ? 'retry' : null;
  } finally { clearTimeout(timer); ac.abort(); }
}

export async function check(urls, { workers = 150, perHost = 4, ms = 12000, limit = 20 * 60e3 } = {}) {
  const end = Date.now() + limit, result = new Map(), hosts = new Map();
  for (const u of urls) { let h; try { h = new URL(u).host; } catch { continue; } if (!hosts.has(h)) hosts.set(h, []); hosts.get(h).push(u); }
  // Aynı sunucuya en çok perHost eşzamanlı istek; büyük sunucular önce başlar
  const lanes = [];
  for (const list of [...hosts.values()].sort((a, b) => b.length - a.length)) {
    const host = { list, slow: 0 };
    for (let i = 0; i < Math.min(perHost, list.length); i++) lanes.push(host);
  }
  const again = [];
  await Promise.all(Array.from({ length: workers }, async () => {
    for (let h; (h = lanes.shift());) while (h.list.length && h.slow < 6 && Date.now() < end) {
      const u = h.list.pop(), r = await probe(u, ms);
      h.slow = r === 'timeout' ? h.slow + 1 : 0;      // üst üste yanıt vermeyen sunucuyu bırak
      if (r === 'retry') again.push(u); else if (typeof r === 'number') result.set(u, r);
    }
  }));
  const skipped = [...hosts.values()].reduce((n, l) => n + l.length, 0); if (skipped) tally['atlanan'] = skipped;
  // Anlık arızayı kapalı sayma: ikinci denemede de olmuyorsa kapalı
  await Promise.all(Array.from({ length: workers / 3 }, async () => {
    for (let u; (u = again.pop()) && Date.now() < end + 3 * 60e3;) { const r = await probe(u, ms); if (r === 'retry') result.set(u, DEAD); else if (typeof r === 'number') result.set(u, r); }
  }));
  return result;
}
