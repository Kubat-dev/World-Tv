# Jira Academy

Türkçe, etkileşimli Jira eğitim platformu. 13 modül, 199 konu, mini testler, modül sınavları, JQL Playground ve İş Akışı Laboratuvarı (Workflow Lab). Ders metinlerinde Türkçe terim kullanılır, İngilizcesi ilk geçişte parantez içinde verilir; menü ve düğme adları ekrandaki gibi İngilizcedir.

Kurulum ya da derleme gerekmez: `index.html` dosyasını tarayıcıda aç veya klasörü herhangi bir statik sunucuya koy (`/jira-academy/`).

| Yol | Görev |
| --- | --- |
| `content/*.js` | Ders içeriği: seviye başına bir dosya |
| `js/core.js` | Kayıt sistemi ve içerik biçimleyici |
| `js/visuals.js` | Şematik ekranlar, akış şemaları, grafikler |
| `js/app.js`, `navigation.js`, `search.js` | Sayfalar, menüler, arama |
| `js/quiz.js`, `progress.js` | Testler, ilerleme ve notlar (localStorage) |
| `js/jql-playground.js`, `workflow-lab.js` | Uygulama alanları |

## Yeni konu eklemek

İlgili `content` dosyasındaki modülün içine:

```js
t('konu-id', 'Başlık', 5, `
Giriş metni. **Kalın**, ^kod^, [bağlantı](#baska-konu).

## Alt başlık
1. Numaralı adım

!ipucu Tek satırlık kutu (ipucu, dikkat, not, ornek, dc, degisti)
`, ['Soru', 'Doğru cevap', 'Yanlış 1', 'Yanlış 2', 'Yanlış 3', 'Açıklama']);
```

Menü, arama, ilerleme ve sınav havuzu kendiliğinden güncellenir.

Atlassian ile bağlantısı yoktur. Plan sınırları ve arayüz adları Ocak 2027 itibarıyla derlenmiştir.
