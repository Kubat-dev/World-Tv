# Dünya Televizyonları

Dünya haritasından canlı TV kanallarını ve radyoları keşfetmek için statik web uygulaması. Derleme adımı ve API anahtarı yoktur.

## Çalıştırma
```bash
cd dunya-televizyonlari
python3 -m http.server 8003   # http://localhost:8003
```
Dosyayı çift tıklayarak açmak yetmez; tarayıcı modülleri yalnızca bir sunucudan yükler.

**GitHub Pages:** klasörün içindekileri depoya gönder, *Settings → Pages* altında `main` dalını seç. `.github/workflows/katalog.yml` TV kataloğunu her gece yeniler (*Settings → Actions* izinleri "Read and write" olmalı). Elle yenilemek için: `node scripts/build-catalog.mjs`.

## Kaynaklar
| Ne | Nereden |
|---|---|
| TV kanalları, dil, tür, logo | [iptv-org/api](https://github.com/iptv-org/api) → `data/tv.json` |
| Radyolar | [Radio Browser](https://www.radio-browser.info), canlı API |
| Ülke sınırları | world-atlas 2.0.2 (Natural Earth) → `data/world-*.json` |
| Harita | D3 7.9.0, topojson-client 3.1.0 |
| HLS oynatma | hls.js 1.6.13 |
| Yazı tipi | Archivo |

Kütüphaneler ve yazı tipi depoda durur, CDN kullanılmaz.

## Dosyalar
- `js/data.js` kataloglar ve M3U · `js/map.js` harita · `js/player.js` oynatıcı · `js/studio.js` stüdyo · `js/app.js` arayüz
- `scripts/build-catalog.mjs` TV kataloğunu üretir · `sw.js` çevrimdışı kabuk

Kod ya da stil değiştirdiğinde `index.html` içindeki `v=` sayılarını artır.

## Stüdyo
Ana sayfa bir stüdyo setidir: dev ekranda harita ya da yayın, altında reji masası, yanda monitör duvarı. Kod: `js/studio.js`. Türkiye'nin öne çıkan kanalları oradaki `PICKS` listesinden gelir.

- **Ortam ışığı** (`js/light.js`): spotlar ve set, yayının renklerini alır.
- **Sesli komut** (`js/voice.js`): tarayıcının Türkçe konuşma tanımasını kullanır; desteklemeyen tarayıcıda düğme görünmez. Konuşma, yazıya çevrilmek için tarayıcının servisine gidebilir.
- **Gece ve gündüz** (`js/map.js`): güneşin konumu cihaz saatinden hesaplanır.
- **Geçiş jeneriği**: kanal bağlanana kadar kapaklar, logo ve kanal adı gösterilir.
- **Haber bandı**: `.github/workflows/haber.yml` her saat RSS başlıklarını toplar (`scripts/build-news.mjs`) ve tek commit'lik `haber` dalına yazar. Kaynak listesi betiğin başındadır.
- **Depremler ve hava** (`js/live.js`): [USGS](https://earthquake.usgs.gov) son 24 saat, 2,5 ve üstü; [Open-Meteo](https://open-meteo.com) (CC BY 4.0), ülkenin başkenti için. Ziyaretçinin tarayıcısı doğrudan bu servislere bağlanır. Başkentler: Natural Earth → `data/capitals.json`.
- **Temalar** (`js/theme.js`): Otomatik seçiliyken tema açılan kanalın türüne göre değişir.

## Araçlar
Stüdyo sekmesindeki **Reji** tuşlarında: televizyon görünümü (kumandayla gezinme), 2/4 kanallı çoklu ekran, dünya turu, radyo alarmı ve favorileri bağlantıyla başka cihaza aktarma. Kod: `js/tools.js`, `js/multi.js`.

## Kısayollar
`/` ara · `boşluk` oynat/duraklat · `↑ ↓` önceki/sonraki · `F` tam ekran · `M` sessiz · `0-9` favori kanal numarası

## Yayın denemesi
`node scripts/build-catalog.mjs --check` adresleri tek tek dener. Kapalı olanlar silinmez, listenin sonuna iner. Zaman aşımı ve 403 bölge kısıtı olabileceği için işaretlenmez. Açılış ülkesi `js/app.js` içindeki `HOME` ile değişir.

## Sınırlar
Yayınlar üçüncü taraflara aittir; bölge kısıtı, CORS veya kapanma nedeniyle açılmayanlar olur. https sayfada yalnızca http sunan yayınlar oynatılamaz. Yayınları herkese açık bir sitede sunmadan önce hak durumunu değerlendir.

## 365 metre

`365/` klasörü ana siteden bağımsız, tek sayfalık bir yılbaşı deneyimidir. Ne olduğu baştan söylenmez: ziyaretçi 365 metre derinde başlar, her metre geçen yılın bir günüdür, yüzey gece yarısıdır. Yıl kendiliğinden hesaplanır. `365/#<kod>` biçimindeki davet bağlantısı sonunda kişinin adını gökyüzüne yazar; bağlantıyı sayfadaki "Arkadaşını daldır" düğmesi üretir. Görseller WebGL2, sesler Web Audio ile sayfada üretilir. Yazı tipleri: Climate Crisis ve Instrument Sans (OFL, lisansları `365/fonts/` içinde).
