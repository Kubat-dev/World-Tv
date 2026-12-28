export const $ = id => document.getElementById(id);
export const GEO = 1, PART = 2, HTTP = 4, HEAD = 8, DEAD = 16, NOCORS = 32;   // scripts/build-catalog.mjs ile aynı

// Öğe oluşturur. Dış veriler yalnızca metin olarak girer, HTML olarak asla.
export function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in n ? (n[k] = v) : n.setAttribute(k, v);
  n.append(...kids.filter(k => k != null));
  return n;
}
// "Işık TV", "isik tv" ve "IŞIK" aynı sonucu versin
export const fold = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ı/g, 'i');

const make = type => { const d = new Intl.DisplayNames(['tr'], { type }); return c => { try { return d.of(c) || c; } catch { return c; } }; };
export const countryName = make('region');
const lang3 = make('language');
export const langName = c => { if (c === 'zza') return 'Zazaca'; const n = lang3(c); return n === c ? c : n[0].toLocaleUpperCase('tr') + n.slice(1); };
export const num = n => Number(n).toLocaleString('tr');

export const CATS = { animation: 'Animasyon', auto: 'Otomobil', business: 'Ekonomi', classic: 'Klasik', comedy: 'Komedi', cooking: 'Yemek', culture: 'Kültür', documentary: 'Belgesel', education: 'Eğitim', entertainment: 'Eğlence', family: 'Aile', general: 'Genel', interactive: 'Etkileşimli', kids: 'Çocuk', legislative: 'Meclis', lifestyle: 'Yaşam', movies: 'Film', music: 'Müzik', news: 'Haber', outdoor: 'Doğa sporları', public: 'Kamu', relax: 'Dinlendirici', religious: 'Dinî', science: 'Bilim', series: 'Dizi', shop: 'Alışveriş', sports: 'Spor', travel: 'Gezi', weather: 'Hava durumu', woman: 'Kadın' };
export const TAGS = { pop: 'Pop', rock: 'Rock', news: 'Haber', talk: 'Sohbet', jazz: 'Caz', classical: 'Klasik', dance: 'Dans', electronic: 'Elektronik', folk: 'Halk müziği', 'hip hop': 'Hip hop', '80s': '80’ler', '90s': '90’lar', oldies: 'Nostalji', chillout: 'Chillout', metal: 'Metal', sports: 'Spor', religious: 'Dinî' };

// Güvenli sayfada http adresleri engellenir; https sürümünü deneriz.
export const secure = u => location.protocol === 'https:' ? u.replace(/^http:/i, 'https:') : u;

export const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('worldai.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('worldai.' + k, JSON.stringify(v)); return true; } catch { return false; } },
};

let toastTimer;
export function toast(text) { $('toast').textContent = text; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').textContent = '', 3500); }
export async function copy(text, ok) { try { await navigator.clipboard.writeText(text); toast(ok); } catch { toast('Kopyalanamadı: ' + text); } }

export function logo(item) {
  const box = el('span', { className: 'logo' });
  const initials = () => { box.textContent = (item.name.match(/[\p{L}\p{N}]+/gu) || ['?']).slice(0, 2).map(w => w[0]).join('').toLocaleUpperCase('tr'); };
  if (/^https?:/i.test(item.logo)) box.append(el('img', { loading: 'lazy', decoding: 'async', referrerPolicy: 'no-referrer', alt: '', onerror: initials, src: secure(item.logo) }));
  else initials();
  return box;
}
