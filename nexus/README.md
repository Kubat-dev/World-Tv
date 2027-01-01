# NEXUS — Intelligent Work Management

Jira alternatifi bir proje yönetim platformunun çalışan ön yüz prototipi. Derleme adımı, sunucu ya da bağımlılık yok: `index.html` dosyasını tarayıcıda açın.

Veriler bu tarayıcının LocalStorage alanında durur (`nexus.v1` çalışma alanı, `nexus.ui.v1` arayüz tercihleri). Settings > Data bölümünden dışa aktarabilir, içe aktarabilir veya demo verisine dönebilirsiniz.

## Yapı

Dosyalar klasik script olarak şu sırayla yüklenir ve tek bir `NX` ad alanını paylaşır (ES modülleri `file://` altında çalışmadığı için kullanılmadı).

| Dosya | Görev |
|---|---|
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

## Lisanslar

İkonlar Lucide (ISC), yazı tipi Geist (OFL). Lisans metinleri `assets/` altında.
