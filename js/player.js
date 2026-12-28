import { $, el, logo, secure, countryName, langName, CATS, GEO, PART, HTTP, HEAD } from './util.js';

const video = $('video'), audio = $('audio');
let hls = null, run = 0, item = null, srcIndex = 0, media = video, Hls = null, hooks = {}, started = false;

let hlsLoading;
export const loadHls = () => hlsLoading ??= new Promise((ok, no) => {
  const s = el('script', { src: 'vendor/hls.min.js', onload: () => ok(Hls = window.Hls), onerror: () => { hlsLoading = null; no(new Error('hls.js yüklenemedi')); } }); document.head.append(s);
});

function overlay(text, ...buttons) { $('overlay').replaceChildren(...(text ? [el('span', { textContent: text }), ...(buttons.length ? [el('div', {}, ...buttons)] : [])] : [])); }
// Geçiş jeneriği: kapaklar kapanır, yayın gelince açılır
function cue(text) { document.body.classList.toggle('cue', !!text); if (text) $('cuetext').textContent = text; }
const button = (textContent, onclick) => el('button', { textContent, onclick });

function clear() {
  hls?.destroy(); hls = null;
  for (const m of [video, audio]) { m.pause(); m.removeAttribute('src'); m.load(); }
  $('quality').replaceChildren(el('option', { value: -1, textContent: 'Otomatik' }));
}

// Bir kaynağı dener: ses/görüntü gerçekten başlayınca çözülür, yoksa reddedilir.
function attempt(src, id) {
  return new Promise((ok, no) => {
    const ac = new AbortController(), on = (e, f) => media.addEventListener(e, f, { signal: ac.signal });
    const end = f => v => { ac.abort(); clearTimeout(timer); f(v); };
    const pass = end(ok), fail = end(no), timer = setTimeout(() => fail(new Error('zaman aşımı')), 15000);
    // Yeni bir yayın seçildiyse bu deneme sessizce biter
    const play = () => media.play().catch(e => { if (e.name === 'NotAllowedError') pass('gesture'); });
    on('playing', () => pass('playing'));
    on('error', () => { if (!hls) fail(new Error('biçim ya da erişim')); });
    const url = secure(src.url), isHls = src.hls || /\.m3u8($|[?#])/i.test(url) || (item.kind === 'tv' && !/\.(mp4|webm|mp3|aac)($|\?)/i.test(url));
    if (!isHls) { media.src = url; play(); return; }
    loadHls().then(() => {
      if (id !== run) return fail(new Error('iptal'));
      if (!Hls.isSupported()) { media.src = url; play(); return; }
      hls = new Hls({ manifestLoadingTimeOut: 10000, backBufferLength: 30, capLevelToPlayerSize: true });
      let recovered = 0; const me = hls;
      hls.on(Hls.Events.MANIFEST_PARSED, (_, d) => {
        const rows = d.levels.map((l, i) => ({ i, h: l.height, b: l.bitrate })).sort((a, b) => b.h - a.h || b.b - a.b);
        $('quality').replaceChildren(el('option', { value: -1, textContent: 'Otomatik' }), ...(rows.length > 1 ? rows.map(l => el('option', { value: l.i, textContent: (l.h ? l.h + 'p' : 'Seviye') + (l.b ? ` · ${(l.b / 1e6).toFixed(1).replace('.', ',')} Mb/sn` : '') })) : []));
        play();
      });
      hls.on(Hls.Events.ERROR, (_, d) => {
        if (!d.fatal || me !== hls) return;
        if (d.type === Hls.ErrorTypes.MEDIA_ERROR && recovered++ < 2) return me.recoverMediaError();
        if (started && d.type === Hls.ErrorTypes.NETWORK_ERROR && recovered++ < 3) return void setTimeout(() => me === hls && me.startLoad(), 1500);
        if (started) lost(id); else fail(new Error(d.details));
      });
      hls.loadSource(url); hls.attachMedia(media);
    }).catch(fail);
  });
}

function lost(id) { if (id !== run) return; started = false; if (srcIndex + 1 < item.src.length) go(srcIndex + 1); else failed(); }
function failed() {
  clear(); cue(''); hooks.result?.(item, false);
  const f = item.src.reduce((a, s) => a | s.flags, 0);
  const why = f & GEO ? 'Bu yayın bazı ülkelerde kapalı.' : f & HEAD ? 'Bu yayın yalnızca VLC gibi bir oynatıcıda açılabilir.' : f & HTTP && location.protocol === 'https:' ? 'Yayıncı güvenli bağlantı sunmuyor.' : f & PART ? 'Bu yayın günün her saati açık değil.' : 'Yayın kapalı olabilir ya da tarayıcıya izin vermiyor.';
  overlay('Açılamadı. ' + why, button('Sonraki yayın', () => hooks.step?.(1)), button('Tekrar dene', () => go(0)));
  sync();
}

async function go(i) {
  const id = ++run; started = false; sync();
  for (srcIndex = i; srcIndex < item.src.length; srcIndex++) {
    clear(); $('source').value = srcIndex;
    overlay(''); cue(srcIndex ? `Kaynak ${srcIndex + 1} deneniyor` : 'Yayına bağlanıyor');
    try {
      const r = await attempt(item.src[srcIndex], id); if (id !== run) return;
      started = true; cue(''); overlay(''); if (r === 'gesture') overlay('Tarayıcı otomatik başlatmaya izin vermedi.', button('Oynat', () => { overlay(''); media.play().catch(() => failed()); }));
      hooks.result?.(item, true); sync(); return;
    } catch { if (id !== run) return; }
  }
  srcIndex = item.src.length - 1; failed();
}

function sync() { document.body.classList.toggle('onair', started && !media.paused); $('sign').textContent = started && !media.paused ? 'Yayında' : 'Yayın dışı'; $('toggle').textContent = media.paused ? 'Oynat' : 'Duraklat'; if ('mediaSession' in navigator) navigator.mediaSession.playbackState = media.paused ? 'paused' : 'playing'; }
for (const m of [video, audio]) { m.addEventListener('play', sync); m.addEventListener('pause', sync); m.addEventListener('error', () => { if (started && !hls && m === media && m.getAttribute('src')) lost(run); }); }
video.addEventListener('waiting', () => started && overlay('Arabelleğe alınıyor…'));
video.addEventListener('playing', () => started && overlay(''));
audio.addEventListener('ended', () => started && lost(run));

export const describe = i => (i.kind === 'tv'
  ? [i.cc && countryName(i.cc), i.cats?.slice(0, 2).map(c => CATS[c] || c).join(', '), i.langs?.slice(0, 2).map(langName).join(', ')]
  : [i.cc && countryName(i.cc), i.tags?.join(', '), i.bitrate ? `${i.codec} ${i.bitrate} kb/sn` : '']).filter(Boolean).join(' · ');

export const player = {
  get item() { return item; }, get media() { return media; }, get url() { return item?.src[srcIndex]?.url; },
  init(h) {
    hooks = h; const v = h.volume ?? 1; video.volume = audio.volume = v; $('volume').value = v;
    $('volume').oninput = e => { video.volume = audio.volume = +e.target.value; video.muted = audio.muted = false; h.onVolume(+e.target.value); };
    $('quality').onchange = e => { if (hls) hls.currentLevel = +e.target.value; };
    $('source').onchange = e => go(+e.target.value);
    $('pip').hidden = !document.pictureInPictureEnabled;
    $('pip').onclick = () => (document.pictureInPictureElement ? document.exitPictureInPicture() : video.requestPictureInPicture()).catch(() => {});
    if ('mediaSession' in navigator) for (const [a, f] of [['play', () => this.toggle()], ['pause', () => this.toggle()], ['nexttrack', () => h.step(1)], ['previoustrack', () => h.step(-1)]]) try { navigator.mediaSession.setActionHandler(a, f); } catch { /* desteklenmiyor */ }
  },
  play(i) {
    item = i; media = i.kind === 'tv' ? video : audio; document.body.dataset.kind = i.kind;
    $('nowname').textContent = i.name; $('nowmeta').textContent = describe(i);
    $('art').replaceChildren(logo(i));
    $('cuelogo').replaceChildren(logo(i)); $('cuename').textContent = i.name; $('bumper').dataset.cut = Math.floor(Math.random() * 3);
    $('source').replaceChildren(...i.src.map((s, n) => el('option', { value: n, textContent: `${n + 1}. ${s.height ? s.height + 'p' : 'Otomatik'}${s.flags & GEO ? ' · bölge kısıtlı' : ''}` })));
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: i.name, artist: describe(i), artwork: /^https:/.test(i.logo) ? [{ src: i.logo }] : [] });
    go(0);
  },
  toggle() {
    if (!item) return; if (!started) return go(0);
    if (!media.paused) return media.pause();
    overlay(''); if (hls?.liveSyncPosition) media.currentTime = hls.liveSyncPosition;   // canlı yayına yetiş
    media.play().catch(() => go(0));
  },
  stop() { run++; started = false; cue(''); clear(); item = null; overlay(''); sync(); },
  mute() { video.muted = audio.muted = !video.muted; return video.muted; },
  fullscreen() { if (document.fullscreenElement) document.exitFullscreen(); else if ($('screen').requestFullscreen) $('screen').requestFullscreen().catch(() => {}); else video.webkitEnterFullscreen?.(); },
};
