# NEXUS — Intelligent Work Management

Jira alternatifi bir proje yönetim platformunun çalışan ön yüz prototipi. Derleme adımı, sunucu ya da bağımlılık yok: `index.html` dosyasını tarayıcıda açın.

Veriler bu tarayıcının LocalStorage alanında durur (`nexus.v1` çalışma alanı, `nexus.ui.v1` arayüz tercihleri). Ayarlar > Veri bölümünden dışa aktarabilir, içe aktarabilir veya demo verisine dönebilirsiniz.

## Yapı

Dosyalar klasik script olarak şu sırayla yüklenir ve tek bir `NX` ad alanını paylaşır (ES modülleri `file://` altında çalışmadığı için kullanılmadı).

| Dosya | Görev |
|---|---|
| `js/i18n.js` | Dil seçimi ve çeviri motoru |
| `js/lang.tr.js` | Türkçe sözlük |
| `js/core.js` | Kaçışlı HTML şablonları, olay yönlendirme, tarih yardımcıları |
| `js/icons.js` | Lucide SVG ikonları |
| `js/data.js` | Bugüne göre üretilen demo verisi |
| `js/store.js` | Veri, LocalStorage, geri alma, değişiklik geçmişi, sorgular |
| `js/ui.js` | Menü, modal, form, bildirim, sürükle-bırak, filtreler |
| `js/charts.js` | SVG grafikler |
| `js/issue.js` | Issue paneli ve formu |
| `js/dashboard.js` `kanban.js` `planning.js` `timeline.js` `projects.js` `work.js` `people.js` `reports.js` `automation.js` `settings.js` | Ekranlar |
| `js/app.js` | Yönlendirme, üst bar, arama, kısayollar |

Yeni bir ekran, ilgili dosyada tanımlanıp `index.html` içindeki listeye eklenir. Ekrandaki düğmeler `data-act="ad"` ile işaretlenir ve `NX.on('ad', fn)` ile karşılanır.

## PHP + MySQL sürümü

`server/` klasörü giriş, ortak veritabanı ve ekip hesaplarını ekler. İstemci dosyaları aynıdır. `server/js/server.js` verileri tarayıcı yerine `server/api.php` üzerinden okur ve yazar.

- Paket: `server/build.sh` çalıştırın, `nexus-php.zip` oluşur. Kurulum adımları `server/KURULUM.md` içinde.
- Her kayıt `records` tablosunda bir satırdır. İstemci yalnızca değişen alanları gönderir, son gördüğü revizyondan sonrasını alır. Aynı işin farklı alanlarını iki kişi aynı anda değiştirebilir.
- Yetki ve veri denetimi sunucudadır: `server/inc/workspace.php`.

## Dil

Arayüz Türkçe ve İngilizce. İlk açılışta tarayıcının dili kullanılır. Sonra üst bardaki TR/EN düğmesi, Ayarlar > Görünüm veya `L` tuşu ile değişir ve seçim hatırlanır. Kullanıcının yazdığı metinler ve demo içeriği çevrilmez.

Kodda metinler İngilizce yazılır, karşılığı `js/lang.tr.js` içine eklenir:

- ``html`<b>Save</b>` `` içindeki sabit metinler, `title`, `aria-label` ve `placeholder` değerleri kendiliğinden çevrilir.
- Diğer metinler `t('Save')` ya da ``t`${key} moved to ${stage}` `` ile yazılır. İkincisinin sözlük anahtarı `{0} moved to {1}` olur.
- Geçmişe ve bildirimlere İngilizce kayıt düşülür, ekranda `NX.say()` ile çevrilir. Bu kalıplar `NX.MSG.tr` altındadır.

Yeni bir dil için `lang.tr.js` benzeri bir dosya ekleyin, `NX.LANGS` listesine yazın ve `index.html` içine dahil edin.

## Lisanslar

İkonlar Lucide (ISC), yazı tipi Geist (OFL). Lisans metinleri `assets/` altında.
