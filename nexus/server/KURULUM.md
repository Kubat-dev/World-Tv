# NEXUS kurulumu (PHP + MySQL)

**Gerekenler:** PHP 7.4 veya üzeri (`pdo_mysql` eklentisiyle), MySQL 5.7+ veya MariaDB 10.3+, HTTPS.

## Kurulum

1. Hosting panelinizden boş bir veritabanı ve ona tam yetkili bir kullanıcı oluşturun.
2. Zip içeriğini web klasörüne yükleyin (ör. `public_html/nexus/`). Aynı yerde eski sürümün `index.html` dosyası varsa silin.
3. Tarayıcıda adresi açın. Kurulum sayfasında veritabanı bilgilerini ve yönetici hesabını girin.
4. Giriş yapın.

Kurulumu dosyaları yükledikten hemen sonra tamamlayın: kurulana kadar sayfayı açan herkes yönetici hesabını oluşturabilir. Kurulum bitince `install.php` kendini kapatır.

## Ekip üyesi ekleme

Ekip Yönetimi > Üye ekle, ardından açılan kartta **Erişim ver**. Ekranda çıkan geçici şifreyi kişiye iletin, ilk girişte kendi şifresini belirler. Yönetici aynı karttan yeni şifre verebilir, erişimi kapatabilir, yetkiyi değiştirebilir.

| | Üye | Yönetici |
|---|---|---|
| İş, sprint, proje, yorum, otomasyon | Evet | Evet |
| Kişi ekleme, hesap ve şifre yönetimi | Hayır | Evet |
| Çalışma alanı ayarları, içe aktarma, sıfırlama | Hayır | Evet |

Tüm üyeler tüm projeleri görür.

## Yedek

Veritabanını hosting panelinden (phpMyAdmin > Dışa aktar) düzenli yedekleyin. Yüklenen dosyalar da veritabanındadır. Ayarlar > Veri'deki JSON dosyası hesapları ve ek dosyaların içeriğini taşımaz.

## Yönetici şifresi unutulursa

1. `config.php` içinde `'recovery_code' => ''` satırına en az 12 karakterlik bir kod yazın.
2. `recover.php` sayfasını açın, e-posta, kod ve yeni şifreyi girin.
3. Kodu `config.php` dosyasından silin.

## Nginx kullanıyorsanız

`.htaccess` çalışmaz. `index index.php;` tanımlayın ve `location ^~ /nexus/inc/ { deny all; }` ekleyin (yolu kendi klasörünüze göre yazın).

## Dosya boyutu

Ek dosya sınırı 8 MB. Daha küçük dosyalar da reddediliyorsa PHP'de `upload_max_filesize` ve `post_max_size`, MySQL'de `max_allowed_packet` değerlerini yükseltin.
