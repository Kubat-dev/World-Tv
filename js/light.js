// Ortam ışığı: yayının renkleri sete, spotlara ve ekran çerçevesine yansır.
import { $ } from './util.js';

const video = $('video'), glow = $('glow'), g = glow.getContext('2d');
const probe = document.createElement('canvas'); probe.width = 6; probe.height = 2;
const p = probe.getContext('2d', { willReadFrequently: true });
let on = false, mix = null, n = 0;

function colour(d, xs) {   // doygunluğu artırılmış ortalama
  let r = 0, gr = 0, b = 0; for (const x of xs) for (const y of [0, 1]) { const i = (y * 6 + x) * 4; r += d[i]; gr += d[i + 1]; b += d[i + 2]; }
  const m = xs.length * 2, a = [r / m, gr / m, b / m], avg = (a[0] + a[1] + a[2]) / 3;
  return a.map(c => Math.max(40, Math.min(255, avg + (c - avg) * 1.7 + 30)));
}
const reset = () => { for (const i of [0, 1, 2]) $('stage').style.removeProperty('--amb' + i); };
function step() {
  const b = document.body, want = !document.hidden && b.classList.contains('onair') && b.dataset.kind === 'tv' && b.dataset.view !== 'tvfull' && $('multi').hidden && video.readyState > 1;
  if (want !== on) { on = want; b.classList.toggle('ambient', on); if (!on) { mix = null; reset(); } }
  if (!on) return;
  try {
    // Kareler yavaşça karışır: ani parlamalar odayı titretmesin
    g.globalAlpha = mix ? .16 : 1; g.drawImage(video, 0, 0, glow.width, glow.height);
    if (n++ % 4) return;
    p.drawImage(glow, 0, 0, 6, 2); const d = p.getImageData(0, 0, 6, 2).data;
    mix = [colour(d, [0, 1]), colour(d, [2, 3]), colour(d, [4, 5])];
    const s = $('stage').style; mix.forEach((c, i) => s.setProperty('--amb' + i, `rgb(${c.map(Math.round).join()})`));
  } catch { clearInterval(timer); b.classList.remove('ambient'); reset(); }   // tarayıcı görüntüyü okutmuyorsa set eski ışığında kalır
}
const timer = setInterval(step, 125);
