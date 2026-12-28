// Bir kez çalışır: world-atlas sayısal ülke kimliklerini ISO alpha-2 koduna çevirir.
// Kullanım: node build-map.mjs <node_modules yolu> <çıktı klasörü>
import { readFileSync, writeFileSync } from 'node:fs';
const [nm, out] = process.argv.slice(2);
const iso = new Map(JSON.parse(readFileSync(`${nm}/world-countries/countries.json`)).map(c => [c.ccn3, c.cca2]));
for (const res of ['50m', '110m']) {
  const t = JSON.parse(readFileSync(`${nm}/world-atlas/countries-${res}.json`));
  const missing = [];
  for (const g of t.objects.countries.geometries) {
    const name = g.properties.name;
    const code = name === 'Kosovo' ? 'XK' : iso.get(String(g.id).padStart(3, '0'));
    if (!code) missing.push(name);
    g.id = code || '';
  }
  delete t.objects.land;
  writeFileSync(`${out}/world-${res}.json`, JSON.stringify(t));
  console.log(res, t.objects.countries.geometries.length, 'ülke; kodsuz:', missing.join(', '));
}
