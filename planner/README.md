# Planner

2027 dijital planlayıcısının web sürümü. PHP ve MariaDB ile çalışır; framework, Composer ya da derleme adımı yoktur.

## Gereksinimler
PHP 8.1+ (`pdo_mysql`, `mbstring`, `openssl`), MariaDB 10.4+, Apache `mod_rewrite` ya da nginx. HTTPS kullan.

## Kurulum
1. `planner/` klasörünü sunucuya yükle. Mümkünse sitenin kökünü `public/` klasörüne yönlendir; paylaşımlı hostingde gerekmez, kökteki `.htaccess` bunu yapar.
   `.htaccess` gizli dosyadır: dosya yöneticisinde gizli dosyaları göster ve ana klasöre geldiğinden emin ol. Hostingin koyduğu yer tutucu `index.html` dosyasını sil.
2. Boş bir veritabanı (`utf8mb4`) ve kullanıcı oluştur.
3. Siteyi aç, sihirbazı doldur. **Yükledikten hemen sonra yap:** kurulum bitene kadar sihirbaz herkese açıktır, bitince kapanır.
4. *Yönetim → Site adresi ve e-posta* altından SMTP bilgilerini gir ve test e-postası gönder. Aynı ayarlar `config/config.php` içindedir.
5. Hatırlatmalar için zamanlanmış görev ekle: `*/5 * * * * php /yol/planner/bin/console.php cron`

Komut satırından: `php bin/console.php install --db-name=… --db-user=… --db-pass=… --url=https://… --name=… --email=… --password=…`

Güncellerken dosyaları değiştir, sonra `php bin/console.php migrate` çalıştır.

<details><summary>nginx</summary>

```nginx
root /yol/planner/public;
location / { try_files $uri /index.php$is_args$args; }
location = /index.php { include fastcgi_params; fastcgi_param SCRIPT_FILENAME $document_root/index.php; fastcgi_pass unix:/run/php/php-fpm.sock; }
```
</details>

## Her yıl
Sabit resmî tatiller, Anneler ve Babalar Günü kendiliğinden hesaplanır. Dini bayramlar ve kandiller yalnızca 2027 için yüklüdür; diğer yılları *Yönetim → Bayramlar ve dini günler* altından Diyanet takvimine göre ekle.

## Yapı
| Yer | İçerik |
|---|---|
| `public/` | Giriş noktası, CSS, JS, PWA dosyaları |
| `app/Pages.php`, `app/views/` | Sayfalar |
| `app/Api.php` | JSON uçları, alan kuralları (`RES`) |
| `app/Calendar.php` | Tatil, köprü, tekrar ve ICS hesapları |
| `app/Account.php`, `app/Auth.php` | Giriş, ayarlar, yönetim |
| `app/Cron.php` | E-posta hatırlatmaları ve sabah özeti |
| `database/migrations/` | Şema; değişiklik için yeni numaralı dosya ekle |

## Test
Kurulu bir kopyada: `php tests/run.php https://adres`. İki geçici hesap açar ve siler; canlı ortamda çalıştırma.
