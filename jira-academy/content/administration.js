/* İçerik: Uzman seviyesi (ileri özellikler, yönetim, senaryolar) */

/* ===== İleri özellikler ===== */
(() => {
const { module, topic: t } = JA;
module({ id: 'advanced', key: 'UZM', level: 4, title: 'İleri Seviye Jira', desc: 'Alan, ekran ve şema mimarisi; çok ekipli planlama; API, webhook ve entegrasyonlar. Jira’yı kullanan değil, tasarlayan kişi için.' });

t('custom-fields', 'Özel Alanlar (Custom Fields)', 6, `
Özel alan (Custom field), Jira’nın hazır alanlarında bulunmayan bilgiyi tutar: “Müşteri”, “Sözleşme no”, “Etkilenen kullanıcı sayısı”.

## Önce üç soru
1. **Hazır alan yetmiyor mu?** Öncelik (Priority), etiketler (Labels), bileşenler (Components) çoğu ihtiyacı karşılar.
2. **Bu bilgiyle ne yapılacak?** Filtrelenmeyecek ve raporlanmayacaksa Description şablonuna yaz.
3. **Kim dolduracak?** Cevap “herkes, belki” ise alan boş kalır.

## Alan türleri
| Tür | Ne için? | JQL’de |
| Short text | Kısa serbest metin | ^~^ |
| Paragraph | Uzun metin | ^~^ |
| Select list (single/multiple) | Sabit seçenekler | ^=^, ^in^ |
| Cascading select | İki kademeli: Ülke → Şehir | ^in cascadeOption()^ |
| Number | Hesaplanacak değer | ^>^, ^<^ |
| Date / Date time | Tarih | ^<=^ |
| User picker | Kişi | ^= currentUser()^ |
| Checkboxes, Radio buttons | Az sayıda seçenek | ^in^ |
| URL | Adres | ^is EMPTY^ |

!ipucu “Müşteri” alanını kısa metin yaparsan “Akbank”, “AKBANK A.Ş.” ve “akbank” üç ayrı değer olur. Raporlanacak bilgi **seçim listesi** olmalıdır.

## Oluşturma (Jira yöneticisi)
1. Settings → **Work items / Issues** → **Custom fields** (ya da **Fields**).
2. **Create custom field** → türü seç.
3. Ad ve **açıklama** yaz. Açıklama formda alanın altında görünür.
4. Seçenekleri gir → **Create**.
5. Hangi **ekranlarda** görüneceğini belirle.
6. **Context**: hangi proje ve tiplerde geçerli, varsayılan değeri ne?

## Context nedir?
Context, aynı alanın farklı projelerde **farklı seçenek** göstermesini sağlar. Tek “Ortam” alanı, ABC’de “Android, iOS”, XYZ’de “Chrome, Safari” listeleyebilir. İki ayrı alan açmaya gerek kalmaz.

!dikkat Özel alan sayısı arttıkça formlar, arama ve yönetim ağırlaşır. “Müşteri”, “Müşteri Adı”, “Customer” üçlüsü bir kez oluşunca temizlemesi aylar alır. Yeni alan isteğini tek kişinin onayına bağla.

Ekip yönetimli (Team-managed) projelerde alanı proje yöneticisi kendi iş tipine ekler; alan yalnızca o projede geçerlidir.
`, ['Raporlanacak “Müşteri” bilgisi için en uygun alan türü hangisidir?', 'Select list', 'Short text', 'Paragraph', 'URL', 'Serbest metinde aynı müşteri farklı yazılır ve rapor bölünür.'],
['Aynı alanın projelere göre farklı seçenek göstermesini ne sağlar?', 'Field context', 'İzin şeması (Permission scheme)', 'Bileşen (Component)', 'Pano (Board) filtresi', 'Context, varsayılan değeri ve seçenekleri proje/tip bazında ayırır.']);

t('field-configuration', 'Alan Yapılandırması ve Alan Şemaları (Field Configuration / Field Schemes)', 5, `
Alanın **davranışını** belirleyen katmandır: zorunlu mu, gizli mi, açıklaması ne, hangi iş tipinde var?

!degisti Jira Cloud’da bu alan 2026’da sadeleşti: **Field Configuration** ve **Field Configuration Scheme** yerini **alan şemalarına** (Field Schemes) bırakıyor. Sitende hangisini görüyorsan ilgili bölümü izle.

## Yeni model: Alan şemaları (Cloud)
Tek şema, projedeki hangi **iş tipinde** hangi alanın bulunacağını ve davranışını belirler.

1. Settings → Work items → **Field schemes**.
2. Projenin kullandığı şemayı aç.
3. **Add fields** ile alan ekle; hangi iş tiplerinde geçerli olduğunu seç.
4. Zorunluluk ve açıklamayı ayarla.
5. Kaydetmeden önce şemayı kullanan **projelerin listesine** bak.

Bu modelde **context** yalnızca seçenekleri ve varsayılan değeri yönetir; alanın projede bulunup bulunmadığına şema karar verir.

## Eski model: Field Configuration (Data Center ve geçiş yapmamış siteler)
:::flow Eski modelde zincir
Field Configuration, Field Configuration Scheme, Project
:::

| Parça | Görevi |
| Field Configuration | Alan başına Required, Hide, Renderer |
| Field Configuration Scheme | Tip → Field Configuration eşlemesi |

## Zorunlu alan: nerede zorunlu?
| İhtiyaç | Doğru yer |
| Her zaman dolu olmalı | Şemada **Required** |
| Yalnızca teste geçerken | İş akışı (Workflow) **validator** (Validate details) |
| Yalnızca portalda | JSM **request type** formu |

!dikkat Alanı hem **Required** yapıp hem ekrana koymazsan kullanıcı iş kaydı (issue) açamaz: “X is required” hatasını görür ama X’i dolduracak yer yoktur. Otomasyon ve API ile açılan kayıtlar da durur.

!dc Data Center’da Field Configuration modeli kullanılmaya devam eder. Eski modelin API uçlarını kullanan betiklerin Cloud’da güncellenmesi gerekir.
`, ['Bir alan yalnızca teste geçerken zorunlu olmalıysa nerede ayarlanır?', 'İş akışının doğrulayıcı (validator) kuralında', 'Şemada Required olarak', 'Pano (Board) ayarında', 'Gösterge panelinde (Dashboard)', 'Şemadaki Required, kayıt açılışından itibaren her zaman geçerlidir.']);

t('screens', 'Ekranlar (Screens)', 5, `
Ekran (Screen), kullanıcının gördüğü **formdur**: hangi alanlar, hangi sırayla, hangi sekmede?

## Üç işlem, üç ekran
| İşlem | Ne zaman açılır? | Nasıl olmalı? |
| Create | Yeni kayıt | Kısa: 5–8 alan |
| Edit | Düzenleme | Daha geniş |
| View | Görüntüleme | Okuyana gerekenler |

Ayrıca iş akışı (workflow) geçişlerinde açılan **transition screen** vardır: “Done’a geçerken çözüm (Resolution) sor.”

## Ekran düzenleme
1. Settings → Work items → **Screens**.
2. Ekranı bul → **Configure**.
3. Alttaki alan kutusundan alan ekle; tutup sürükleyerek sırala.
4. Çok alan varsa **Add tab** ile sekme aç.

:::dialog İyi bir “Create bug” ekranı
Create: Bug
Summary*=Ödeme ekranında çift çekim
Description*=Adımlar / Beklenen / Gerçekleşen
Priority=High
Component=Ödeme
Affects version=2.3.0
Attachment=ekran.png
> Cancel, Create
:::

## “Alan formda görünmüyor” kontrolü
1. Alan bu **ekranda** var mı?
2. Alan şeması (Field scheme) / configuration bu tipte alanı **gizliyor** mu?
3. Alanın **context**’i bu projeyi kapsıyor mu?
4. Kullanıcı formda **Configure fields** ile kendisi mi kapattı?
5. Görüntüleme ekranında alan “More fields” altında mı?

Yöneticiler için hazır araç: iş kaydında (issue) **… → Find your field**. Alan adını yazınca neden görünmediğini söyler.

!dikkat Ekran paylaşılan bir parçadır. “Default Screen” üzerinde yaptığın değişiklik onu kullanan **bütün projeleri** etkiler. Önce kopyala.
`, ['Bir alanın neden görünmediğini en hızlı ne söyler?', 'Find your field aracı', 'Gösterge paneli (Dashboard)', 'Ekip hızı (Velocity) raporu', 'Pano (Board) ayarları', 'Ekran, şema ve context kontrolünü senin yerine yapar.']);

t('screen-schemes', 'Ekran Şemaları (Screen Schemes)', 5, `
Ekranın hangi **işlemde**, hangi **iş tipinde** ve hangi **projede** kullanılacağını iki şema birlikte belirler.

:::tree Ekran zinciri
project ABC projesi
  story Issue Type Screen Scheme: “ABC ekranları”
    task Screen Scheme “Hata” ← Bug
      subtask Create → Hata açma ekranı
      subtask Edit / View → Hata ayrıntı ekranı
    task Screen Scheme “Varsayılan” ← diğer tipler
      subtask Hepsi → Genel ekran
:::

| Şema | Eşlediği |
| **Ekran şeması** (Screen Scheme) | İşlem (Create/Edit/View) → Screen |
| **İş tipi ekran şeması** (Issue Type Screen Scheme) | İş tipi → Screen Scheme |
| Proje | → bir iş tipi ekran şeması |

## Örnek: hata için ayrı form
1. **Screens** → “Hata açma ekranı”nı oluştur ve alanlarını ekle.
2. **Screen schemes** → “Hata” şeması: Create = yeni ekran, Default = ayrıntı ekranı.
3. **Issue type screen schemes** → ABC’nin şemasını aç → **Associate an issue type** → Bug = “Hata”.
4. ABC’de bir hata (Bug) ve bir hikâye (Story) açarak ikisini de dene.

## Zinciri tersten okumak
Sorun giderirken projeden başla: Space settings → **Screens** (Work items → Screens). Hangi tip hangi şemaya, hangi ekrana gidiyor, tek sayfada listelenir. Değiştireceğin ekranın başka projelerce kullanılıp kullanılmadığı da burada görünür.

!ipucu Create ekranını kısa, View ekranını geniş tut. Kullanıcı kısa formu doldurur; ayrıntı, iş ilerledikçe eklenir.

!not Ekip yönetimli (Team-managed) projelerde bu zincir yoktur: iş tipinin ayar sayfasında alanlar sürüklenerek düzenlenir.
`, ['Hata için farklı ekran kullanmak hangi şemada eşlenir?', 'İş tipi ekran şeması (Issue Type Screen Scheme)', 'İzin şeması (Permission Scheme)', 'Bildirim şeması (Notification Scheme)', 'İş akışı (Workflow)', 'İş tipini ekran şemasına bağlayan katman budur.']);

t('issue-type-schemes', 'İş Tipi Şemaları (Issue Type Schemes)', 5, `
Projede **hangi iş tiplerinin** açılabileceğini ve varsayılanını belirler.

## Örnek eşleme
| Şema | Tipler | Projeler |
| Yazılım | Büyük iş (Epic), hikâye (Story), görev (Task), hata (Bug), alt görev (Sub-task) | ABC, XYZ |
| İş süreçleri | Görev, Approval, alt görev | IK |
| Destek | Incident, Service request, Problem | DES |

## Yeni tip oluşturma ve ekleme
1. Settings → Work items → **Work types / Issue types** → **Add**.
2. Ad, açıklama ve tür: **Standard** mı **Alt görev** (Sub-task) mı? Bu seçim sonradan değişmez.
3. **Issue type schemes** → şemayı aç → **Edit** → tipi “Current scheme”e sürükle.
4. Listenin **en üstündeki** ya da seçtiğin tip varsayılan olur.
5. Yeni tipin iş akışını (workflow) ve ekranını kontrol et; eşlenmezse varsayılanlar kullanılır.

## Ne zaman yeni tip açılmalı?
| Soru | Evet ise |
| Farklı **iş akışını** (workflow) mu var? | Yeni tip mantıklı |
| Farklı **alanları** mı var? | Yeni tip mantıklı |
| Ayrı **raporlanacak** mı? | Belki; etiket de yeterli olabilir |
| Yalnızca adı mı farklı? | Yeni tip gereksiz |

!ornek Ekip “Frontend Task”, “Backend Task”, “Acil görev” tiplerini ister. Hepsi aynı iş akışı ve alanları kullanıyor. Doğru çözüm: tek görev, **Bileşen** (Component) = Frontend/Backend, **Öncelik** (Priority) = Highest. Üç tip yerine iki mevcut alan.

## Tip kaldırma
Şemadan kaldırdığın tipte kayıt varsa Jira önce bunları başka tipe **taşımanı** ister. Sihirbaz iş akışı ve alan eşlemesini sorar.

!dikkat Alt görev ile standart tip doğrudan birbirine dönüşmez; **Convert to sub-task / Convert to work item** işlemi gerekir.
`, ['Hangisi yeni bir iş tipi (issue type) açmak için iyi gerekçedir?', 'Farklı iş akışı ve alanlara ihtiyaç duyması', 'Adının farklı olması', 'Acil olması', 'Başka bir kişinin yapması', 'Aciliyet öncelik, alan ayrımı bileşen ile ifade edilir.']);

t('permission-schemes', 'İzin Şemaları (Permission Schemes)', 6, `
Projede **kimin ne yapabileceğini** belirleyen yeniden kullanılabilir izin listesidir. Ayrı izinlerin anlamı için [Proje izinleri](#proje-izinler) sayfasına bak; burada şema tasarımı var.

## Yetki kime verilebilir?
| Hedef | Ne zaman? |
| **Project role** | Varsayılan tercih: proje yöneticisi üyeyi kendisi ekler |
| Group | Şirket geneli roller: “denetçiler” |
| Any logged in user | Herkesin görebileceği iç projeler |
| Bildiren kişi (Reporter) / atanan kişi (Assignee) | “Yalnızca kendi açtığını düzenlesin” |
| Single user | Kaçın; kişi ayrılınca bozulur |
| Public / Anyone | Yalnızca bilinçli dışa açık projeler |

## Örnek şema: “Standart yazılım”
| İzin | Administrators | Developers | Testers | Viewers |
| Browse | ✓ | ✓ | ✓ | ✓ |
| Create | ✓ | ✓ | ✓ | – |
| Edit | ✓ | ✓ | ✓ | – |
| Geçiş (Transition) | ✓ | ✓ | ✓ | – |
| Assignable | ✓ | ✓ | ✓ | – |
| Manage sprints | ✓ | ✓ | – | – |
| Delete | ✓ | – | – | – |
| Administer | ✓ | – | – | – |

## Adımlar
1. Settings → Work items → **Permission schemes**.
2. Var olan şemayı **Copy** et, adlandır: “Standart yazılım”.
3. **Permissions** → izinleri rollere ata.
4. Proje → Space settings → **Permissions** → **Use a different scheme**.
5. Her rolden birer kişiyle ya da **Permission helper** ile doğrula.

## Permission helper
Settings → System → **Permission helper**: kullanıcı, iş kaydı (issue) ve izin seç; Jira “var/yok” ve **hangi kuraldan** geldiğini söyler. Tahmin etmek yerine bunu kullan.

!dikkat Browse izni olmayan kişiye diğer izinleri vermek işe yaramaz. “Atama listesinde çıkmıyor” ise **Assignable user** iznine bak.

!not Free planda izin şemaları özelleştirilemez; özel izinler için ücretli plan gerekir.
`, ['Şemada yetkiyi öncelikle neye vermek önerilir?', 'Proje rolüne', 'Tek kullanıcıya', 'E-posta adresine', 'Herkese', 'Rol sayesinde tek şema çok projede, farklı üyelerle çalışır.'],
['“Bu kişi neden silemiyor?” sorusunu en doğru ne yanıtlar?', 'Permission helper', 'Kalan iş grafiği (Burndown)', 'İş geçmişi (Issue history)', 'Bildirim şeması (Notification scheme)', 'İznin var olup olmadığını ve kaynağını gösterir.']);

t('notification-schemes', 'Bildirim Şemaları (Notification Schemes)', 5, `
**Hangi olayda kime e-posta gideceğini** belirler. Kişisel tercihler ([Bildirimler](#bildirimler)) bunun üzerine eklenir: şema gönderir, kişi kendi payına düşeni kısabilir.

## Sade bir şema
| Olay | Alıcı |
| Work item created | Component lead |
| Work item assigned | Atanan kişi (Assignee) |
| Work item commented | Atanan kişi, bildiren kişi (Reporter), izleyenler (Watchers) |
| Work item resolved | Bildiren kişi, izleyenler |
| Work item updated | **Hiç kimse** ya da yalnızca izleyenler |

“Updated” olayı her küçük alan değişikliğinde tetiklenir. Gereksiz e-postanın bir numaralı kaynağıdır.

## Adımlar
1. Settings → Work items → **Notification schemes** → kopyala, adlandır.
2. Her olay için **Add notification** → alıcı türünü seç (atanan kişi, bildiren kişi, Role, Group…).
3. Space settings → **Notifications** → şemayı ata.
4. Test et: **Notification helper** “Şu kişi, şu iş kaydında (issue), şu olayda e-posta alır mı?” sorusunu yanıtlar.

## E-posta gelmiyorsa
1. Değişikliği **kendin** mi yaptın? Varsayılan olarak kendi değişikliğin sana gönderilmez.
2. Kişisel tercihin kapalı mı?
3. Şemada bu olay için alıcı var mı?
4. İş kaydını **görme** iznin var mı? Göremediğin kaydın bildirimi gitmez.
5. Mesaj istenmeyen posta klasöründe mi?
6. Free planda günlük e-posta sınırı dolmuş olabilir.

!ornek IK projesinde 40 kişilik “calisanlar” grubu her olayda alıcı yapılmıştır. Günde 30 değişiklik = 1.200 e-posta. Grup kaldırılıp bildiren kişi ve atanan kişi bırakılınca sayı 60’ın altına iner.

!ipucu Bildirimi geçici durdurmak istediğin toplu işlemde, Bulk change ekranındaki **Send mail for this update** kutusunu kaldır.
`, ['Gereksiz e-postaların en yaygın kaynağı hangi olaydır?', 'Work item updated', 'Work item assigned', 'Work item resolved', 'Version released', 'Her alan değişikliğinde tetiklenir.']);

t('security-levels', 'Güvenlik Seviyeleri (Security Levels)', 5, `
Proje izni “kapıdan girebilir misin?” der; **Güvenlik seviyesi** (Security level) ise “içerideki şu **tek kaydı** görebilir misin?” sorusunu yanıtlar. Aynı projede herkese açık ve gizli kayıtlar birlikte durabilir.

:::flow İki kapı arka arkaya
Browse projects, Security level, Issue görünür
:::

## Örnek: IK projesi
| Seviye | Görebilenler | Ne için? |
| (boş) | Projeyi gören herkes | İzin, ekipman |
| Yalnız İK | “IK” rolü | Maaş, sözleşme |
| İK ve ilgili kişi | “IK” rolü + bildiren kişi (Reporter) + atanan kişi (Assignee) | Çalışan talepleri |

## Davranış
- Seviyeye dahil değilsen kayıt **aramada, panoda, gösterge panelinde (dashboard) hiç görünmez**. Adresiyle açmaya çalışırsan “bulunamadı” benzeri mesaj alırsın.
- **Alt görev**, üst kaydın güvenlik seviyesini devralır.
- Büyük işin (Epic) seviyesi altındaki hikâyelere (Story) **geçmez**; ayrı ayrı ayarla.
- Alanı değiştirebilmek için **Set issue security** izni gerekir.

!dikkat Seviyeyi yanlışlıkla kendini dışarıda bırakacak biçimde seçersen kaydı artık sen de göremezsin. Yönetici değiştirir. Her seviyeye **Bildiren kişi** (Reporter) veya proje yöneticisini ekle.

!dikkat Gizli bilgiyi kaydı açtıktan **sonra** gizlemek geç olabilir: oluşturma e-postası çoktan gitmiştir. Varsayılan seviyeyi baştan belirle.

Kurulum adımları için: [İş kaydı güvenliği (Issue Security) yönetimi](#issue-security). Ücretli planlarda kullanılabilir.
`, ['Büyük işe verilen güvenlik seviyesi altındaki hikâyeleri gizler mi?', 'Hayır, her hikâye ayrıca ayarlanır', 'Evet, otomatik', 'Yalnızca Done olanları', 'Yalnızca yöneticiden', 'Devralma yalnızca alt görevlerde geçerlidir.']);

t('advanced-roadmaps', 'Gelişmiş Yol Haritaları (Advanced Roadmaps)', 5, `
Birden çok proje ve ekibin işini **tek zaman çizelgesinde** planlama özelliğidir. Cloud’da bugünkü adı **Plans**’tir; “Advanced Roadmaps” adı Data Center’da ve eski belgelerde yaşar. Premium ve Enterprise planlarında bulunur.

## Hangi zaman çizelgesi?
| İhtiyaç | Araç |
| Tek projenin büyük işleri (Epic) | Proje içi **Timeline** (her planda) |
| Birden çok proje, ekip kapasitesi, senaryo | **Plans / Advanced Roadmaps** |
| Fikir ve fırsat önceliklendirme | Jira Product Discovery |

## Ne kazandırır?
- **Ek hiyerarşi:** Büyük işin üstüne Initiative, Theme gibi seviyeler
- **Ekipler arası bağımlılık:** çakışmaları kırmızı çizgiyle gösterir
- **Kapasite:** sprint başına planlanan ve alınabilen iş
- **Senaryo:** “Bir kişi ayrılırsa ne olur?” sorusunu Jira’yı değiştirmeden dene
- **Auto-schedule:** öncelik, bağımlılık ve kapasiteye göre taslak takvim

:::tree Büyük işin üstünde bir seviye
epic Initiative: Mobil gelirleri %20 artır
  epic ABC-10 Mobil ödeme deneyimi (Mobil ekibi)
    story ABC-11 Kayıtlı kartla ödeme
    story ABC-13 Taksit seçenekleri
  epic XYZ-20 Web’de tek tık ödeme (Web ekibi)
    story XYZ-21 Cüzdan bağlantısı
:::

## Ek seviye tanımlama
1. “Initiative” adında standart bir iş tipi oluştur, projelerin şemasına ekle.
2. Settings → Work items → **Work type hierarchy**.
3. Büyük işin üstüne **Create level** → Initiative tipini eşle.
4. Büyük işlerin **Üst iş** (Parent) alanında Initiative’i seç.

!dikkat Planlama aracı, altındaki veriden daha iyi olamaz. Büyük işlerin tarihi, tahmini ve ekibi boşsa plan yalnızca güzel bir grafiktir. Önce iki sprint boyunca veriyi düzelt.
`, ['Tek projenin büyük işlerini göstermek için ne yeterlidir?', 'Proje içi zaman çizelgesi (Timeline)', 'Advanced Roadmaps', 'Kontrol grafiği (Control chart)', 'Marketplace uygulaması', 'Plans, birden çok proje ve ekip söz konusu olduğunda gerekir.']);

t('plans', 'Planlar ile çok ekipli planlama (Plans)', 6, `
## Plan oluşturma
1. Yan menü → **Plans** → **Create plan**.
2. Ad ver: “2027 Q2 · Ödeme programı”.
3. **Work sources:** pano, proje ya da filtre ekle. Pano seçersen sprintler ve ekip hızı (velocity) de gelir.
4. Kapsam dışı sürümleri ve tamamlanmış eski işleri çıkar.
5. Zaman çizelgesinde büyük işleri (Epic) sürükleyerek tarih ver.

:::flow Plan sırası
Kaynak seç, Ekipleri tanımla, Tarih ver, Bağımlılık ekle, Kaydet
:::

## Plan bir taslaktır
Plans’te yaptığın değişiklik Jira’ya **hemen yazılmaz**. **Review changes** ekranında farkları görürsün, seçtiklerini kaydedersin. Böylece “şöyle yapsak?” denemeleri panoyu bozmaz.

## Ekip ve kapasite
1. **Teams** sekmesinde ekip ekle; atlassian team’i kullanırsan diğer ürünlerde de geçerli olur.
2. Scrum ekibine sprint uzunluğu ve ekip hızı gir: Mobil ekibi, 2 hafta, 35 puan.
3. Çizelgede **Capacity** görünümünü aç. Sprint çubuğu dolar; 35’i geçince uyarı rengine döner.

## Bağımlılıkları okuma
Bağımlılıklar **blocks** bağlantısından gelir. Engelleyen iş, engellenenden **sonra** bitiyorsa çizgi kırmızı olur.

!ornek XYZ-21 (web cüzdanı), ABC-13’ün API’sine muhtaçtır. Planda ABC-13 Nisan sonuna, XYZ-21 Nisan ortasına konmuştur. Kırmızı çizgi, iki ekip daha işe başlamadan çakışmayı gösterir. Deniz sırayı değiştirir, **Review changes** ile kaydeder.

## Paylaşma
Plan salt okunur bağlantıyla paylaşılabilir, Confluence sayfasına gömülebilir ya da CSV olarak dışa aktarılabilir. Yönetim toplantısına ekran görüntüsü yerine canlı bağlantı götür.

!dikkat Çok geniş kaynak seçmek planı ağırlaştırır ve sınırlara takılır. Şirketin tamamı için tek plan yerine program başına bir plan kur.
`, ['Plans’te tarih değiştirince Jira’daki kayıt ne zaman güncellenir?', 'Review changes ile kaydedince', 'Anında', 'Gece', 'Sprint bitince', 'Plan bir taslak katmanıdır; kaydedene kadar kayıtlar değişmez.']);

t('releases', 'Sürüm yönetimi (Releases)', 5, `
Sürümlerin temeli [Sürümler](#surumler) sayfasında. Burada **çıkışı yönetmek** var: hazır mı, riskler ne, notlar nasıl hazırlanır?

## Sürüm ekranı (Release hub)
Proje → **Releases** → sürüme tıkla. Şunları görürsün:

- İlerleme çubuğu: Done / In progress / To do
- Uyarılar: kodu birleşmemiş ama Done olan işler, başarısız derleme, açık inceleme (geliştirme araçları bağlıysa)
- Sürüm tarihi ve kalan gün

## Çıkış günü
1. Kapsamı dondur: yeni işler **2.5.0**’a yazılır.
2. Açık işleri listele:

:::jql
project = ABC AND fixVersion = "2.4.0" AND statusCategory != Done ORDER BY priority DESC
:::

3. Her biri için karar: bitecek mi, sonraki sürüme mi?
4. **Release notes** üret: sürüm → **Release notes** → biçim ve iş tiplerini seç → Confluence veya metin.
5. **Release** düğmesi. Açık iş kaldıysa Jira sorar: yok say ya da başka sürüme taşı.
6. Otomasyon: **Version released** tetikleyicisiyle duyuru gönder.

## Düzeltme sürümü (Fix version) ile etkilenen sürüm (Affects version)
| Alan | Anlamı |
| **Etkilenen sürüm** (Affects version) | Hata hangi sürümde **görüldü**? |
| **Düzeltme sürümü** (Fix version) | Hangi sürümde **düzeltilecek/çıkacak**? |

## Sürüm adı
Kısa ve sıralanabilir olsun: ^2.4.0^ ya da ^2027.03^. “Büyük Bahar Sürümü v2 FINAL” ile JQL yazmak zordur.

!dikkat Çıkmış sürüme sonradan iş eklemek sürüm notlarını yanlışlar. Kaçırdığın düzeltme için **2.4.1** aç.

!ipucu **Archive version**, eski sürümleri seçim listelerinden kaldırır ama geçmişi korur.
`, ['Hatanın görüldüğü sürüm hangi alana yazılır?', 'Etkilenen sürüm (Affects version)', 'Düzeltme sürümü (Fix version)', 'Release date', 'Bileşen (Component)', 'Düzeltme sürümü düzeltmenin çıkacağı sürümdür.']);

t('ileri-components', 'Bileşenler: ileri kullanım (Components)', 4, `
Temel kurulum [Bileşenler](#bilesenler) sayfasında. Burada bileşeni **yönlendirme, raporlama ve ortak dil** için kullanmak var.

## 1. Otomatik yönlendirme
Bileşenin **Default assignee** ayarı, kayıt açılırken atamayı yapar:

| Seçenek | Sonuç |
| Project default | Projenin varsayılanı |
| Component lead | Bileşen sorumlusu |
| Project lead | Proje lideri |
| Unassigned | Atanmaz (site ayarı izin veriyorsa) |

Birden çok bileşen seçilirse genellikle **ilk** bileşenin ayarı uygulanır. Daha ince ayrım için [otomasyon](#oto-atama) kullan.

## 2. Kalite haritası
:::jql
project = ABC AND issuetype = Bug AND component is not EMPTY ORDER BY component ASC, priority DESC
:::

Bu filtreyi **Two Dimensional** bilgi kutusunda (gadget) bileşen (Component) × öncelik (Priority) olarak göster: kod tabanının sıcak noktaları ortaya çıkar.

## 3. Proje bileşeni ile Compass bileşeni
Cloud’da proje, **Compass components** kullanacak biçimde ayarlanabilir. Bu durumda bileşenler siteler arası ortak bir listeden gelir ve servis sahibi, depo, sağlık puanı gibi bilgilerle bağlanır.

| | Jira bileşenler (components) | Compass components |
| Kapsam | Tek proje | Bütün projeler |
| Uygun | Küçük ekip | Çok servisli yapı |
| Ek bilgi | Lider, varsayılan atama | Sahip ekip, bağımlılık, ölçümler |

## Bakım kuralı
- Proje başına 5–15 bileşen.
- Üç ayda hiç kullanılmayanı birleştir: silerken **hedef bileşeni** seçebilirsin.
- Ad ekip değil **ürün parçası** olsun: “Ödeme”, “Mert’in ekibi” değil. Ekip değişir, ürün parçası kalır.

!dikkat Bileşen ile etiketi (Label) karıştırma. Bileşen denetimli listedir, yöneticisi vardır; etiket serbesttir. Raporlayacaksan bileşen kullan.
`, ['Bileşen adı neyi anlatmalıdır?', 'Ürünün bir parçasını', 'O anki ekibi', 'Sprint adını', 'Önceliği', 'Ekip yapısı değişse de ürün parçası kalıcıdır.']);

t('rest-api', 'Programla erişim (REST API)', 8, `
REST API, Jira’ya **programla** erişmeni sağlar: kayıt açmak, aramak, toplu güncellemek, başka sistemlerle eşitlemek.

## Kimlik doğrulama
| Yöntem | Ne için? |
| E-posta + **API token** (Basic) | Kişisel betikler |
| **OAuth 2.0 (3LO)** | Kullanıcı adına çalışan uygulamalar |
| **Forge / Connect** | Jira içinde çalışan uygulamalar |
| Personal Access Token | Data Center |

Token almak: id.atlassian.com → **Security** → **API tokens** → Create. Süre ve mümkünse kapsam (scope) belirle.

!dikkat API token parolandır. Koda, ekran görüntüsüne ya da iş kaydı (issue) açıklamasına yazma; ortam değişkeni veya gizli anahtar kasası kullan. Sızdıysa hemen **Revoke** et.

## Tek kaydı okuma
:::bash
curl -s -u "$JIRA_EMAIL:$JIRA_TOKEN" \\
  -H "Accept: application/json" \\
  "https://sirket.atlassian.net/rest/api/3/issue/ABC-11?fields=summary,status,assignee"
:::

:::json
{
  "key": "ABC-11",
  "fields": {
    "summary": "Kayıtlı kartla ödeme",
    "status": { "name": "In Progress" },
    "assignee": { "displayName": "Elif Aydın" }
  }
}
:::

## JQL ile arama
!degisti Eski ^/rest/api/3/search^ ucu Cloud’dan kaldırıldı. Yenisi ^/rest/api/3/search/jql^. ^startAt^ ve ^total^ yoktur; sonraki sayfa ^nextPageToken^ ile istenir ve alanları ^fields^ ile açıkça belirtmen gerekir.

:::bash
curl -s -u "$JIRA_EMAIL:$JIRA_TOKEN" \\
  -H "Content-Type: application/json" \\
  -X POST "https://sirket.atlassian.net/rest/api/3/search/jql" \\
  -d '{
    "jql": "project = ABC AND resolution is EMPTY ORDER BY created DESC",
    "fields": ["summary", "status", "priority"],
    "maxResults": 50
  }'
:::

Yaklaşık sayı gerekiyorsa: ^POST /rest/api/3/search/approximate-count^.

## Kayıt oluşturma
:::bash
curl -s -u "$JIRA_EMAIL:$JIRA_TOKEN" \\
  -H "Content-Type: application/json" \\
  -X POST "https://sirket.atlassian.net/rest/api/3/issue" \\
  -d '{
    "fields": {
      "project": { "key": "ABC" },
      "issuetype": { "name": "Bug" },
      "summary": "Ödeme servisi 500 dönüyor",
      "priority": { "name": "High" }
    }
  }'
:::

API v3’te Description düz metin değil **Atlassian Document Format** (JSON) ister. Düz metinle çalışmak için v2 uçları kullanılabilir.

## Statü değiştirme
Statü doğrudan yazılamaz; **geçiş** çalıştırılır:

1. ^GET /issue/ABC-11/transitions^ ile kullanılabilir geçişleri al.
2. ^POST /issue/ABC-11/transitions^ ile ^{"transition": {"id": "31"}}^ gönder.

## Hata kodları
| Kod | Anlamı | Yapılacak |
| 400 | Alan hatalı | Yanıttaki ^errors^ bölümünü oku |
| 401 | Kimlik geçersiz | Token ve e-postayı kontrol et |
| 403 | Yetki yok | Kullanıcının izinleri |
| 404 | Yok **ya da** göremiyorsun | Browse izni |
| 429 | Çok istek | ^Retry-After^ kadar bekle |

Resmî başvuru: [Jira Cloud REST API v3](https://developer.atlassian.com/cloud/jira/platform/rest/v3/intro/).
`, ['API ile statü nasıl değiştirilir?', 'Geçişler (Transitions) ucuna geçiş kimliği gönderilerek', 'Statü (status) alanına yazılarak', 'İş kaydı silinip açılarak', 'Değiştirilemez', 'İş akışı (Workflow) kuralları API için de geçerlidir.'],
['Yeni arama ucunda sonraki sayfa nasıl istenir?', 'nextPageToken ile', 'startAt ile', 'page=2 ile', 'total ile', 'search/jql ucu belirteç tabanlı sayfalama kullanır.'],
['429 yanıtı alınca ne yapılır?', 'Retry-After süresi kadar beklenir', 'Hemen tekrar denenir', 'Yeni token alınır', 'İş kaydı silinir', '429, istek sınırının aşıldığını belirtir.']);

t('webhooks', 'Anlık olay bildirimleri (Webhooks)', 5, `
API’de **sen sorarsın**: “Değişen var mı?” Webhook’ta **Jira haber verir**: “ABC-11 değişti.” Sürekli sorgulamaya gerek kalmaz.

:::flow Olay geldiğinde
Issue değişir, Jira POST gönderir, Sunucun 200 döner, İş kuyrukta işlenir
:::

## Oluşturma
1. Settings → System → **Webhooks** → **Create a webhook**.
2. Ad ve **HTTPS** adres gir.
3. **Secret** tanımla; gelen isteğin Jira’dan geldiğini bununla doğrularsın.
4. Olayları seç: created, updated, deleted, comment, sprint, sürüm (version)…
5. **JQL filter** yaz: ^project = ABC AND issuetype = Bug^. Yalnızca gerekenler gelir.
6. Kaydet, deneme kaydıyla sına.

## Gelen veri (kısaltılmış)
:::json
{
  "webhookEvent": "jira:issue_updated",
  "user": { "displayName": "Mert Kaya" },
  "issue": {
    "key": "ABC-11",
    "fields": { "status": { "name": "Done" } }
  },
  "changelog": {
    "items": [
      { "field": "status", "fromString": "In Progress", "toString": "Done" }
    ]
  }
}
:::

## Alıcı taraf için beş kural
1. **Hızlı yanıt ver.** 200 dön, asıl işi arkada yap.
2. **İmzayı doğrula.** ^X-Hub-Signature^ başlığını secret ile karşılaştır.
3. **Tekrara dayanıklı ol.** Aynı olay iki kez gelebilir; olay kimliğini sakla.
4. **Sıraya güvenme.** Olaylar farklı sırada ulaşabilir.
5. **Döngüden kaçın.** Webhook’a yanıt olarak Jira’yı güncellersen yeni webhook doğar.

## Hangisi?
| İhtiyaç | Yöntem |
| Kod yazmadan dış adrese haber | Automation → **Send web request** |
| Her değişikliği sisteme aktarmak | Webhook |
| Dışarıdan Jira’yı tetiklemek | Automation → **Incoming webhook** |
| Tek seferlik aktarım | REST API |
`, ['Webhook alıcısı ilk olarak ne yapmalıdır?', 'Hızla 200 dönüp işi arkada yapmak', 'Uzun işlemi bitirip yanıt vermek', 'Jira’yı güncellemek', 'İş kaydını (Issue) silmek', 'Geç yanıt zaman aşımı ve tekrar gönderim doğurur.']);

t('integrations', 'Entegrasyonlar (Integrations)', 5, `
Entegrasyonun amacı, aynı bilgiyi iki yere yazmamaktır.

## En sık kullanılanlar
| Araç | Kazandırdığı |
| **GitHub / GitLab / Bitbucket** | İş kaydında (Issue) dal, commit, PR, dağıtım bilgisi |
| **Confluence** | Gereksinim ↔ iş bağlantısı, canlı Jira listesi |
| **Slack / Microsoft Teams** | Kanala bildirim, mesajdan kayıt açma |
| **Figma** | Tasarımı iş kaydı içinde görme |
| **Google Sheets / Excel** | JQL sonucunu tabloya çekme |
| **Opsgenie / JSM alarmları** | Alarmdan olay kaydı |

## Geliştirme aracı bağlama
1. Settings → **Apps** → **Explore apps** → “GitHub for Atlassian” (ya da GitLab/Bitbucket) kur.
2. Kuruluşu bağla, erişilecek depoları **tek tek** seç.
3. Ekip, iş anahtarını dal adı ya da commit mesajına yazsın:

:::bash
git checkout -b ABC-11-kayitli-kart
git commit -m "ABC-11 Kayıtlı kart listesini ekle"
:::

4. İş kaydının sağ panelinde **Development** bölümü dolmaya başlar.

## Smart Commits
Commit mesajıyla Jira’yı güncellemek:

:::text
ABC-11 #comment Kart listesi hazır #time 2h #in-review
:::

Yazarın commit e-postası Jira hesabıyla aynı olmalı ve ilgili geçiş iş akışında (workflow) bulunmalıdır.

!ornek Ekip, “Pull request merged” tetikleyicisiyle işi IN REVIEW’dan TESTING’e geçiren bir kural kurar. Mert’in kartı elle taşımasına gerek kalmaz; pano kodla eşzamanlı hareket eder.

!dikkat Kanalı bildirimle boğma. Slack’e yalnızca **kanaldakilerin harekete geçeceği** olayları gönder; JQL ile süz. Gerisi Jira’da kalsın.
`, ['Commit’in iş kaydında görünmesi için ne gerekir?', 'Dal veya commit mesajında iş anahtarı', 'Yönetici onayı', 'Sprint başlatmak', 'Yorum yazmak', 'Entegrasyon eşlemeyi ABC-11 gibi anahtarla yapar.']);

t('marketplace', 'Mağaza Uygulamaları (Marketplace Apps)', 5, `
Atlassian Marketplace, Jira’ya özellik ekleyen uygulamaların mağazasıdır: zaman takibi, test yönetimi, gelişmiş raporlama, form.

## Önce Jira’nın kendisine bak
| İstek | Önce dene |
| Otomatik iş | Jira otomasyon (Automation) |
| Form | Jira Forms |
| Zaman çizelgesi | Zaman çizelgesi (Timeline), Plans |
| Kontrol listesi | Alt görev, yapılacaklar listesi |
| Ek JQL işlevleri | Kayıtlı filtre birleşimleri |

## Değerlendirme listesi
1. **Cloud sürümü** var mı, ne zaman güncellenmiş?
2. **Runs on Atlassian** rozeti: veri Atlassian altyapısında mı kalıyor?
3. **Trust / Privacy** sekmesi: veri nereye gidiyor, hangi izinleri istiyor?
4. Destek yanıt süresi ve yorumlar.
5. **Fiyat:** çoğu uygulama, kullanan 5 kişi olsa da **Jira’daki bütün kullanıcılar** üzerinden ücretlenir.
6. **Çıkış planı:** kaldırınca veri dışa aktarılabiliyor mu?

## Kurulum
1. Settings → **Apps** → **Explore apps** → uygulamayı aç.
2. **Try it free**. Deneme süresini ve otomatik ücretlendirmeyi not et.
3. Varsa önce **deneme ortamı** (sandbox) sitesinde kur.
4. İstenen izinleri oku, onayla.
5. Küçük ekiple iki hafta dene; ölçütü baştan yaz.
6. Karar ver. Almıyorsan **kaldır**; denemede bırakılmış uygulama güvenlik yüzeyidir.

!ornek 200 kullanıcılı site, 12 kişilik test ekibi için kullanıcı başı 2 dolarlık uygulama ister. Aylık maliyet 24 değil **400 dolardır**. Ekip, ayrı bir iş tipi ve özel alanlarla aynı ihtiyacı karşılar.

!dikkat Uygulama verisi Jira’nın yerleşik yedeğine her zaman girmez. Kritik veriyi uygulamada tutacaksan kendi dışa aktarımını planla.

!dc Cloud ve Data Center sürümleri farklı ürünler gibidir; özellikleri ve veri yapısı aynı olmayabilir. Geçişte her uygulama için ayrı yol haritası gerekir.
`, ['Cloud uygulamalarının ücreti genellikle neye göre hesaplanır?', 'Jira’daki toplam kullanıcı sayısına', 'Uygulamayı açan kişi sayısına', 'Proje sayısına', 'İş kaydı (Issue) sayısına', 'Az kişi kullansa bile lisans çoğunlukla bütün siteyi kapsar.']);
})();

/* ===== Jira yöneticisi ===== */
(() => {
const { module, topic: t } = JA;
module({ id: 'admin', key: 'YNT', level: 4, title: 'Jira Yönetici Eğitimi', desc: 'Kullanıcıdan yedeğe, bir Jira sitesini güvenli ve sade tutmak için gereken yönetim bilgisi.' });

t('user-management', 'Kullanıcı Yönetimi (User Management)', 6, `
Cloud’da kullanıcılar Jira’da değil, kuruluş düzeyinde **admin.atlassian.com** üzerinde yönetilir.

## Yönetici türleri
| Rol | Yetkisi |
| **Organization admin** | Kullanıcı, güvenlik, faturalama, bütün siteler |
| **User access admin** | Belirli ürünlere erişim verme |
| **Jira admin** | Şemalar, alanlar, iş akışları (workflow), global izinler |
| **Project admin** | Tek projenin ayarları |

İhtiyaç kadar yetki ver. En az iki, en çok birkaç Organization admin olmalı.

## Kullanıcı ekleme
1. admin.atlassian.com → **Directory → Users** → **Invite users**.
2. E-postaları gir, ürün ve rol seç: Jira → User.
3. Gruba ekle: “abc-gelistirici”.
4. Davet gönder. Kişi kabul edince etkinleşir.

## Ayrılan çalışan: kapatma sırası
1. Kişinin açık işlerini devret:

:::jql
assignee = Mert AND resolution is EMPTY ORDER BY due ASC
:::

2. Filtre, gösterge paneli (dashboard) ve otomasyon sahipliklerini aktar.
3. Proje lideri ve bileşen sorumlusu olduğu yerleri değiştir.
4. Erişimi **askıya al** (Suspend) ya da yönetilen hesapsa **Deactivate** et.
5. Kişisel API token’larıyla çalışan entegrasyon var mı kontrol et.

!dikkat Hesabı **silmek** yerine devre dışı bırak. Silinen hesabın geçmişteki adı anonimleşir, eski kayıtlarda kimin ne yaptığı kaybolur.

## Otomatik yönetim
Domain’i doğruladıktan sonra hesaplar **yönetilen hesap** olur. Atlassian Guard ile tek oturum açma (SSO), zorunlu iki adımlı doğrulama ve **SCIM** ile otomatik ekleme/çıkarma yapılır: kişi insan kaynakları sisteminden çıkınca Jira erişimi de kapanır.

## Üç ayda bir
- 90 gündür girmeyen kullanıcıları çıkar; lisans ücreti düşer.
- Dış danışmanların erişimini gözden geçir.
- Yönetici listesini tek tek onayla.
`, ['Ayrılan çalışanın hesabına ne yapılmalıdır?', 'Devre dışı bırakılmalı', 'Hemen silinmeli', 'Parolası paylaşılmalı', 'Dokunulmamalı', 'Böylece erişim kapanır ama geçmişteki adı korunur.'],
['Cloud’da kullanıcı daveti nereden yapılır?', 'admin.atlassian.com', 'Board settings', 'İş akışı editörü', 'Gösterge paneli (Dashboard)', 'Kullanıcılar kuruluş düzeyinde yönetilir.']);

t('group-management', 'Grup Yönetimi (Group Management)', 4, `
Grup, kullanıcıları **bir arada** yönetmenin yoludur. Ürün erişimi, global izinler ve rollere toplu ekleme için kullanılır.

## Grup mu, rol mü?
| | Group | Project role |
| Kapsam | Site geneli | Proje başına farklı üye |
| Kim yönetir? | Organization / site yöneticisi | Proje yöneticisi |
| Uygun | “Bütün geliştiriciler”, erişim | “ABC’nin test ekibi” |

En iyi sonuç ikisinin birleşimidir: şemada **rol**, rolün içinde **grup**.

:::flow Önerilen zincir
Kişi, Grup, Proje rolü, Permission scheme
:::

## Adımlar
1. admin.atlassian.com → **Directory → Groups** → **Create group**.
2. Ad: küçük harf ve tire, ör. ^abc-gelistirici^. Cloud’da grup adını sonradan değiştirmek kısıtlı olabilir; baştan doğru seç.
3. Açıklamaya amacını ve sahibini yaz.
4. Üyeleri ekle.
5. Gerekiyorsa ürün erişimi ata.

## Adlandırma düzeni
| Kalıp | Örnek |
| ekip-rol | ^mobil-gelistirici^ |
| erisim-urun | ^erisim-jira^ |
| ozel-amac | ^nobet-listesi^ |

## Varsayılan gruplar
Yeni kullanıcı, ürün erişimiyle birlikte varsayılan gruba girer (ör. ^jira-users-site^). Bu gruba proje yetkisi verirsen **herkese** vermiş olursun.

!dikkat Grubu silmeden önce kullanıldığı yerlere bak: izin şeması (permission scheme), rol, filtre paylaşımı, otomasyon, iş akışı (workflow) koşulu. Silinen grup buralardan sessizce düşer ve kişiler erişimini kaybeder.

!ornek Ekibe katılan Selin yalnızca ^mobil-gelistirici^ grubuna eklenir. Grup, ABC ve XYZ’de Developers rolündedir. Tek işlemle iki projeye, panolara ve filtrelere doğru yetkiyle erişir.
`, ['Önerilen yetki zinciri hangisidir?', 'Kişi → Grup → Rol → Permission scheme', 'Kişi → Permission scheme', 'Issue → Grup → Kişi', 'Rol → Sprint → Kişi', 'Kişi değişince yalnızca grup üyeliği güncellenir.']);

t('proje-rolleri', 'Proje Rolleri yönetimi (Project Roles)', 4, `
Proje rolleri ve günlük kullanım [Roller](#roller) sayfasında. Yönetici olarak senin işin rolleri **tanımlamak** ve sade tutmaktır.

## Rol tanımı site geneli, üyesi proje bazlıdır
| | ABC | XYZ |
| Developers | Elif, Mert | Can, Burak |
| Testers | Zeynep | Zeynep |
| Administrators | Deniz | Can |

Aynı izin şeması (permission scheme) iki projede çalışır; her projede farklı kişiler yetkilenir.

## Yeni rol oluşturma
1. Settings → System → **Project roles** (Space roles).
2. Ad ve açıklama yaz: “Dış danışman · yalnızca görür ve yorum yazar”.
3. **Manage default members:** yeni projelerde otomatik eklenecek kişi/grup. Çoğunlukla boş kalmalı.
4. İzin şemasına rolün izinlerini ekle: Browse, Add comments.
5. Projelerde **Access / People** sayfasından üyeleri ekle.

## Az rol, net rol
| Rol | Özet yetki |
| Administrators | Proje ayarları |
| Developers | İşi yapar, sprint yönetir |
| Testers | Açar, geçirir, yorumlar |
| Viewers | Yalnızca görür |
| External | Yorum yazar, gizli kayıtları görmez |

Beşin üstüne çıkıyorsan muhtemelen kişiye özel rol yaratıyorsundur.

## Rol silme
Silmeden önce **Usage** bağlantısına bak: hangi şema, iş akışı (workflow) ve filtre kullanıyor? Yerine geçecek rolü seç.

!dikkat “Default members” alanına geniş bir grup koymak, **bundan sonra açılan her projeye** o grubu ekler. Gizli proje açan kişi bunu fark etmeyebilir.
`, ['Rolün default members ayarı neyi etkiler?', 'Yeni açılacak projeleri', 'Yalnızca arşiv projeleri', 'Bütün gösterge panellerini (dashboard)', 'Hiçbir şeyi', 'Var olan projelerin üyeleri değişmez, yenilere otomatik eklenir.']);

t('global-permissions', 'Genel İzinler (Global Permissions)', 4, `
Projeye değil **siteye** ait yetkilerdir: Settings → System → **Global permissions**.

| İzin | Ne sağlar? | Kime? |
| **Administer Jira** | Bütün Jira ayarları | Birkaç kişilik yönetici grubu |
| **Browse users and groups** | Kişi seçme, anma (@) | Bütün iç kullanıcılar |
| **Share dashboards and filters** | Filtre/gösterge paneli (dashboard) paylaşma | Bütün iç kullanıcılar |
| **Manage group filter subscriptions** | Gruba e-posta aboneliği | Ekip liderleri |
| **Make bulk changes** | Toplu değişiklik | Eğitim almış kullanıcılar |
| **Create team-managed spaces** | Kendi projesini açma | Kararına bağlı |

## Karar: herkes ekip yönetimli (team-managed) proje açabilsin mi?
| Açık | Kapalı |
| Ekipler hızlı başlar | Yönetici darboğaz olabilir |
| Proje sayısı kontrolsüz artar | Standart korunur |
| Alan adları tekrarlanır | Ortak rapor kolaylaşır |

Orta yol: izni “proje-acabilir” grubuna ver, katılım için kısa bir eğitim iste.

## Adımlar
1. Settings → System → **Global permissions**.
2. Alttaki formda izni ve **grubu** seç → **Add**.
3. Gereksiz grubu yanındaki **Delete** ile çıkar.
4. Yönetici yetkisini kaldırırken kendini dışarıda bırakmadığını kontrol et.

!dikkat “Browse users” izni kaldırılan kullanıcı kimseyi atayamaz, yorumda anamaz. Dış danışmanlardan kişi listesini gizlemek için kullanılır ama yan etkisi büyüktür.

!dikkat Global izinlerde **Public** seçeneği varsa nedenini sorgula. “Herkese açık” ayarlar, giriş yapmamış kişileri de kapsar.
`, ['@ ile kişi anmak için hangi global izin gerekir?', 'Browse users and groups', 'Administer Jira', 'Make bulk changes', 'Create team-managed spaces', 'Kişi listesini göremeyen kullanıcı seçim de yapamaz.']);

t('admin-proje-izinleri', 'Proje İzinleri yönetimi (Project Permissions)', 5, `
Onlarca projede izinleri tek tek yönetmek yerine **az sayıda şema** ile çalış.

## Üç şema çoğu kuruma yeter
| Şema | Kim görür? | Kim yazar? | Örnek |
| **Açık** | Bütün iç kullanıcılar | Ekip rolleri | ABC, XYZ |
| **Kısıtlı** | Yalnızca rol üyeleri | Rol üyeleri | IK, Hukuk |
| **Arşiv** | Bütün iç kullanıcılar | Hiç kimse | Bitmiş projeler |

## Sadeleştirme planı
1. İzin şemaları (Permission schemes) listesinde her şemayı kullanan projeleri gör.
2. Farkları karşılaştır; çoğu “bir kişiye özel izin” farkıdır.
3. Kişi bazlı izinleri **role** çevir.
4. Projeleri üç şemadan birine taşı.
5. Kullanılmayan şemaları sil.

## Şikâyetten nedene
| Şikâyet | Bakılacak yer |
| “Projeyi göremiyorum” | Ürün erişimi → rol → Browse projects |
| “Tek kaydı göremiyorum” | [İş Kaydı Güvenliği yönetimi (Issue Security)](#issue-security) |
| “Düzenle düğmesi yok” | Edit izni; statünün salt okunur özelliği |
| “Geçiş görünmüyor” | Geçiş (Transition) izni → iş akışı koşulu (workflow condition) |
| “Atanamıyor” | Assignable user |
| “Sprint başlatamıyorum” | Manage sprints, pano filtresindeki **bütün** projelerde |

:::flow Erişim sorununu bu sırayla incele
Ürün erişimi, Proje izni, Security level, Workflow kuralı
:::

!ornek Scrum Master sprinti başlatamaz. Kendi projesinde yetkisi vardır, ama pano filtresi ^project in (ABC, XYZ)^ şeklindedir ve XYZ’de Manage sprints izni yoktur. İzin verilir ya da filtre daraltılır.

!dikkat Sorunu hızlı çözmek için kişiyi yönetici yapma. Geçici verilen yetki neredeyse hiç geri alınmaz.
`, ['İki projeli panoda sprint başlatmak için izin nerede gerekir?', 'Pano filtresindeki bütün projelerde', 'Yalnızca ilk projede', 'Hiçbirinde', 'Gösterge panelinde (Dashboard)', 'Manage sprints izni filtredeki her proje için aranır.']);

t('issue-security', 'İş Kaydı Güvenliği yönetimi (Issue Security)', 5, `
Kavram: [Güvenlik Seviyeleri (Security Levels)](#security-levels). Burada şemanın kurulumu var.

## Kurulum
1. Settings → Work items → **Issue security schemes** (Work item security) → **Add**.
2. Ad: “IK Güvenliği”.
3. **Security levels** → seviye ekle: “Yalnız İK”, “İK ve ilgili kişi”.
4. Her seviyeye üye ekle: Project role (IK), bildiren kişi (Reporter), atanan kişi (Assignee).
5. Hangi seviyenin **Default** olacağını seç.
6. Space settings → **Work item security** → şemayı projeye ata.
7. İzin şemasında (Permission scheme) **Set issue security** iznini ilgili role ver.
8. **Güvenlik seviyesi** (Security Level) alanını Create/Edit ekranlarına ekle.

:::dialog Seviye tanımı
Add security level
Name*=İK ve ilgili kişi
Description=Çalışan talepleri; yalnızca İK, açan ve atanan kişi
Members=Role: IK · Reporter · Assignee
Default=Evet
> Cancel, Add
:::

## Var olan kayıtlar
Şemayı atarken Jira eski kayıtlara hangi seviyenin verileceğini sorar. “None” seçersen hepsi **açık kalır**. Sonradan toplu düzeltme:

1. JQL: ^project = IK AND level is EMPTY^ (gerçek Jira’da çalışır).
2. **Bulk change → Edit → Security level**.

## Doğrulama listesi
- İK dışından bir kullanıcıyla ara: kayıt çıkıyor mu?
- Aynı kullanıcı iş kaydı (issue) adresini doğrudan açabiliyor mu?
- Gösterge paneli (Dashboard) sayıları kullanıcıya göre değişiyor mu?
- Oluşturma e-postası kime gitti?
- Otomasyon kuralı gizli içeriği başka projeye kopyalıyor mu?

!dikkat En sık sızıntı otomasyondandır: kuralın aktörü gizli kaydı görebilir ve özetini herkese açık Slack kanalına yazabilir. Gizli projeyi **global kuralların kapsamından çıkar**.
`, ['Gizli bilgi en sık hangi dolaylı yolla sızar?', 'Otomasyonun içeriği açık kanala yazması', 'Kalan iş grafiği (Burndown)', 'Sprint adı', 'Pano (Board) kolonu', 'Kural aktörü gizli kaydı okuyabilir; kapsamı sınırlandır.']);

t('custom-field-admin', 'Özel Alan Yönetimi (Custom Field Administration)', 5, `
Alan eklemek iki dakika, yanlış alanı temizlemek haftalar sürer. Yöneticinin işi **hayır diyebilmektir**.

## İstek formu
Yeni alan isteyen şu beş soruyu yanıtlasın:

1. Bu bilgi hangi **kararı** etkileyecek?
2. Kim, ne zaman dolduracak?
3. Hangi rapor ya da filtrede kullanılacak?
4. Benzer alan var mı?
5. Hangi proje ve iş tiplerinde gerekli?

## Temizlik
1. **Özel alanlar (Custom fields)** listesinde **Last used** ve proje sayısına göre sırala.
2. Aynı işi yapanları grupla: “Müşteri”, “Customer”, “Müşteri Adı”.
3. Ana alanı seç. Eski değerleri **Bulk change** ya da otomasyonla aktar.
4. Filtre, pano, otomasyon ve entegrasyon kullanımını kontrol et.
5. Eski alanı ekranlardan kaldır, bir ay bekle.
6. **Trash**’e taşı. Cloud’da alanlar çöp kutusunda 60 gün durur, geri alınabilir.

## Context sadeleştirme
Alan her projede **global** ise formlar ve arama şişer. Yalnızca gereken projelerde göster. Yeni **alan şemaları (Field Schemes)** modelinde bunu şema, seçenek farkını context yönetir; ayrıntı: [Alan Yapılandırması ve Alan Şemaları (Field Configuration / Field Schemes)](#field-configuration).

## Alan değişikliği etkileri
| Değişiklik | Etki |
| Adını değiştirme | Ad ile yazılmış JQL ve akıllı değer (smart value) bozulabilir |
| Seçeneği silme | O değerdeki kayıtlar boşalır; **Disable** daha güvenli |
| Türünü değiştirme | Yapılamaz; yeni alan açılıp veri aktarılır |
| Silme | Bütün kayıtlardaki değer gider |

!ornek 340 özel alanlı sitede 190 alan son bir yılda hiç kullanılmamıştır. Üç ayda 120’ye indirilince oluşturma formu kısalır ve JQL önerileri okunur hâle gelir.

!dikkat Ad ile değil **kimlikle** çalışan API betikleri (^customfield_10050^) alan silinince hata verir. Silmeden önce entegrasyon sahiplerine sor.
`, ['Seçenek listesindeki eski değeri kaldırmanın güvenli yolu nedir?', 'Disable etmek', 'Silmek', 'Alanı silmek', 'Adını boş bırakmak', 'Devre dışı seçenek yeni kayıtlarda görünmez, eskilerde korunur.'],
['Alanın türünü değiştirmek gerekirse ne yapılır?', 'Yeni alan açılıp veri aktarılır', 'Ayardan tür değiştirilir', 'Context değiştirilir', 'Ekran değiştirilir', 'Oluşturulduktan sonra alan türü değişmez.']);

t('workflow-admin', 'İş Akışı Yönetimi (Workflow Administration)', 5, `
İş akışı (Workflow) tasarımı [İş akışı modülünde](#modul-workflow). Burada, onlarca projenin iş akışını **işletmek** var.

## Standartlaştır
| İş akışı (Workflow) | Kullanan |
| Yazılım standart | Yazılım projeleri, hikâye (Story) ve hata (Bug) |
| Basit iş | Görev (Task), İK, pazarlama |
| Onaylı süreç | Satın alma, izin |

Statü adlarını da ortaklaştır: “In Test”, “Testing”, “QA”, “Testte” dört ayrı statü demektir ve ortak raporu imkânsız kılar.

## Değişiklik yönetimi
1. İsteği kayda al; hangi proje ve tip etkilenecek?
2. İş akışını kopyala, kopyada çalış.
3. Premium/Enterprise’da **deneme ortamında** (sandbox) dene.
4. Duyur: ne, ne zaman, kimi etkiler?
5. Sakin saatte yayımla. Statü eşlemesi istenirse her birini bilinçli seç.
6. Aynı gün otomasyon günlüğünü, pano kolonlarını ve filtreleri kontrol et.

## Kaldırılan statünün etkileri
| Yer | Ne olur? |
| Panolar | Kolon boşalır ya da kaybolur |
| JQL filtreleri | Statü hiçbir iş akışında kalmazsa hata verir |
| Otomasyon | Geçiş bulunamaz |
| Raporlar | Eski dönemin verisi korunur, eşleme değişir |

## Yetkiyi kim taşır?
Jira yöneticisi bütün iş akışlarını düzenler. **Extended project administration** açıksa proje yöneticileri, yalnızca kendi projelerinde kullanılan iş akışlarında sınırlı değişiklik yapabilir.

## Yıllık temizlik
- **Inactive** iş akışlarını sil.
- Hiçbir iş akışında kullanılmayan statüleri sil.
- Tek projeye özel kopyaları standarda döndürmeyi dene.

!dikkat Aynı iş akışını kullanan projeleri listelemeden **Update workflow** düğmesine basma. “ABC için küçük bir düzeltme” 14 projeyi birden değiştirebilir.

Tasarımını sınamak için: [Workflow Lab](#workflow-lab).
`, ['İş akışını yayımlamadan önce mutlaka neye bakılır?', 'Onu kullanan diğer projelere', 'Kalan iş grafiğine (Burndown)', 'Kullanıcı sayısına', 'Gösterge paneli (Dashboard) rengine', 'Paylaşılan iş akışı değişikliği hepsini etkiler.']);

t('scheme-management', 'Şema Yönetimi (Scheme Management)', 6, `
Şema (scheme), ayarı projeden ayırıp **yeniden kullanılabilir** hâle getirir. Şirket yönetimli (Company-managed) proje aslında şemaların birleşimidir.

:::tree Bir projenin şemaları
project ABC
  story Issue type scheme → hangi tipler?
  story Workflow scheme → hangi tip, hangi workflow?
  story Issue type screen scheme → hangi tip, hangi ekran?
  story Field scheme → hangi alan, zorunlu mu?
  story Permission scheme → kim ne yapabilir?
  story Notification scheme → kime e-posta?
  story Issue security scheme → tek kayıt gizliliği
  story Priority scheme → hangi öncelikler?
:::

## Değişiklikten önce tek soru
**“Bu şemayı başka kim kullanıyor?”** Her şema listesinde projeler yazar. Yalnızca senin projen değişecekse önce kopyala.

## Adlandırma
| Kötü | İyi |
| Copy of Default Scheme 2 | YAZILIM · Permission |
| ABC: Scrum Issue Type Scheme | YAZILIM · Issue types |
| test_yeni | IK · Kısıtlı izin (permission) |

Kalıp: **KİTLE · Tür**. Alfabetik listede aynı ailenin şemaları yan yana gelir.

## Yeni proje her seferinde yeni şema açar
Şablondan açılan şirket yönetimli proje, kendi adına şemalar üretir: 50 proje = 300’e yakın şema. Önlemek için proje açarken **Share settings with an existing project** seçeneğiyle örnek projenin şemalarını paylaş.

## Birleştirme planı
1. Bir “örnek proje” tasarla ve şemalarını standart ilan et.
2. Projeleri en çok benzeyenden başlayarak taşı.
3. İş tipi (Issue type) ve iş akışı (workflow) şeması değişirken **eşleme sihirbazı** çıkar; önce az kayıtlı projeyle dene.
4. Boşta kalan şemaları sil.

!dikkat İş akışı şeması (Workflow scheme) değiştirmek binlerce kaydın statüsünü eşler ve zaman alabilir. Mesai dışında yap; işlem sürerken projede çalışılmasın.

!not Ekip yönetimli (Team-managed) projeler şema kullanmaz. Kurum genelinde ortak raporlama gerekiyorsa şirket yönetimli proje seç.
`, ['Şemayı düzenlemeden önce sorulacak ilk soru nedir?', 'Başka hangi projeler kullanıyor?', 'Kim oluşturdu?', 'Kaç yaşında?', 'Hangi renkte?', 'Paylaşılan şema, kullanan bütün projeleri değiştirir.'],
['Şema kalabalığını önlemenin yolu nedir?', 'Yeni projede var olan projenin ayarlarını paylaşmak', 'Her projede şablon seçmek', 'Her ay yeni şema açmak', 'Şemaları adsız bırakmak', 'Share settings, yeni şema üretmek yerine mevcutları bağlar.']);

t('audit-log-admin', 'Denetim Kaydı (Audit Log)', 4, `
Üç farklı geçmişi karıştırma:

| Kayıt | Neyi tutar? | Nerede? |
| **İş geçmişi** (Issue history) | Alan değişiklikleri | Issue → Activity → History |
| **Otomasyon (Automation) denetim kaydı (audit log)** | Kural çalışmaları | Automation → Audit log |
| **Jira denetim kaydı** | **Yönetim** değişiklikleri | Settings → System → Audit log |

Kuruluş düzeyinde (admin.atlassian.com → Security → **Audit log**) ayrıca kullanıcı, erişim ve güvenlik olayları tutulur; kapsamı plana ve Atlassian Guard’a bağlıdır.

## Hangi soruları yanıtlar?
- Bu kişiye yönetici yetkisini kim, ne zaman verdi?
- İş akışını (Workflow) dün kim değiştirdi?
- Özel alan ne zaman silindi?
- İzin şeması (Permission scheme) hangi projeye atandı?

## İnceleme adımları
1. Sorunun **başladığı saati** öğren: “Dün 15.00’ten beri geçiş görünmüyor.”
2. Denetim kaydında o saatten önceki iki saate süz.
3. Değişikliği, yapan kişiyi ve eski/yeni değeri not et.
4. Kişiyle **konuş**; geri almadan önce nedenini öğren.
5. Düzelt ve öğrenileni yaz.

!ornek Pazartesi 14 projede “Done” geçişi kaybolur. Denetim kaydı, 09.12’de paylaşılan iş akışının güncellendiğini gösterir. Önceki sürüm geri yüklenir; değişiklik isteğine “kullanan projeler” alanı eklenir.

## Saklama
Kayıtlar süresiz değildir. Denetim zorunluluğun varsa CSV dışa aktarımı ya da API ile düzenli olarak dışarı al.

!not Jira denetim kaydı ücretli planlarda bulunur. İş kaydı silme gibi bazı işlemler buraya düşmeyebilir; silme yetkisini baştan kısıtlamak daha güvenlidir.
`, ['İş akışını kimin değiştirdiği nerede görülür?', 'Jira denetim kaydı', 'İş geçmişi (Issue history)', 'Otomasyon denetim kaydı', 'Ekip hızı (Velocity) raporu', 'Yönetim değişiklikleri sistem denetim kaydına düşer.']);

t('backup', 'Yedekleme (Backup)', 6, `
Atlassian Cloud altyapıyı yedekler; ama bu **felaket kurtarma** içindir, “yanlışlıkla sildiğim projeyi geri getir” hizmeti değildir. Kendi hatalarına karşı yedek senin sorumluluğundur.

## Neye karşı?
| Risk | İlk savunma |
| Silinen proje | Çöp kutusu (60 gün) |
| Silinen iş kaydı (issue) | Yetkiyi kısıtla; yedek |
| Hatalı toplu değişiklik | Önce dışa aktarım; yedek |
| Bozulan iş akışı (workflow) | İş akışı sürüm geçmişi, kopya |
| Uygulama verisi kaybı | Uygulamanın kendi dışa aktarımı |

## Yerleşik yedek
1. Settings → System → **Backup manager**.
2. Ekleri dahil edip etmeyeceğini seç. Ekli yedekler arasında **48 saat** beklemek gerekir.
3. **Create backup** → dosya hazır olunca indir.
4. Kurumun güvenli depolama alanına koy; adına tarih yaz.
5. Ayda bir tekrarla, takvime bağla.

!degisti 22 Ocak 2026’dan beri geri yükleme, **30 günden eski olmayan** yedeklerle sınırlıdır. Eski dosya arşiv değeri taşır ama doğrudan geri yüklenemeyebilir. Düzenli yeni yedek al.

## Geri yükleme nasıl çalışır?
Yedek, **boş bir siteye** bütün olarak yüklenir. Tek projeyi ya da tek iş kaydını seçip geri almak bu yolla mümkün değildir.

## Ücretli seçenek
Premium ve Enterprise için **Atlassian Backup and Restore** eklentisi günlük/haftalık zamanlama ve deneme ortamına (sandbox) geri yükleme sunar. Marketplace’te üçüncü taraf yedekleme ürünleri de vardır.

## Denenmemiş yedek, yedek değildir
Yılda iki kez:
1. Deneme sitesi aç.
2. Son yedeği geri yükle.
3. Proje ve kayıt sayısını, rastgele 10 iş kaydını ve eklerini karşılaştır.
4. Kaç saat sürdüğünü yaz.

!dc Data Center’da yedek tamamen sendedir: veritabanı yedeği, ^shared home^ ve ^attachments^ dizini birlikte ve tutarlı alınmalıdır. XML yedek, büyük sistemlerde önerilmez.
`, ['Yerleşik yedekten tek bir iş kaydı geri yüklenebilir mi?', 'Hayır, yedek bütün olarak boş siteye yüklenir', 'Evet, seçerek', 'Evet, sürükleyerek', 'Yalnızca büyük işler (Epic)', 'Parça geri yükleme için başka araç gerekir.'],
['Yedeğin işe yaradığını nasıl bilirsin?', 'Deneme sitesine geri yükleyerek', 'Dosya boyutuna bakarak', 'Tarihine bakarak', 'Bilinemez', 'Geri yükleme denenmeden yedek doğrulanmış sayılmaz.']);

t('data-management', 'Veri Yönetimi (Data Management)', 5, `
Jira büyüdükçe yavaşlamasının nedeni çoğunlukla sunucu değil, **bakımsız veridir**.

## Yaşam döngüsü
:::flow Verinin dört durağı
Aktif, Kapanmış, Arşiv, Silinmiş
:::

| Aşama | Ölçüt | İşlem |
| Aktif | Son 90 günde değişen | Dokunma |
| Kapanmış | Çözüm (Resolution) dolu | Filtrelerden hariç tut |
| Arşiv | 1 yıldır dokunulmamış proje | Archive (Premium/Enterprise) ya da salt okunur şema |
| Silinmiş | Saklama süresi bitmiş | Yetkili onayıyla sil |

## İçe aktarma
1. Settings → System → **External system import** ya da proje içi CSV import.
2. CSV’yi UTF-8 kaydet; yoksa “ğ, ş, İ” bozulur.
3. Sütunları alanlara eşle: Summary zorunlu, tarih biçimini belirt (^dd/MMM/yy^ gibi).
4. Kişi sütununda **e-posta** kullan.
5. Önce **10 satırla** deneme projesinde dene.
6. Eşlemeyi yapılandırma dosyası olarak kaydet, sonra tamamını aktar.

## Dışa aktarma
Arama ekranı → **Export** → CSV ya da Excel. Büyük sonuçlar sınırlıdır; JQL’i tarihe bölüp parça parça al ya da API kullan.

## Üç aylık bakım sorguları
:::jql
resolution is EMPTY AND updated <= -180d ORDER BY updated ASC
:::

:::jql
statusCategory = Done AND resolution is EMPTY
:::

İlki unutulmuş işleri, ikincisi bitmiş ama çözümü boş kalanları bulur. İkinci liste raporları bozar; boş olmalıdır.

## Kişisel veri (KVKK / GDPR)
- Kimlik numarası, sağlık bilgisi gibi verileri Description’a **yazma**; gerekiyorsa kısıtlı projede tut.
- Saklama süresini proje türüne göre yaz.
- Silme talebi gelince ekleri, yorumları ve **history**’yi de düşün: geçmişte eski değer kalır. Kaydı silmek gerekebilir.
- Veri konumu (data residency) ayarı admin.atlassian.com’dadır; plana bağlıdır.

!dikkat Silme geri alınamaz olabilir. Toplu silmeden önce CSV al, sayıyı ikinci bir kişiye doğrulat, küçük bir parçayla başla.
`, ['CSV aktarımında Türkçe karakterler bozulmasın diye ne yapılır?', 'Dosya UTF-8 kaydedilir', 'Sütun sayısı azaltılır', 'Büyük harf kullanılır', 'Excel’de renklendirilir', 'Farklı kodlama ğ, ş, İ gibi harfleri bozar.'],
['“statusCategory = Done AND resolution is EMPTY” neyi bulur?', 'Bitmiş görünen ama çözülmüş sayılmayan işleri', 'Gizli kayıtları', 'Silinenleri', 'Yeni açılanları', 'İş akışı (Workflow) çözüm atamadığında bu tutarsızlık oluşur.']);
})();

/* ===== Pratik senaryolar ===== */
(() => {
const { module, topic: t } = JA;
module({ id: 'scenarios', key: 'SEN', level: 4, title: 'Pratik Senaryolar', desc: 'Beş gerçek durum, baştan sona. Kendi Jira’nda ya da ücretsiz bir deneme sitesinde adım adım uygula.' });

t('senaryo-proje', 'Senaryo 1: Yeni yazılım projesi kurmak', 10, `
**Durum:** Şirket, üç ay içinde bir mobil ödeme uygulaması çıkaracak. Deniz (Product Owner) Jira’yı kuracak. Ekip: Elif, Mert, Can (geliştirici), Zeynep (test).

**Süre:** yaklaşık 90 dakika. **Sonuç:** ilk sprinte hazır proje.

## 1. Karar: hangi tür? (5 dk)
| Soru | Cevap | Sonuç |
| Başka ekiplerle ortak rapor gerekli mi? | Evet | Şirket yönetimli proje (Company-managed) |
| İşler iki haftalık mı planlanacak? | Evet | Scrum |
| İleride ikinci yazılım projesi açılacak mı? | Evet | Ortak şemalar |

## 2. Projeyi aç (5 dk)
1. **Spaces → Create space** → Software → **Scrum** → Company-managed.
2. Name: “ABC Mobil”, Key: **ABC**. Key kısa olsun; her kayıtta görünür.
3. Lead: Deniz.

:::dialog Proje bilgileri
Create space
Name*=ABC Mobil
Key*=ABC
Template=Scrum · Company-managed
Lead=Deniz Arslan
> Cancel, Create
:::

## 3. Kişileri ve rolleri ekle (10 dk)
1. Space settings → **Access**.
2. Developers: ^mobil-gelistirici^ grubu. Testers: Zeynep. Administrators: Deniz ve yedek olarak Can.

## 4. Yapıyı kur (15 dk)
1. **Bileşenler** (Components): Ödeme (Elif), Giriş (Mert), Bildirim (Can).
2. **Sürümler (Versions):** 2.4.0, tarih 31 Mart 2027.
3. **Issue types:** büyük iş (Epic), hikâye (Story), görev (Task), hata (Bug), alt görev (Sub-task). Başka tip ekleme.

## 5. İş akışı (15 dk)
:::flow Başlangıç iş akışı
To Do, In Progress, In Review, Testing, Done
3>2 Düzeltme iste
4>2 Test başarısız
:::

“Done” geçişinde Resolution = Done atanmalı. [Workflow Lab](#workflow-lab)’da tasarımını önceden dene.

## 6. Pano (10 dk)
1. Kolonları statülerle bire bir eşle.
2. Hızlı filtre (Quick filter): “Benim işlerim” → ^assignee = currentUser()^; “Hatalar” → ^issuetype = Bug^.
3. Tahminleme (Estimation): **Hikâye puanı** (Story points).

## 7. İlk içerik (20 dk)
:::tree Başlangıç iş listesi
epic ABC-10 Mobil ödeme deneyimi
  story ABC-11 Kayıtlı kartla ödeme
  story ABC-13 Taksit seçenekleri
epic Giriş güvenliği
  story Biyometrik giriş
:::

Her hikâye için kabul kriteri yaz. İlk sprintin işleri tahmin edilmiş olmalı; gerisi kaba kalabilir.

## 8. Otomasyon ve görünürlük (10 dk)
1. Kural: [Otomatik atama](#oto-atama).
2. Filtre: “ABC · 2.4.0 açık işler”.
3. Gösterge paneli (Dashboard): bu filtre + Sprint kalan iş grafiği (Burndown).

## Bitti mi? Kontrol listesi
- Zeynep giriş yapıp kayıt açabiliyor, **proje ayarlarını göremiyor**
- Bir deneme işi To Do’dan Done’a kadar taşınabiliyor
- Done işte **Çözüm** (Resolution) dolu
- Panodaki bütün statüler bir kolona bağlı
- Proje sayfasında “işi nasıl yapıyoruz” notu var

!dikkat Bu aşamada özel alan ekleme. İlk iki sprintten sonra gerçekten eksik kalan bilgi kendini belli eder.
`, ['Ortak şema ve ortak rapor gerekiyorsa hangi proje türü seçilir?', 'Şirket yönetimli proje (Company-managed)', 'Ekip yönetimli proje (Team-managed)', 'Kişisel proje', 'Fark etmez', 'Şirket yönetimli projeler şemaları paylaşabilir.'],
['Kurulumu doğrulamanın en iyi yolu nedir?', 'Deneme işini baştan sona taşımak', 'Ayarlara tekrar bakmak', 'Logo eklemek', 'Hemen sprint başlatmak', 'Uçtan uca deneme, eksik geçiş ve izinleri ortaya çıkarır.']);

t('senaryo-bug', 'Senaryo 2: Bir hatayı (Bug) baştan sona yönetmek', 9, `
**Durum:** Canlıda bir müşteri kartından iki kez para çekildiğini bildirdi. Hata nasıl kaydedilir, önceliklendirilir, çözülür ve kapatılır?

:::line Bir hatanın dört günü
Pzt 09.10|Zeynep hatayı açar|Adımlar, ekran kaydı, sürüm
Pzt 09.30|Deniz önceliklendirir|Highest, Fix version 2.3.1
Pzt 10.00|Elif işi alır|In Progress
Sal 15.00|Kod incelemesi|Mert inceler, bir düzeltme ister
Çar 11.00|Test|Zeynep doğrular
Per 10.00|Sürüm 2.3.1|Kapatılır, müşteri bilgilendirilir
:::

## 1. Tekrar mı? Önce ara
:::jql
project = ABC AND issuetype = Bug AND (text ~ "ödeme" OR text ~ "tutar") ORDER BY created DESC
:::

Aynısı varsa yeni kayıt açma: var olana yorum ekle, **Vote** ver. Açtıysan **duplicates** bağlantısı kurup Resolution = Duplicate ile kapat.

## 2. Kaydı aç
:::dialog İyi bir hata kaydı
Create Bug
Summary*=Ödeme ekranında çift dokunuşta kart iki kez çekiliyor
Description*=Adımlar: 1) Sepete ürün ekle 2) “Öde”ye hızlıca iki kez dokun. Beklenen: tek çekim. Gerçekleşen: iki çekim. Cihaz: Android 15
Affects version=2.3.0
Component=Ödeme
Attachment=ekran-kaydi.mp4
> Cancel, Create
:::

!dikkat Kart numarası, müşteri adı gibi kişisel bilgileri ekran kaydında karart.

## 3. Önceliklendir (triage)
| | Çok kullanıcı | Az kullanıcı |
| İş duruyor / para kaybı | **Highest** | High |
| Dolaylı yol var | High | Medium |
| Görsel kusur | Low | Lowest |

Para kaybı ve herkesi etkileyebilir: **Highest**. Sprint içindeyse ürün sahibi (Product Owner) karşılığında bir iş çıkarır.

## 4. Çözüm
1. Elif **In Progress**’e alır. Dal: ^ABC-31-cift-cekim^.
2. Kök nedeni yorumla yazar: “Düğme, yanıt gelene kadar etkin kalıyor ve sunucu tekrar eden isteği ayırt etmiyor.”
3. İki düzeltme: düğmeyi kilitle, sunucuda tekil istek anahtarı.
4. **In Review** → Mert test eksikliği görür → **In Progress**’e döner → düzeltilir.

## 5. Doğrulama
Zeynep **aynı adımları**, aynı sürümde dener. Sonra çevresini dener: yavaş internet, uygulamayı kapatıp açma, iade. Sonucu yoruma yazar.

## 6. Kapat ve öğren
1. Statü **Done**, çözüm (Resolution) **Done**, düzeltme sürümü (Fix version) **2.3.1**.
2. Müşteriye bilgi ver, çift çekimleri iade et.
3. “Bunu neden test yakalamadı?” sorusundan bir görev doğar: otomatik test.

:::tree Hatadan geriye kalan
bug ABC-31 Çift çekim
  subtask Düğmeyi kilitle
  subtask Sunucuda tekil istek anahtarı
task Çift dokunuş için otomatik test (relates to ABC-31)
:::

## Yeniden açma mı, yeni kayıt mı?
| Durum | Yapılacak |
| Sürüm çıkmadan hata sürüyor | Aynı kaydı **Reopen** |
| Çıkan sürümde haftalar sonra benzer hata | Yeni hata (Bug) + **relates to** |
`, ['Çift çekim hatasının “görüldüğü” sürüm hangi alana yazılır?', 'Etkilenen sürüm (Affects version): 2.3.0', 'Düzeltme sürümü: 2.3.0', 'Sprint: 2.3.0', 'Etiket (Label): 2.3.0', 'Düzeltme sürümü, düzeltmenin çıktığı 2.3.1’dir.'],
['Aynı hata daha önce açılmışsa ne yapılır?', 'Var olana bilgi eklenir, yeni kayıt Duplicate kapatılır', 'İkisi de açık kalır', 'Eskisi silinir', 'Yeni proje açılır', 'Bilgi tek yerde toplanır ve sayımlar bozulmaz.']);

t('senaryo-sprint', 'Senaryo 3: İki haftalık sprint planlamak', 9, `
**Durum:** Ekip, 1–12 Mart 2027 tarihli Sprint 13’ü planlayacak. Dört kişi; Can iki gün izinli.

## 1. Kapasite (10 dk)
| Kişi | Gün | Not |
| Elif | 10 | |
| Mert | 10 | |
| Can | 8 | 2 gün izin |
| Zeynep | 10 | Test |

Toplam 38/40 kişi-gün = %95. Son üç sprintin ekip hızı (velocity) 35, 36, 38; ortalama 36,3. Kapasiteye göre: 36,3 × 0,95 ≈ **34 puan**.

## 2. Hedef (10 dk)
“Kullanıcı, kayıtlı kartıyla tek dokunuşta ve güvenle ödeme yapabilir.”

Kötü hedef: “ABC-32, ABC-33 ve ABC-31’yı bitirmek.” Bu hedef değil, listedir.

## 3. İşleri seç (40 dk)
:::backlog Sprint 13 taslağı
# ABC Sprint 13 | 1–12 Mart 2027 | Kayıtlı kartla güvenli ödeme
ABC-32 story 8 Elif | Kayıtlı kartla ödeme
ABC-33 story 5 Mert | Taksit seçimi
ABC-31 bug 5 Elif | Çift çekimi önle
ABC-35 story 8 Can | Ödeme sonucu bildirimi
ABC-36 task 3 Zeynep | Ödeme otomatik testleri
ABC-37 task 3 Mert | Banka hata mesajları
# Backlog | | Sığmayanlar
ABC-38 story 5 - | Faturayı e-postayla gönder
:::

Toplam: 8 + 5 + 5 + 8 + 3 + 3 = **32 puan**. 34’lük sınırın altında; 2 puan, beklenmedik işler için pay.

## 4. Her iş için dört kontrol
1. Kabul kriteri yazılı mı?
2. Başka ekibe bağımlı mı? Bağımlıysa tarih aldık mı?
3. Sprintin yarısında bitecek kadar küçük mü? 8’lik işleri bölmeyi dene.
4. Test nasıl yapılacak?

## 5. Başlat
1. Backlog → Sprint 13 → **Start sprint**.
2. Hedefi yaz, süreyi **2 weeks** seç, 1 Mart 09.00 başlat.

## 6. On iş günü
:::line Sprint takvimi
1 Mart Pzt|Planning|Sabah; öğleden sonra iş başlar
2–11 Mart|Daily Scrum|Her gün 15 dk, panonun önünde
8 Mart Pzt|Ara kontrol|Burndown idealin üstündeyse kapsamı konuş
10 Mart Çar|Backlog refinement|Sprint 14 adayları
12 Mart Cum|Review ve Retrospective|Çalışan ürün göster; bir iyileştirme seç
:::

## 7. Günlük takip sorguları
:::jql
sprint in openSprints() AND project = ABC AND statusCategory != Done ORDER BY priority DESC
:::

## 8. Araya acil iş girerse
1. Gerçekten sprint sonunu bekleyemez mi?
2. Bekleyemezse aynı büyüklükte bir işi çıkar.
3. Hedef artık anlamsızsa ürün sahibi (Product Owner) sprinti iptal edebilir.

## 9. Kapat
**Complete sprint**: bitmeyen işler iş listesine mi, sonraki sprinte mi? Otomatik olarak sonrakine atmadan önce hâlâ değerli mi diye sor.

!ornek Sprint 13 sonunda 29 puan biter; ABC-37 kalır. Hedef **tutturulmuştur**. Ekip, 2 puanlık payın banka kesintisine gittiğini görür ve payı 4’e çıkarır.
`, ['Ekip hızı 36,3 ve kapasite %95 ise planlanacak puan yaklaşık kaçtır?', '34', '40', '30', '38', '36,3 × 0,95 ≈ 34,5; aşağı yuvarlamak güvenlidir.'],
['Sprint ortasında acil iş girerse ne yapılır?', 'Benzer büyüklükte iş çıkarılır', 'Herkes fazla mesai yapar', 'Hedef silinir', 'Sprint uzatılır', 'Kapasite sabittir; eklenen iş bir başkasının yerini alır.']);

t('senaryo-gecikenler', 'Senaryo 4: Geciken görevleri JQL ile bulmak', 7, `
**Durum:** Pazartesi 09.00. Deniz, üç projede neyin geciktiğini, neden geciktiğini ve kiminle konuşacağını 10 dakikada öğrenmek istiyor. Sorguları aşağıda canlı çalıştırabilirsin.

## 1. En yalın soru
:::jql
due < startOfDay()
:::

Bitmiş işler de gelir. Geç bitmiş ama bitmiş bir iş, bugün gecikmiş değildir.

## 2. Bitenleri çıkar
:::jql
due < startOfDay() AND resolution is EMPTY
:::

:::result
due < startOfDay() AND resolution is EMPTY ORDER BY due ASC
:::

^now()^ yerine ^startOfDay()^ kullandık: bugün bitmesi gereken iş henüz gecikmemiştir.

## 3. Önemli olanı üste al
:::jql
due < startOfDay() AND resolution is EMPTY ORDER BY priority DESC, due ASC
:::

## 4. Nedenine göre ayır
| Neden | Sorguya ekle | Konuşma |
| Sahibi yok | ^AND assignee is EMPTY^ | Kim alabilir? |
| Hiç başlamamış | ^AND statusCategory = "To Do"^ | Tarih gerçekçi miydi? |
| Başlamış, kıpırdamıyor | ^AND statusCategory = "In Progress" AND updated <= -5d^ | Engel mi var? |
| İlerliyor | ^AND statusCategory = "In Progress" AND updated > -5d^ | Yeni tarih ne? |

## 5. Yaklaşanları da gör
Geciken işi bulmak geç kalmaktır. Bir hafta önceden bak:

:::jql
due >= startOfDay() AND due <= 7d AND resolution is EMPTY AND statusCategory = "To Do"
:::

Bir hafta içinde bitmesi gereken ama **başlanmamış** işler: gelecek haftanın gecikmeleri.

## 6. Tarihi olmayanlar
:::jql
priority >= High AND due is EMPTY AND resolution is EMPTY
:::

Acil ama tarihsiz iş hiçbir gecikme listesinde görünmez. Kör nokta budur.

## 7. Kalıcı hâle getir
1. Sorguyu **Save as**: “ABC · Gecikenler”. Ekiple paylaş.
2. Gösterge paneline (Dashboard) [Filtre Sonuçları (Filter Results)](#filter-results) ekle.
3. Filtreye abonelik aç: hafta içi 08.45.
4. Kişiye uyarı için [gecikme otomasyonunu](#oto-gecikme) kur.

!ornek Deniz ilk pazartesi dokuz geciken iş bulur. Üçünün sahibi yoktur, ikisinin tarihi yanlış girilmiştir, biri bankayı bekliyordur. Yalnızca üçü gerçek gecikmedir. Liste insanları sorgulamak için değil, **engeli bulmak** için kullanılır.

Kendi sürümünü yaz: [JQL Playground](#jql-playground).
`, ['Neden now() yerine startOfDay() kullanıldı?', 'Bugün bitmesi gereken iş gecikmiş sayılmasın diye', 'Daha hızlı olduğu için', 'now() geçersiz olduğu için', 'Saat dilimi olmadığı için', 'Due date saat taşımaz; gün başlangıcıyla karşılaştırmak doğrudur.'],
['“Gelecek haftanın gecikmeleri” hangi işlerdir?', 'Bir hafta içinde bitmesi gereken ama başlanmamışlar', 'Bu hafta bitenler', 'Tarihi olmayanlar', 'Kapalı sprinttekiler', 'Başlanmamış ve tarihi yakın iş en yüksek gecikme riskini taşır.']);

t('senaryo-otomasyon', 'Senaryo 5: Yüksek öncelikli işi yöneticiye bildirmek', 8, `
**Durum:** Geçen ay kritik bir hata altı saat fark edilmedi. Hedef: Highest/High hata açıldığında ya da sonradan yükseldiğinde yönetici **5 dakika içinde** haberdar olsun; ama gereksiz bildirim almasın.

## 1. Gereksinimi netleştir
| Soru | Karar |
| Hangi kayıtlar? | Hata (Bug) ve öncelik High/Highest |
| Ne zaman? | Açıldığında ve öncelik yükseltildiğinde |
| Kime? | “Administrators” rolü |
| Nasıl? | Highest: Slack + e-posta; High: e-posta |
| Kaç kez? | Kayıt başına bir kez |
| Yanıt gelmezse? | 2 saat sonra hatırlat |

## 2. Ana kural
:::rule ABC · Kritik hata bildirimi
T: Field value changed|Priority · Create ve Edit
C: JQL: issuetype = Bug AND priority >= High AND resolution is EMPTY
C: JQL: labels is EMPTY OR labels not in (bildirildi)
C: If: Priority = Highest
 A: Send Slack message|#kritik
A: Send email|Administrators rolü
A: Edit work item|Labels: bildirildi ekle
:::

## 3. Adım adım
1. Space settings → **Automation** → **Create rule**.
2. Tetikleyici (Trigger): **Field value changed** → Priority → Create, Edit.
3. **JQL koşulu** (JQL condition) ekle (ilk koşul). Ekleme ekranında **Validate query** ile sına.
4. İkinci JQL koşulu: etiket kontrolü.
5. **If/else block:** Priority equals Highest → **Send Slack message**.
6. Bloğun **dışına** Send email ekle; iki öncelikte de çalışsın.
7. **Edit work item** → Labels → **Add** “bildirildi”.
8. Adı, açıklaması, sahibi → **Turn on**.

## 4. E-posta
:::smart
Konu: [{{issue.priority.name}}] {{issue.key}} {{issue.summary}}

Bildiren: {{issue.reporter.displayName}}
Atanan: {{issue.assignee.displayName|HENÜZ KİMSE}}
Bileşen: {{issue.components.name|belirtilmemiş}}
Açılış: {{issue.created.format("dd.MM.yyyy HH:mm")}}

Kaydı aç: {{issue.url}}
:::

Konu satırı, telefonda okunduğunda tek başına yeterli olmalıdır.

## 5. Hatırlatma kuralı
:::rule ABC · Sahiplenilmeyen kritik hata
T: Scheduled|Her 1 saatte · JQL aşağıda
A: Send Slack message|#kritik: {{issue.key}} 2 saattir sahipsiz
:::

:::text
project = ABC AND issuetype = Bug AND priority = Highest
AND assignee is EMPTY AND created <= -2h AND resolution is EMPTY
:::

## 6. Test
| Deneme | Beklenen |
| Highest Bug aç | Slack + e-posta |
| High Bug aç | Yalnızca e-posta |
| Medium Bug aç | Hiçbir şey |
| Medium’u High yap | E-posta |
| Aynı kaydı Highest yap | Yeni bildirim yok (etiket var) |
| Highest Story aç | Hiçbir şey |

Her satırdan sonra **Denetim kaydına** (Audit log) bak. Slack denemelerini gerçek kanal yerine deneme kanalında yap.

!dikkat Beşinci satır bir tasarım kararıdır: High’dan Highest’a çıkan işte Slack gitmez. Gitmesini istiyorsan iki ayrı etiket kullan: ^bildirildi-high^ ve ^bildirildi-highest^.

## 7. Ölç
Bir ay sonra iki soru sor:
1. Kritik hatalar kaç dakikada sahiplenildi?
2. Kaç bildirim “gereksizdi”? %20’yi geçiyorsa koşulu daralt.

## Kota hesabı
Kural, JQL ilk koşulda elendiğinde yalnızca birkaç adım harcar. Günde 40 kez öncelik girilen projede en kötü durumda 40 × 8 adım × 30 gün ≈ 9.600 adım; koşullar %95’ini elerse gerçek tüketim bunun yaklaşık üçte birine iner. Koşulun sırası bu yüzden önemlidir.
`, ['Aynı kayıt için ikinci bildirim nasıl engellendi?', 'Etiket eklenip koşulda kontrol edilerek', 'Kural kapatılarak', 'Öncelik düşürülerek', 'Slack kanalı silinerek', '“bildirildi” etiketi kuralın hafızası gibi çalışır.'],
['E-posta eylemi neden If bloğunun dışına kondu?', 'Hem High hem Highest’ta çalışsın diye', 'Daha hızlı gitsin diye', 'Blok içinde e-posta yasak olduğu için', 'Test kolaylaşsın diye', 'Blok içindeki eylem yalnızca o koşulda çalışır.']);
})();
