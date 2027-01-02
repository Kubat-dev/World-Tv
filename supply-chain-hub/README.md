# Supply Chain Knowledge Hub

Türkçe ve İngilizce tedarik zinciri bilgi platformu. Next.js, TypeScript, Tailwind, PostgreSQL ve Prisma ile yazıldı.

## Ön izleme
`preview/index.html` dosyasını çift tıklayıp açın. Sunucu ve kurulum istemez. Sitenin bütün sayfaları, arama ve hesaplayıcılar içindedir; yönetim paneli yoktur. İçerik değişince `npm run preview` ile yenilenir (dolu bir veritabanı ister).

## PHP ve MariaDB sunucusunda çalıştırma

`php/supply-chain-hub-php.zip` aynı siteyi Node.js olmadan, sıradan bir PHP hostingde çalıştırır; yönetim paneli dahildir.

1. Hosting panelinden boş bir veritabanı ve ona tam yetkili bir kullanıcı oluşturun.
2. Zip içeriğini site klasörüne ya da bir alt klasöre yükleyin (`.htaccess` dosyaları dahil).
3. `siteadresiniz/install.php` sayfasını açıp bilgileri girin. Panel: `siteadresiniz/tr/admin`

Gerekenler: PHP 8.0+ (`pdo_mysql`, `mbstring`), MariaDB 10.3+, adres yönlendirme (Apache `mod_rewrite` ya da zip içindeki `OKUBENI.txt` dosyasındaki Nginx ayarı). Güncelleme ve parola değiştirme de o dosyada.

Paketi yeniden üretmek için `npm run php`. Sayfalar `src/` içindekilerin aynısıdır: `src/browser/` onları tarayıcıda çalıştırır, `php/` veriyi verir ve kaydeder. `src/content/save.ts` ya da `src/lib/search.ts` değişirse `php/inc/` içindeki karşılığı da değişmelidir.

## Çalıştırma (Node.js ve PostgreSQL)

Node 22 ve PostgreSQL 16 gerekir.

```bash
cp .env.example .env      # DATABASE_URL, ADMIN_PASSWORD ve SESSION_SECRET değerlerini doldurun
npm install
npm run db:migrate        # tabloları kurar
npm run db:seed           # content/ klasörünü yükler
npm run dev               # http://localhost:3000
```

Canlı ortam: `npm run build && npm start`. Docker ile: `.env` içinde `DB_PASSWORD` tanımlayıp `docker compose up --build`.

Yönetim paneli `/tr/admin` adresindedir. `ADMIN_PASSWORD` (en az 8 karakter) ve `SESSION_SECRET` (en az 32 karakter) yoksa panel kapalı kalır.

## İçerik durumu

| Durum | Anlamı |
| --- | --- |
| Taslak | En az bir bölüm eksik. Eksik terimler bu durumu kendiliğinden alır. |
| Kaynak bekliyor | Metin tam, ama bir kaynakla karşılaştırılmadı. |
| Doğrulanmış | Atanan bir kaynakla karşılaştırıldı. Kaynak, tarih ve not zorunludur. |

Doğrulanmış bir metin değişirse panel, doğrulama yenilenmeden ya da kaldırılmadan kaydetmez.

**Şu an 555 kaydın 551'i "Doğrulanmış", 4'ü "Kaynak bekliyor" durumunda.** Doğrulananlar CIPS, FHWA, NIST, Lean Enterprise Institute, CSCMP, FAO, HSE, EPA ve IGD sayfaları, ABD federal kuralları (eCFR), LogisticsInnovation lojistik sözlüğü, IBM ve Shopify rehberleri ile açık üniversite ders kitaplarıyla (Georgia Tech depo bilimi, NC State taşıma ekipmanları, OpenStax, Lumen, eCampusOntario, LibreTexts) ve CSCMP'nin paylaştığı 2013 tarihli tedarik zinciri sözlüğüyle karşılaştırıldı. CSCMP bu sözlükteki tanımları resmî olarak onaylamadığını belirtir. GAO, EPA, NIST, MIT ve Victoria eyaletinin belgeleri de kullanıldı. 238 kaydın dayanağı yalnızca LogisticsInnovation sözlüğüdür; İsviçreli bir lojistik yayınının hazırladığı editoryal bir kaynaktır. IBM, Shopify, Microsoft, Oracle, SAP, GEP, SPS Commerce, ShipBob, Racklify ve benzeri rehberleri de satıcı firmalar hazırlar. Bunlar standart değildir. Kayıtların çoğunda yalnızca tanım karşılaştırıldı, neyin karşılaştırıldığı kaydın sayfasında yazar. Diğer sayfalardaki kaynak listesi, metnin karşılaştırılacağı yerleri gösterir; karşılaştırıldığı anlamına gelmez.

## Modüller

| Modül | Durum |
| --- | --- |
| Ana sayfa, kategoriler (15), terimler (325), arama | Tamamlandı |
| KPI ve formüller (107 hesaplayıcı) | Tamamlandı |
| Süreç Akademisi (30), Operasyonel Mükemmellik (24) | Tamamlandı |
| Ekipman Kütüphanesi (27) ve karşılaştırma ekranı | Tamamlandı. Görseller şematik çizimdir, fotoğraf değildir. |
| Karşılaştırmalar (59) ve serbest karşılaştırma | Tamamlandı |
| Bilgi Haritası, Günün Bilgisi, Standartlar | Tamamlandı |
| Eğitim Merkezi (10 program) | Tamamlandı. İlerleme yalnızca kullanılan tarayıcıda saklanır. |
| Yönetim paneli: içerik, kategori, kaynak, sürüm, doğrulama | Tamamlandı. Tek ortak parola kullanır. |

### Kalan işler

- Kalan 4 kaydı (`stock-integrity`, `expiry-loss-rate`, `perfect-pallet-rate`, `stock-accuracy-vs-inventory-accuracy`) kaynaklarla karşılaştırmak; bunları aynı anlamda tanımlayan açık bir kaynak bulunamadı. 10 eğitimin bilgisi kaynaklarla karşılaştırıldı, ancak ders anlatımını alanı bilen bir kişinin onaylaması iyi olur. ISO, GS1, ASQ, OSHA, UNECE, EUR-Lex, BLS, NetSuite ile İngiltere ve Kanada'nın proje yönetimi sözlükleri otomatik erişimi reddediyor; MHI sözlüğüne bağlanılamadı; Lean Enterprise Institute sözlüğünün çoğu sayfası bakımda. Bu kaynakların bir kişi tarafından açılıp karşılaştırılması gerekir.
- Kullanıcı hesapları: favori ve eğitim ilerlemesini cihazlar arasında taşımak, yöneticilere ayrı yetki vermek
- Kurumlar ve kısaltma anlamları için panel ekranı (şimdilik `content/organizations.yaml` ve `content/abbreviations.yaml`)
- Terim sayısını 325'ten 10.000'e doğru artırmak

## Yapı

- `content/`: YAML içerik dosyaları. Metinler `English || Türkçe` biçimindedir.
- `src/content/schema.ts`: Tüm içeriğin kuralları. Dosyalar ve panel aynı kuralları kullanır.
- `src/content/save.ts`: Veritabanına içerik yazan tek yer. Her değişiklik yeni bir sürüm açar.
- `src/lib/search.ts`, `src/lib/items.ts`: Arama ve okuma sorguları.
- `src/app/`, `src/components/`: Sayfalar ve bileşenler.

Panelde düzenlenen ya da silinen kayıtlar `db:seed` ile geri alınmaz. Panel değişikliklerini dosyaya almak için `npm run db:export` çalıştırın; çıktı `content-export/` klasörüne yazılır. `npm run db:seed -- --force` tersini yapar: paneldeki değişikliklerin yerine dosyaları yazar.

## Kontroller

```bash
npm run content:check     # içerik kuralları
npm test                  # adı _test ile biten ayrı bir veritabanı ister (varsayılan: hub_test)
npm run typecheck
npx tsx scripts/crawl.ts http://localhost:3000     # kırık bağlantı taraması
DATABASE_URL=postgresql://.../hub_load npm run db:loadtest   # 10.000 terimle hız ölçümü
```
