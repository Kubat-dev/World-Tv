/* ADVANCED · Workflow ve JQL */
(() => {
const { module, topic: t, query: q } = JA;

module({ id: 'workflow', key: 'WFL', level: 3, title: 'Jira İş Akışı (Workflow)', desc: 'Sürecini Jira’nın anlayacağı dile çevir: durumlar, geçişler, kurallar, şemalar. Doğru ve hatalı akış örnekleriyle.' });

t('workflow-nedir', 'İş akışı nedir? (Workflow)', 7, `
İş akışı (Workflow), bir işin **doğumundan kapanışına kadar izleyebileceği yolların haritasıdır**. Kavram sayfasını okuduysan şimdi bir adım ileri gidiyoruz: bir iş akışının parçaları ve iyi tasarlanmış olanı nasıl tanırsın?

:::flow Referans akış: TO DO → IN PROGRESS → IN REVIEW → TESTING → DONE
TO DO, IN PROGRESS, IN REVIEW, TESTING, DONE
1>2 Başla
2>3 İncele
3>4 Onayla
4>5 Geçti
3>2 Değişiklik iste
4>2 Hata bulundu
5>1 Yeniden aç
:::

## Beş parça
| Parça | Görevi | Örnek |
| Statü (Status) | İşin bulunduğu aşama | IN REVIEW |
| Geçiş (Transition) | Aşamalar arası yol | “Onayla” |
| Kural (Rule) | Yolun kuralı | Yalnızca test ekibi kapatabilir |
| Ekran (Screen) | Geçişte açılan form | “Çözüm nedeni seç” |
| Şema (Scheme) | Akışın hangi projede, hangi tipte geçerli olduğu | Bug → Hata akışı |

## İyi bir akışın beş özelliği
1. **Ekibin gerçekte yaptığını** yansıtır, olmasını istediğini değil.
2. 4–7 statüsü vardır.
3. Her statüden bitişe giden en az bir yol bulunur.
4. Geri dönüş yolları vardır: inceleme reddi, test hatası, yeniden açma.
5. Done’a girerken çözüm (Resolution) atanır, çıkarken temizlenir.

## Hatalı örnek 1: çıkmaz sokak
:::flow Hatalı: BLOCKED statüsünden çıkış yok
bad
TO DO, IN PROGRESS, DONE, BLOCKED
1>2
2>3
2>4 Engellendi
:::

İş “BLOCKED”a alındıktan sonra hiçbir düğme görünmez. Çözüm: BLOCKED → IN PROGRESS geçişi.

## Hatalı örnek 2: geri dönüşü olmayan hat
:::flow Hatalı: test başarısız olursa ne olacak?
bad
TO DO, IN PROGRESS, TESTING, DONE
:::

Testten kalan iş için yol yoktur; insanlar işi “TESTING”de bırakır ve sohbetten haberleşir. Çözüm: TESTING → IN PROGRESS.

## Hatalı örnek 3: kişi adı statüsü
:::flow Hatalı: statüler aşama değil, kişi
bad
YENİ, MERT’TE, ELİF’TE, MÜDÜRDE, KAPALI
:::

Mert ayrıldığında akış bozulur. Aşama adı kullan, kişiyi atanan kişi (Assignee) ile göster.

Bu akışları kendin yürütmek ve hatalarını denetletmek için [Workflow Lab](#workflow-lab)’i aç.
`, ['Aşağıdakilerden hangisi iyi bir iş akışının özelliğidir?', 'Her statüden bitişe giden bir yol bulunması', 'En az on beş statü olması', 'Statülerin kişi adı taşıması', 'Geri dönüş yolu olmaması', 'Çıkışı olmayan statüde iş sıkışır.'],
['Testten dönen iş için hangi geçiş gereklidir?', 'TESTING → IN PROGRESS', 'DONE → TESTING', 'TO DO → DONE', 'IN REVIEW → DONE', 'Hata bulunduğunda iş geliştirmeye geri gitmelidir.']);

t('workflow-status', 'Statü nedir? Tasarım gözüyle (Status)', 5, `
Statüyü (Status) kullanıcı gözüyle [kavramlar](#status) modülünde gördün. Tasarlarken üç karar verirsin: **ad**, **kategori**, **gereklilik**.

## 1. Ad: durumu anlat, eylemi değil
| Zayıf | Güçlü | Neden? |
| Test et | TESTING | Statü bir hâldir |
| Onay | WAITING FOR APPROVAL | Kimin beklendiği belli |
| Kontrol 2 | IN REVIEW | Anlamı kendinden |

Geçişler ise **eylem** adı taşır: “Teste gönder”, “Onayla”.

## 2. Kategori: raporların dili
Jira’daki çoğu rapor statü adına değil kategoriye bakar.

- **To Do:** Kimse üzerinde çalışmıyor.
- **In Progress:** Başlandı, bitmedi. Bekleme statüleri de buradadır.
- **Done:** Artık iş kalmadı. İptal edilenler de buradadır.

!dikkat “CANCELLED” statüsünü In Progress kategorisinde bırakmak, iptal edilen işleri sonsuza dek açık gösterir.

## 3. Gereklilik testi
Yeni statü eklemeden önce üç soru sor. Üçüne de “hayır” ise ekleme:

1. İş burada **farklı bir kişinin** harekete geçmesini mi bekliyor?
2. Burada geçen süreyi **ölçmek** istiyor muyuz?
3. Buraya özel bir **kural** var mı?

## Statüler paylaşılır
Şirket yönetimli (Company-managed) tarafta statüler site genelindedir: “In Review”ın adını değiştirmek onu kullanan **bütün iş akışlarını (workflow)** etkiler. Bu yüzden yeniden adlandırmadan önce nerelerde kullanıldığına bak (Settings → Work items → **Statuses**).

## Statü özellikleri (properties)
Bir statüye özellik ekleyerek davranış değiştirilebilir. En bilineni, kapalı işi kilitlemektir: ^jira.issue.editable = false^. Bu statüdeki iş düzenlenemez; yeniden açmak gerekir.

!dc Statü özellikleri Data Center’da klasik editörden, Cloud’da iş akışı editöründe statü seçiliyken eklenir.
`, ['“CANCELLED” statüsü hangi kategoride olmalıdır?', 'Done', 'To Do', 'In Progress', 'Kategorisiz', 'Yapılacak iş kalmamıştır; aksi hâlde açık iş sayılır.']);

t('transition', 'Statü Geçişi (Transition)', 5, `
Geçiş (Transition), iki statü arasındaki **tek yönlü yoldur**. Gidiş ve dönüş iki ayrı geçiştir. Kullanıcı ekranda statü adını değil, çoğu zaman **geçişin adını** görür.

## Geçişin anatomisi
:::line “Testi geçti” geçişi çalışınca sırayla
1|Restrict|Kullanıcı bu geçişi görebilir mi? (Condition)
2|Show a screen|Varsa form açılır, kullanıcı doldurur
3|Validate|Girilen bilgiler geçerli mi? (Validator)
4|Statü değişir|Issue DONE olur
5|Perform actions|Resolution atanır, kişi değişir, bildirim gider (Post function)
:::

## Üç geçiş türü
| Tür | Anlamı | Kullanım |
| Belirli | IN REVIEW → TESTING | Kurallı süreç |
| **Any status** (global) | Her statüden buraya | “İptal et”, “Engellendi” |
| Kendine dönen | TESTING → TESTING | Statü değişmeden form açma, bildirim gönderme |

!dikkat Global geçiş pratiktir ama kuralları deler. “Any → DONE” koyarsan inceleme ve test zorunlu olmaktan çıkar. Yalnızca CANCELLED ve ON HOLD gibi yan durumlar için kullan.

## İyi geçiş adı
| Statü adı gibi | Eylem gibi |
| In Progress | Çalışmaya başla |
| In Review | İncelemeye gönder |
| Done | Testi geçti, kapat |

## Kaç geçiş?
Beş statüde her yöne geçiş 20 yol demektir; kullanıcı her seferinde dört seçenek görür. Gerçek süreçte genelde 6–9 yol vardır.

!ornek ABC ekibinde testten sonra üç düğme görünür: “Testi geçti”, “Hata bulundu”, “İptal et”. Zeynep ne yapacağını düşünmez; düğmeler süreci ona anlatır.
`, ['Hangi geçiş için “Any status” (global) uygundur?', 'İptal et → CANCELLED', 'Testi geçti → DONE', 'Onayla → TESTING', 'İncelemeye gönder → IN REVIEW', 'Ana yolda global geçiş kuralları atlatır; yan durumlar için uygundur.']);

t('workflow-scheme', 'İş Akışı Şeması (Workflow Scheme)', 5, `
İş akışı (Workflow) tek başına hiçbir projede çalışmaz. **İş akışı şeması** (Workflow Scheme), “bu projede **hangi iş tipi hangi akışı** izleyecek?” sorusunu cevaplayan eşleme tablosudur.

:::tree Bir şema, üç akış
ABC ve XYZ projeleri
  Workflow Scheme: **Yazılım Ekipleri Şeması**
    story Story, Task → Geliştirme akışı
    bug Bug → Hata akışı
    epic Epic → Basit akış
    Diğer bütün tipler → Geliştirme akışı (varsayılan)
:::

## Kurallar
- Bir projenin **tek** iş akışı şeması vardır.
- Bir şema **birden çok** projede kullanılabilir.
- Bir iş akışı birden çok şemada yer alabilir.

## Şema oluşturma (Jira yöneticisi)
1. Settings → **Work items** → **Workflow schemes**.
2. **Add/Create workflow scheme**, ad ver.
3. **Add workflow** ile akışı seç, hangi iş tiplerine uygulanacağını işaretle.
4. Kaydet.

## Projeye bağlama
1. Space settings → **Workflows** → **Switch scheme** (ya da … → Use a different scheme).
2. Yeni şemayı seç.
3. Eski statülerdeki işler için **eşleme tablosunu** doldur: “READY” → “TO DO” gibi.
4. Onayla. Kayıtlar arka planda taşınır; büyük projede sakin bir saatte yap.

!dikkat Eşleme ekranını “hepsi TO DO olsun” diye geçme. Kapanmış bir iş yeniden açılmış görünür ve raporlar bozulur. Önce statü başına kaç kayıt olduğunu sorgula.

## Ekip yönetimli projede (Team-managed) durum
Şema yoktur. Her iş tipinin akışı projenin içindedir: Space settings → Work types → tip → **Edit workflow**. Kaydederken aynı akışın başka tiplere de uygulanıp uygulanmayacağı sorulur.
`, ['İş akışı şeması neyi belirler?', 'Hangi iş tipinin hangi iş akışını kullanacağını', 'Kimin giriş yapacağını', 'Gösterge paneli (Dashboard) düzenini', 'Sprint süresini', 'Şema, tip ile akış arasındaki eşlemedir.'],
['Bir projenin kaç iş akışı şeması olabilir?', 'Bir', 'İki', 'Her tip için bir', 'Sınırsız', 'Tek şema vardır ama içinde tip başına farklı akış bulunabilir.']);

t('status-scheme', 'Statü Şeması ve yönetimi (Status Scheme)', 4, `
Jira’da menüde **“Status Scheme” adlı ayrı bir yapılandırma yoktur**. Bu terimi eğitimlerde veya danışman belgelerinde görürsen kastedilen üç şeyden biridir. Hangisi olduğunu bilmek, olmayan bir menüyü aramaktan kurtarır.

| Kastedilen | Gerçek yeri |
| Projenin kullandığı statü kümesi | İş akışı şemasındaki (Workflow scheme) akışların statülerinin toplamı |
| Sitedeki bütün statüler | Settings → Work items → **Statuses** |
| Statülerin panodaki dizilişi | Board settings → **Columns** |

## Statü listesi nasıl oluşur?
:::tree Proje statülerinin kaynağı
ABC projesinin statü listesi
  Geliştirme akışı: TO DO, IN PROGRESS, IN REVIEW, TESTING, DONE
  Hata akışı: OPEN, IN PROGRESS, TESTING, CLOSED
  Birleşik: **7 farklı statü**
:::

Panoda bu yedi statünün hepsi kolonlara eşlenmelidir; OPEN ile TO DO aynı kolona girebilir.

## Statü sözlüğünü temiz tutma
Siteler büyüdükçe “Review”, “In Review”, “Code Review”, “Reviewing” yan yana birikir. Yılda iki kez:

1. Settings → Work items → **Statuses** listesini aç.
2. Hiçbir akışta kullanılmayanları sil (Jira yalnızca kullanılmayanı sildirir).
3. Aynı anlama gelenleri belirle, hedef adı seç.
4. İş akışlarında (Workflow) statüyü değiştir; yayımlarken eskisini yenisine **eşle**.
5. Kaydedilmiş filtre ve otomasyonlarda eski adı ara.

!ipucu Yeni statü isteyenlere açık bir liste göster: “Önce bunlardan biri işini görüyor mu?” Çoğu istek bu soruda kapanır.

!not Ekip yönetimli (Team-managed) projelerin statüleri projeye özeldir; aynı adı taşısalar da site genelindeki statüden ayrı kayıtlardır. JQL’de ^status = "In Review"^ yazınca ada göre hepsi gelir.
`, ['Jira’da sitedeki bütün statüler nereden görülür?', 'Settings → Work items → Statuses', '“Status Scheme” menüsü', 'Profil ayarları', 'Gösterge paneli (Dashboard)', '“Status Scheme” adında ayrı bir menü bulunmaz.']);

t('conditions', 'Geçiş Koşulları (Transition Conditions)', 6, `
Koşul (Condition), bir geçişin **görünüp görünmeyeceğini** belirler. Sağlanmıyorsa düğme hiç çıkmaz. Kullanıcı hata almaz; seçeneği görmez.

!degisti Cloud’un yeni iş akışı (workflow) editöründe bu kuralların adı **Restrict transition** grubudur. Klasik editör 2026’da kapatıldı; var olan kurallar çalışmaya devam eder, yalnızca adları değişti.

## Klasik ve yeni adlar
| Klasik koşul | Yeni editörde |
| Only Assignee, Only Reporter, User Is In Group, User Is In Project Role, Permission | **Restrict who can move a work item** |
| Value Field | Alan değerine göre kısıtlama |
| Subtask Blocking | Alt görevlerin durumuna göre kısıtlama |
| Separation of Duties | Önceki adımı yapan kişinin bu adımı yapamaması |

## Örnek: yalnızca test ekibi kapatabilsin
1. İş akışını düzenlemeye aç, **Testi geçti** geçişine tıkla.
2. **Rules → Add rule** seç.
3. **Restrict who can move a work item**’ı seç.
4. Rol: **Testers**. Kaydet.
5. **Update workflow** ile yayımla.

Artık Elif’in ekranında “Testi geçti” düğmesi yoktur; Zeynep’te vardır.

## Birden çok koşul
Klasik editörde koşullar **ALL (hepsi)** veya **ANY (herhangi biri)** gruplarıyla birleşir. “Testers rolünde **veya** proje yöneticisi” gibi ifadeler için ANY kullanılır. Yeni editörde aynı kural içinde birden çok rol/kişi seçilebilir.

## Koşul mı, doğrulayıcı (Validator) mı?
| Soru | Kural |
| Bu kişi bu düğmeyi **hiç görmemeli mi**? | Koşul (Condition) |
| Görsün ama eksikse **uyarı mı alsın**? | Doğrulayıcı (Validator) |

!dikkat Gizli düğme sessizdir; kullanıcı neden ilerleyemediğini anlamaz. Kişiye ve role bağlı kısıtlarda koşul, “eksik bilgi” durumlarında mesaj veren doğrulayıcı kullan.
`, ['Koşul sağlanmadığında kullanıcı ne görür?', 'Geçiş düğmesi hiç görünmez', 'Kırmızı hata mesajı', 'Form açılır', 'İş kaydı (Issue) silinir', 'Koşul, geçişi gizler. Mesaj göstermek için doğrulayıcı gerekir.'],
['“Yalnızca test ekibi kapatabilsin” için yeni editörde hangi kural seçilir?', 'Restrict who can move a work item', 'Validate a field', 'Show a screen', 'Trigger a webhook', 'Kişi, rol ve grup koşulları bu tek kuralda toplandı.']);

t('validators', 'Doğrulayıcılar (Validators)', 5, `
Doğrulayıcı (Validator), kullanıcı geçişe bastıktan **sonra**, statü değişmeden **önce** çalışır. Şart sağlanmıyorsa geçiş iptal olur, kullanıcıya mesaj gösterilir ve sonraki işlemler (post function) hiç çalışmaz.

!degisti Yeni editörde grup adı **Validate details**’tir. Örneğin eski “Field Required Validator” artık **Validate a field** kuralıdır.

## Ne doğrulanabilir?
| Kontrol | Örnek |
| Alan dolu mu? | Kapatırken “Kök neden” zorunlu |
| Değer uygun mu? | Tutar 0’dan büyük |
| Tarih karşılaştırması | Bitiş, başlangıçtan sonra |
| Biçim (regex) | Fatura no ^FT-\\d{6}^ |
| Yetki | Kullanıcının belirli izni var mı? |
| Önceki statü | İş daha önce “IN REVIEW”dan geçmiş mi? |

## Örnek: kök neden yazılmadan hata kapanmasın
1. Hata (Bug) akışında **Kapat** geçişini seç.
2. **Show a screen** kuralıyla “Kök neden” alanını içeren ekranı bağla.
3. **Validate a field** kuralı ekle: alan **Kök neden**, koşul “dolu olmalı”.
4. Anlaşılır mesaj yaz: “Hata kapatılırken kök neden girilmelidir.”
5. İş akışını (Workflow) yayımla.

:::dialog Doğrulama başarısız: kullanıcı ne yapacağını bilir
Close bug
Kök neden*=(boş) Hata kapatılırken kök neden girilmelidir
Resolution*=Done
> Cancel, Close
:::

## En sık hata: alan ekranda yok
Doğrulayıcı bir alanı zorunlu kılar ama geçişte ekran açılmıyorsa, kullanıcı alanı nerede dolduracağını bilemez. **Zorunlu alan her zaman geçiş ekranında bulunmalı.**

!dikkat Panoda sürükleme, otomasyon ve API ile yapılan geçişler de doğrulayıcıya takılır. Otomasyon kuralının denetim kaydında (Audit log) “transition failed” veriyorsa ilk bakılacak yer burasıdır.

!ipucu Her alana zorunluluk koyma. İnsanlar engeli aşmak için “-” yazar; veri olmamasından kötüsü, yanlış veridir.
`, ['Doğrulayıcı başarısız olursa geçiş sonrası işlemler (post function) ne olur?', 'Çalışmaz', 'Yine çalışır', 'İki kez çalışır', 'Ertesi gün çalışır', 'Geçiş iptal edildiği için sonraki işlemler tetiklenmez.'],
['Zorunlu kılınan alan için ayrıca ne gerekir?', 'Alanın geçiş ekranında bulunması', 'Yeni bir proje', 'Alanın gizlenmesi', 'Bir büyük iş (Epic)', 'Kullanıcı alanı dolduracağı bir form görmelidir.']);

t('post-functions', 'Geçiş Sonrası İşlemler (Post Functions)', 6, `
Geçiş sonrası işlem (Post function), geçiş **başarıyla tamamlandığında** Jira’nın kendiliğinden yaptığı iştir: alan doldurmak, kişi değiştirmek, dış sisteme haber vermek.

!degisti Yeni editörde grubun adı **Perform actions**’tır. “Update Issue Field” ve “Clear Field Value” artık **Update a work item field**; “Trigger a Webhook” adı benzer biçimde sürer.

## Sık kullanılanlar
| İşlem | Kullanım |
| Alan güncelle | DONE’a geçerken **Resolution = Done** |
| Alan temizle | Yeniden açarken çözümü (Resolution) boşalt |
| Kişi ata | İncelemeye geçince bildiren kişiye (Reporter) veya lidere ata |
| Webhook tetikle | Dağıtım sistemine haber ver |
| Alan kopyala | Üst işteki değeri alt göreve taşı |

## En önemli iki geçiş sonrası işlem
:::flow Çözümün doğru yönetimi
IN PROGRESS, DONE
1>2 Resolution = Done
2>1 Resolution temizle
:::

1. Done’a giren **her** geçişi seç → Add rule → **Update a work item field** → Resolution → Done.
2. Done’dan çıkan **her** geçişi seç → aynı kural → Resolution → boş (None/Clear).
3. İş akışını (Workflow) yayımla.
4. Var olan kayıtları denetle:

:::jql
statusCategory = Done AND resolution is EMPTY
:::

Bu sorgu sonuç veriyorsa kural eklenmeden önce kapanmış işler var demektir. Toplu **Geçiş** (Transition) ile (ekranında çözüm olan bir geçişle) düzelt.

## İş akışı mu, otomasyon (Automation) mı?
| | Geçiş sonrası işlem (Post function) | Otomasyon (Automation) |
| Nerede tanımlı? | İş akışı içinde | Kural motorunda |
| Ne zaman? | Yalnızca geçişte | Her olayda, zamanlı da |
| İlişkili kayıtlar | Sınırlı | Üst iş (Parent), alt görev (subtask), linked |
| Kullanım kotası | Yok | Adım kotasına sayılır |
| Hata kaydı | Sınırlı | Ayrıntılı denetim kaydı (Audit log) |

Geçişin ayrılmaz parçasıysa (çözüm gibi) geçiş sonrası işlem; duruma göre değişen iş kuralıysa [Otomasyon](#automation-nedir).

!dikkat Klasik editörde sistemin kendi geçiş sonrası işlemleri (statü değiştir, geçmişe yaz, yeniden indeksle, olay yayınla) vardır ve sıraları önemlidir. Kendi işlemini “Re-index” satırından **önceye** koy; yoksa arama eski değeri gösterir.
`, ['DONE’dan geri dönen geçişte hangi işlem yapılmalıdır?', 'Çözüm temizlenmeli', 'Resolution = Done atanmalı', 'İş kaydı (Issue) silinmeli', 'Sprint kapatılmalı', 'Yoksa üzerinde çalışılan iş çözülmüş görünür.'],
['Belirli bir saatte çalışması gereken kural nereye kurulur?', 'Otomasyon (Automation)', 'Geçiş sonrası işlem (Post function)', 'Doğrulayıcı (Validator)', 'Koşul (Condition)', 'Geçiş sonrası işlem yalnızca geçiş anında çalışır.']);

t('workflow-resolution', 'Çözüm alanı yönetimi (Resolution)', 5, `
İş akışı (Workflow) tasarımında en çok atlanan ve raporları en çok bozan konudur. Kavram için [Çözüm (Resolution)](#resolution), uygulama için bu sayfa.

## Sorun nasıl oluşur?
:::flow Hatalı: DONE’a çözüm atamadan giriliyor
bad
TO DO, IN PROGRESS, DONE
:::

Ekip işi DONE yapar, pano doğru görünür. Ama çözüm boş kaldığı için:

- ^resolution is EMPTY^ filtreleri işi **açık** sayar.
- Created vs Resolved grafiğinde çözülen çizgisi yükselmez.
- Average Age raporu biten işi yaşlandırmaya devam eder.
- Anahtarın üstü çizilmez.

## Değer listesini tasarlama
Settings → Work items → **Resolutions**. Az ve ayırt edici tut:

| Değer | Ne zaman? |
| Done | İstenen yapıldı |
| Won’t Do | Yapılmamasına karar verildi |
| Duplicate | Başka kayıtta izleniyor |
| Cannot Reproduce | Hata yeniden üretilemedi |

!dikkat **“Unresolved” ya da “None” adında bir değer ekleme.** Jira’ya göre herhangi bir değer çözülmüş demektir; listeden “Unresolved” seçilen iş kapanmış sayılır.

## İki yaklaşım
1. **Otomatik:** Tek Done yolu varsa kural Resolution = Done atar. Kullanıcı hiçbir şey görmez. Hızlıdır.
2. **Sorarak:** “Kapat” geçişine çözüm alanı olan ekran bağlanır. İptal, tekrar gibi nedenler ayrışır. Hata projelerinde tercih edilir.

İkisi birlikte de olur: “Testi geçti” otomatik Done, “İptal et” ise nedeni sorar.

## Sağlık kontrolü
| Sorgu | Beklenen |
| ^statusCategory = Done AND resolution is EMPTY^ | 0 |
| ^statusCategory != Done AND resolution is not EMPTY^ | 0 |

İkisini bir “Jira sağlık” gösterge paneline (dashboard) koy; sıfırdan farklıysa akışta bir geçiş unutulmuş demektir.
`, ['“statusCategory != Done AND resolution is not EMPTY” sonucu doluysa ne anlama gelir?', 'Yeniden açılan işlerde çözüm temizlenmiyor', 'Her şey yolunda', 'Sprint kapanmamış', 'Kullanıcı eksik', 'Açık görünen işte çözüm değeri kalmıştır.'],
['“Unresolved” adlı bir çözüm değeri eklemek neden hatadır?', 'Seçilen her değer işi çözülmüş sayar', 'İngilizce olduğu için', 'Çok uzun olduğu için', 'Jira izin vermediği için', 'Çözülmemişlik alanın boş olmasıdır, bir değer değildir.']);

t('workflow-olusturma', 'İş akışı oluşturma (Create workflow)', 7, `
Editörü açmadan önce **kâğıt üzerinde** çiz. En iyi iş akışları (workflow) beyaz tahtada, ekiple birlikte doğar.

## 1. Tasarla (30 dakika, ekiple)
1. Son biten beş gerçek işi seç. Hangi ellerden geçtiler?
2. Ortak aşamaları yaz. Bunlar statülerin.
3. Aşamalar arası eylemleri yaz. Bunlar geçişlerin.
4. Sor: “Ne ters gidebilir?” Geri dönüşler buradan çıkar.
5. Gerçekten zorunlu olan kuralları (en çok 2–3) belirle.

## 2. Oluştur: şirket yönetimli proje (company-managed)
1. Settings → **Work items** → **Workflows** → **Create workflow**.
2. Ad ver: “ABC · Geliştirme akışı v1”.
3. **Statü** (Status) ekle, kategorisini seç. Var olan statüyü kullanabiliyorsan yenisini açma.
4. **Geçiş** (Transition) ekle: nereden, nereye, ad.
5. Geçişlere kuralları ekle: Restrict, Validate, Perform actions, Show a screen.
6. Kaydet; ardından bir [iş akışı şeması (workflow scheme)](#workflow-scheme) içine koyup projeye bağla.

## 2. Oluştur: ekip yönetimli proje (team-managed)
1. Space settings → **Work types** → tipi seç → **Edit workflow**.
2. Üst çubuktan **Statü** (Status), **Geçiş** (Transition), **Kural** (Rule) ekle.
3. **Update workflow** ile yayımla.

## 3. Dene
Canlı projeye bağlamadan önce bir deneme projesinde şu listeyi işaretle:

| Test | Beklenen |
| Baştan sona düz yol | Her adım ilerliyor |
| Reddetme ve geri dönüş | Doğru statüye dönüyor |
| Yetkisiz kullanıcı | Kısıtlı düğmeyi görmüyor |
| Eksik alanla kapatma | Anlaşılır uyarı |
| Kapat ve yeniden aç | Çözüm (Resolution) atanıp temizleniyor |
| Panoda sürükleme | Her statü bir kolonda |

!ornek ABC ekibinin taslağında “DEPLOYED” statüsü vardı. Gereklilik testinde kimse orada beklemiyor ve ölçmüyordu; statü yerine düzeltme sürümü (Fix version) yeterli görüldü. Yedi statü beşe indi.

Taslağını hızlıca çizip denetletmek için [Workflow Lab](#workflow-lab)’i kullan.
`, ['İş akışı tasarımında ilk adım nedir?', 'Ekibin gerçek iş adımlarını çıkarmak', 'Editörde on statü açmak', 'Bütün alanları zorunlu kılmak', 'Gösterge paneli (Dashboard) hazırlamak', 'Akış gerçek çalışmayı yansıtmalıdır; araç sonra gelir.']);

t('workflow-duzenleme', 'İş akışı düzenleme (Edit workflow)', 5, `
Yaşayan bir akışı değiştirmek, trafiğe açık yolda çalışmaya benzer. Değişikliğin kendisi kolay, **üzerindeki kayıtlar** zordur.

## Başlamadan üç soru
1. Bu iş akışını (workflow) **kaç proje** kullanıyor? (iş akışı listesinde yazar.)
2. Silinecek statüde **kaç iş** var?
3. Statü adını kullanan filtre, pano, otomasyon hangileri?

## Güvenli düzenleme
1. Settings → Work items → **Workflows** listesinde akışı bul.
2. Yalnızca bir proje değişecekse **Copy** ile kopyala, kopyayı düzenle.
3. Editörde değişikliği yap. Yayımlanana kadar kullanıcılar eski akışı görür.
4. Silinen statü varsa kayıtların gideceği statüyü seç.
5. Yayımla, pano kolon eşlemesini güncelle.

## Değişiklik türüne göre risk
| Değişiklik | Risk | Not |
| Geçiş adı değiştirme | Düşük | Otomasyonda ada dayanan kural olabilir |
| Yeni statü ekleme | Düşük | Panoda kolona eşle |
| Yeni zorunlu alan | Orta | Otomasyon ve API geçişleri takılabilir |
| Statü silme | Yüksek | Kayıtlar ve filtreler etkilenir |
| Statü adını değiştirme | Yüksek | Bütün iş akışlarında değişir |

## Diyagram ve metin görünümü
Klasik ekranda **Diagram** ve **Text** görünümü vardı; kuralları topluca okumak için metin kullanılırdı. Yeni editörde tek görsel editör bulunur; statü veya geçiş seçildiğinde kurallar yan panelde listelenir.

!dikkat Yöneticinin iyi niyetli “küçük düzeltmesi” en sık kesinti nedenidir. Değişikliği cuma akşamı değil, ekip iş başındayken ve haber vererek yap.

!dc Data Center’da etkin iş akışı düzenlenince bir **draft** oluşur; **Publish Draft** derken eski sürümün yedeğini saklama seçeneği sunulur. “Yes, save a backup” seç. Etkin akışta statü silmek kısıtlıdır: kopyala, düzenle, şemayı değiştir.
`, ['Ortak bir iş akışı yalnızca tek projede değişecekse ne yapılır?', 'Kopyalanıp kopya düzenlenir', 'Doğrudan düzenlenir', 'Proje silinir', 'Statü adı değiştirilir', 'Doğrudan düzenleme bütün projeleri etkiler.']);

t('workflow-yayinlama', 'İş akışı yayınlama (Publish workflow)', 4, `
Editörde yaptığın değişiklik, yayımlanana kadar taslaktır. Yayımlama düğmesi yeni editörde **Update workflow**, klasik ekranda **Publish**’tir.

## Yayımlama adımları
1. Editörde son bir kez bütün yolları gözden geçir.
2. **Update workflow** (veya Publish) düğmesine bas.
3. Etkilenen proje ve iş tipi listesini oku.
4. Kaldırılan statüler için eşleme yap.
5. Onayla; kayıtlar arka planda güncellenir.

:::dialog Statü eşleme
Update workflow
Affected=2 proje, 3 issue tipi
CODE REVIEW (14 iş) →*=IN REVIEW
READY (6 iş) →*=TO DO
> Cancel, Update
:::

## Yayın sonrası 10 dakikalık kontrol
1. Panoda **Unmapped statuses** boş mu?
2. Bir deneme işi baştan sona ilerliyor mu?
3. Otomasyon denetim kaydında (Audit log) yeni hata var mı?
4. Kayıtlı filtreler eski statü adını kullanıyor mu?
5. Sağlık sorguları sıfır mı? ([Çözüm yönetimi](#workflow-resolution))

## Ekibe duyuru şablonu
:::text
Ne değişti: “CODE REVIEW” ve “IN REVIEW” tek statüde birleşti.
Neden: Aynı iş iki ayrı kolonda görünüyordu.
Ne yapmalısın: Hiçbir şey. Açık kartlar taşındı.
Sorun olursa: #jira-destek
:::

## Geri alma
Cloud’da tek tuşla geri alma yoktur. Bu yüzden büyük değişiklikten önce iş akışını (workflow) **kopyala** ve kopyanın adına tarih ekle: “Geliştirme akışı, yedek 2027-03-05”. Sorunda şemayı yedeğe döndürürsün.

!ipucu Premium planda önce **deneme ortamı** (sandbox) üzerinde yayımla; statü eşlemesinin kayıtlara etkisini gerçek veriyle görürsün.
`, ['Yayımlamadan sonra ilk bakılacak yer neresidir?', 'Panodaki Unmapped statuses alanı', 'Profil ayarları', 'Lisans sayfası', 'Kart renkleri', 'Yeni statü eşlenmemişse kartlar panodan kaybolmuş görünür.']);

t('workflow-issue-type', 'İş akışı ile iş tipi ilişkisi (Workflow / Issue Type)', 5, `
Farklı iş türleri farklı yollar izler. Hata yeniden üretilmeli, satın alma onaylanmalı, toplantı ise yalnızca yapılmalıdır. Hepsini aynı akışa zorlamak ya herkesi yorar ya kuralları gevşetir.

## Aynı projede üç akış
:::flow Hikâye (Story) ve görev (Task): geliştirme akışı
TO DO, IN PROGRESS, IN REVIEW, TESTING, DONE
3>2
4>2
:::

:::flow Hata (Bug): önce doğrulama, sonda kapanış nedeni
OPEN, CONFIRMED, IN PROGRESS, TESTING, CLOSED
4>3 Tekrarlıyor
1>5 Duplicate
:::

:::flow Büyük iş (Epic): basit akış, ayrıntı altındaki işlerde
TO DO, IN PROGRESS, DONE
:::

## Ayırmalı mı, birleştirmeli mi?
| Soru | Evet ise |
| Farklı kişiler mi onaylıyor? | Ayrı akış |
| Zorunlu bilgiler farklı mı? | Ayrı akış ya da aynı akışta koşullu ekran |
| Yalnızca adları mı farklı? | Tek akış |
| Aynı panoda birlikte mi izleniyor? | Statüleri mümkün olduğunca ortak tut |

## Tip değiştirince ne olur?
Görevi hataya çevirdiğinde yeni tipin akışında bulunduğu statü yoksa Jira **yeni statü sorar**. “IN REVIEW”daki bir görev, hata akışında bu statü olmadığı için IN PROGRESS’e eşlenebilir.

## Uygulama: Hataya ayrı akış verme (company-managed)
1. “Hata akışı”nı oluştur.
2. Projenin iş akışı şemasını (workflow scheme) aç.
3. **Add workflow** → Hata akışı → **Bug** tipini işaretle.
4. Yayımla ve eski statüleri eşle.
5. OPEN ve CONFIRMED’ı panoda **To Do** kolonuna, CLOSED’ı **Done** kolonuna ekle.

!ornek ABC ekibinde hatalar ayrı akışa alınınca “CONFIRMED” statüsü yararını gösterir: gelen hataların dörtte biri doğrulanamadan kapanır ve geliştiricinin sırasına hiç girmez.
`, ['İş tipini değiştirdiğinde Jira neden yeni statü sorabilir?', 'Yeni tipin akışında mevcut statü bulunmayabilir', 'Lisans gerektiği için', 'Özet değiştiği için', 'Her zaman sorar', 'Her tip farklı iş akışı (workflow) kullanabilir; statü eşlenmelidir.']);

/* ------------------------------------------------------------------ */
module({ id: 'jql', key: 'JQL', level: 3, title: 'Sorgu Dili (JQL)', desc: 'Tek koşuldan geçmiş sorgularına. Her sayfadaki sonuç, örnek veri üzerinde o anda çalıştırılır; sorguyu Playground’da değiştirebilirsin.' });

t('jql-nedir', 'JQL nedir ve nasıl kullanılır? (Jira Query Language)', 8, `
**JQL (Jira Query Language)**, Jira’ya “bana şu koşullara uyan iş kayıtlarını (issue) getir” demenin yoludur. SQL’e benzer ama yalnızca **okur**; veri değiştirmez. Yani deneyerek öğrenmek güvenlidir.

## Bir sorgunun yapısı
:::jql
assignee = currentUser() AND priority >= High ORDER BY due ASC
:::

| Parça | Örnekte | Görevi |
| Alan (field) | ^assignee^, ^priority^ | Neye bakılacak? |
| Operatör | ^=^, ^>=^ | Nasıl karşılaştırılacak? |
| Değer | ^High^ | Neyle? |
| Fonksiyon | ^currentUser()^ | Çalışma anında hesaplanan değer |
| Anahtar kelime | ^AND^, ^ORDER BY^ | Bağlama ve sıralama |

## Nerede yazılır?
1. Yan menü → **Filters** → **Search work items** (ya da “View all work items”).
2. Sağ üstte **Basic / JQL** geçişinden **JQL**’i seç.
3. Yaz; Jira alan ve değer önerir. **Enter** ile çalıştır.
4. **Save filter** ile adlandırıp kaydet.

Aynı dil; pano filtresi, hızlı filtre (quick filter), bilgi kutusu (gadget), otomasyon koşulu ve REST API’de de kullanılır. Bir kez öğren, her yerde işle.

## Operatörler bir bakışta
| Operatör | Anlam | Örnek |
| ^=  !=^ | Eşit, eşit değil | ^status = Done^ |
| ^>  >=  <  <=^ | Karşılaştırma (tarih, sayı, öncelik, sürüm) | ^created >= -7d^ |
| ^~  !~^ | Metin içerir, içermez | ^summary ~ "ödeme"^ |
| ^IN, NOT IN^ | Listede, listede değil | ^project in (ABC, XYZ)^ |
| ^IS EMPTY^ | Boş | ^assignee is EMPTY^ |
| ^WAS, CHANGED^ | Geçmişte | ^status WAS "In Review"^ |

## Üç yazım kuralı
1. **Boşluk varsa tırnak:** ^status = "In Progress"^
2. **Büyük-küçük harf önemsizdir:** ^and^ ile ^AND^ aynıdır; okunurluk için büyük yazılır.
3. **Değer sitede var olmalı:** Olmayan statü veya proje hata verir.

## Filtreyi kaydetme ve paylaşma
1. Sorguyu çalıştır → **Save filter** → ad ver: “ABC · Geciken işler”.
2. Filtre ayrıntılarında **Edit permissions**: Viewers ve Editors ekle. Varsayılan özeldir.
3. **Email subscription** ile sonucu her sabah e-postayla alabilirsin.

!degisti Cloud’da “project” alanının arayüz adı Space olsa da JQL’de ^project^ çalışmaya devam eder. Atlassian bir ^space^ eş adı duyurdu; Playground ikisini de kabul eder, gerçek sitende otomatik tamamlamanın önerdiğini kullan.
`, ['JQL ile hangisi yapılamaz?', 'İş kayıtlarının önceliğini değiştirmek', 'İş kaydı aramak', 'Sonuçları sıralamak', 'Pano filtresi tanımlamak', 'JQL yalnızca okur. Değişiklik için Bulk change veya otomasyon gerekir.'],
['status = In Progress neden hata verir?', 'Boşluk içeren değer tırnak ister', 'Statü (status) alanı yoktur', 'Büyük harf kullanılmıştır', 'ORDER BY eksiktir', 'Doğrusu: status = "In Progress".']);

q('jql-project', 'Projeye göre: project = ABC', 'project = ABC', {
aciklama: 'Yalnızca **ABC** projesindeki iş kayıtlarını (issue) getirir. Değer olarak proje anahtarı, adı veya kimliği yazılabilir; anahtar en güvenlisidir, çünkü ad değişebilir.',
amac: 'Hemen her sorgunun ilk koşuludur. Kapsamı daraltır, hem okunur hem hızlı sorgu sağlar.',
ornek: '| Sorgu | Anlamı |\n| ^project = ABC^ | ABC’nin bütün kayıtları |\n| ^project = ABC AND statusCategory != Done^ | ABC’nin açık işleri |\n| ^project != ABC^ | ABC dışındaki her şey |',
sonuc: 'Projenin büyük işten (Epic) alt göreve **bütün tipleri**, açık ve kapalı bütün kayıtları gelir. Varsayılan sıralama yeniden eskiyedir.',
senaryo: 'Yeni katılan Can projeyi tanımak ister. Önce ^project = ABC AND issuetype = Epic^ ile büyük hedefleri, sonra ^project = ABC AND updated >= -7d^ ile son hafta konuşulanları okur. On dakikada bağlam edinir.\n\n!dikkat Görmeye iznin olmayan projeyi yazarsan Jira “değer yok” der. Anahtar doğruysa sorun yetkidir.' },
['Proje adı yerine anahtarı kullanmak neden daha güvenlidir?', 'Ad değişse de sorgu çalışmaya devam eder', 'Daha renkli görünür', 'Ad yazılamaz', 'Anahtar herkese açıktır', 'Kaydedilmiş filtrelerde anahtar daha kalıcıdır.']);

q('jql-assignee', 'Bana atananlar: assignee = currentUser()', 'assignee = currentUser()', {
aciklama: '^currentUser()^, sorguyu **o anda çalıştıran kişidir**. Aynı filtreyi Elif açınca Elif’in, Mert açınca Mert’in işleri gelir. (Playground’da oturum açan kişi Elif’tir.)',
amac: 'Kişisel iş listesi ve herkesin kullanabileceği **tek bir ortak filtre** hazırlamak.',
ornek: '| Sorgu | Anlamı |\n| ^assignee = currentUser() AND resolution is EMPTY^ | Açık işlerim |\n| ^reporter = currentUser()^ | Benim açtıklarım |\n| ^assignee != currentUser()^ | Başkalarına atanmış işler (sahipsizler gelmez) |',
sonuc: 'Kapalı olanlar dahil sana atanmış her kayıt. Gün planı için ^resolution is EMPTY^ eklenmelidir.',
senaryo: 'Takım lideri gösterge paneline (dashboard) “Açık işlerim” bilgi kutusunu (gadget) koyar. Filtrede ad değil ^currentUser()^ olduğu için sekiz kişi aynı gösterge panelinde kendi listesini görür; sekiz ayrı filtre gerekmez.' },
['Ekipte herkesin kendi işini gördüğü ortak filtre için ne kullanılır?', 'currentUser()', 'Kişi adı', 'membersOf()', 'Etiketler (labels)', 'Fonksiyon, sorguyu açan kişiye göre hesaplanır.']);

q('jql-status', 'Statüye göre: status = "In Progress"', 'status = "In Progress"', {
aciklama: 'Şu anda tam olarak **In Progress** statüsünde duran kayıtları getirir. Ad boşluk içerdiği için tırnak zorunludur.',
amac: 'Belirli bir aşamadaki işleri görmek: kaç iş açık, kim üzerinde, ne kadardır orada?',
ornek: '| Sorgu | Anlamı |\n| ^status in ("In Review", Testing)^ | İki aşamadaki işler |\n| ^status != Done^ | Done dışındaki bütün statüler |\n| ^statusCategory = "In Progress"^ | Kategorisi In Progress olan her statü (Review ve Testing dahil) |',
sonuc: 'Yalnızca adı birebir eşleşen statü. “In Review” gelmez; ona da başlanmış iş gözüyle bakıyorsan **statusCategory** kullan.',
senaryo: 'Can günlük toplantıdan önce ^status = "In Progress" AND updated <= -3d^ çalıştırır. Üç gündür dokunulmamış “sürüyor” işleri aslında bekliyordur; toplantıda yalnızca bunları sorar.' },
['Statü (status) ile statusCategory arasındaki fark nedir?', 'Kategori, aynı gruptaki bütün statüleri kapsar', 'Fark yoktur', 'Statü yalnızca büyük işte (Epic) çalışır', 'statusCategory tarih alanıdır', 'Kategori; To Do, In Progress ve Done olmak üzere üç gruptur.']);

q('jql-priority', 'Önceliğe göre: priority = High', 'priority = High', {
aciklama: 'Önceliği tam **High** olan kayıtları getirir. Öncelikler sıralı olduğu için ^>=^ ve ^<^ da çalışır: ^priority >= High^, High ve Highest’ı kapsar.',
amac: 'Acil iş listeleri, bildirim kuralları ve yönetici özeti hazırlamak.',
ornek: '| Sorgu | Anlamı |\n| ^priority >= High^ | High ve Highest |\n| ^priority in (High, Highest)^ | Aynı sonuç, açık yazım |\n| ^priority = High AND assignee is EMPTY^ | Sahipsiz acil işler |',
sonuc: 'Highest **gelmez**; eşitlik tek değerdir. “Acil her şey” istiyorsan ^>=^ kullan.',
senaryo: 'Yönetici özetinde ^priority = High^ kullanılmış, canlı ödeme hatası (Highest) listede çıkmamıştır. Filtre ^priority >= High^ olarak düzeltilir. Küçük bir operatör, büyük bir kör noktadır.' },
['Highest önceliği de kapsamak için doğru sorgu hangisidir?', 'priority >= High', 'priority = High', 'priority < High', 'priority ~ High', 'Öncelikler sıralıdır; >= üst değerleri de alır.']);

q('jql-created', 'Son 7 günde açılanlar: created >= -7d', 'created >= -7d', {
aciklama: '^-7d^ göreli tarihtir: **şu andan tam 7 gün öncesi**. Birimler: ^m^ dakika, ^h^ saat, ^d^ gün, ^w^ hafta. Ay için ^startOfMonth(-1)^ gibi fonksiyonlar kullanılır.',
amac: 'Her gün güncel kalan filtreler yazmak. Sabit tarih yazılan filtre yarın eskir.',
ornek: '| Sorgu | Anlamı |\n| ^created >= -24h^ | Son 24 saat |\n| ^created >= startOfWeek()^ | Bu hafta başından beri |\n| ^created >= "2027-01-01" AND created < "2027-02-01"^ | Ocak 2027 |\n| ^created >= startOfDay(-7d)^ | Yedi gün önceki günün başından beri |',
sonuc: 'Son yedi günde açılan kayıtlar. Saat 15.00’te çalıştırırsan yedi gün önce **15.00**’ten sonra açılanlar gelir; tam gün istiyorsan ^startOfDay(-7d)^.',
senaryo: 'Zeynep her pazartesi yeni hataları ayıklar: ^created >= -7d AND issuetype = Bug ORDER BY priority DESC^. Filtreyi e-posta aboneliğine bağlar; liste toplantıdan önce gelen kutusundadır.' },
['created >= -7d ile created >= startOfDay(-7d) farkı nedir?', 'İkincisi o günün başından itibaren alır', 'Aynıdır', 'İlki gelecek haftayı verir', 'İkincisi hata verir', '-7d saat hassasiyetindedir, startOfDay günü baştan alır.']);

q('jql-updated', 'Son 1 günde güncellenenler: updated >= -1d', 'updated >= -1d', {
aciklama: 'Son 24 saatte **herhangi bir biçimde** değişen kayıtlar: alan değişikliği, yorum, ek, durum geçişi.',
amac: 'Hareketi izlemek; tersine çevrildiğinde (^<=^) unutulmuş işleri bulmak.',
ornek: '| Sorgu | Anlamı |\n| ^updated >= startOfDay()^ | Bugün hareket görenler |\n| ^updated <= -30d AND resolution is EMPTY^ | Bir aydır dokunulmamış açık işler |\n| ^updated >= -1d AND assignee = currentUser()^ | Dün bende değişenler |',
sonuc: 'Değişikliğin türünü ayırt etmez. Yalnızca statü değişimini istiyorsan ^status CHANGED AFTER -1d^ kullan.',
senaryo: 'Uzaktan çalışan Deniz güne ^project = ABC AND updated >= -1d ORDER BY updated DESC^ ile başlar. Farklı saat dilimindeki ekip arkadaşlarının gece yaptığı her şey tek listededir.\n\n!dikkat Toplu güncelleme ya da otomasyon bütün kayıtların updated değerini tazeler. “30 gündür dokunulmayan” listen bir gecede boşaldıysa nedeni budur.' },
['30 gündür hiç dokunulmamış açık işler nasıl bulunur?', 'updated <= -30d AND resolution is EMPTY', 'updated >= -30d', 'created = -30d', 'due <= 30d', '<= işareti “o tarihten önce” anlamı verir.']);

q('jql-resolution', 'Çözülmemişler: resolution is EMPTY', 'resolution is EMPTY', {
aciklama: 'Çözüm alanı boş olan, yani Jira’ya göre **henüz çözülmemiş** kayıtlar. ^resolution = Unresolved^ aynı sonucu verir.',
amac: '“Açık işler” demenin, statü adlarından bağımsız klasik yolu.',
ornek: '| Sorgu | Anlamı |\n| ^resolution is not EMPTY^ | Çözülmüş kayıtlar |\n| ^resolution is EMPTY AND issuetype = Bug^ | Açık hatalar |\n| ^resolved >= -7d^ | Son yedi günde çözülenler |',
sonuc: 'İş akışı (Workflow) doğru kurulduysa ^statusCategory != Done^ ile aynı liste gelir. İkisi farklıysa çözüm (Resolution) yönetiminde hata vardır ([düzeltme](#workflow-resolution)).',
senaryo: 'Yönetici raporunda “açık iş” 212 görünür, ekip ise 140 der. ^statusCategory = Done AND resolution is EMPTY^ sorgusu 72 kayıt bulur: kapanmış ama çözümü yazılmamış işler. Sorun ekipte değil, iş akışındadır.' },
['resolution is EMPTY ile statusCategory != Done farklı sonuç veriyorsa neden nedir?', 'İş akışı çözümü doğru atamıyor veya temizlemiyor', 'JQL bozuktur', 'Saat dilimi yanlıştır', 'Filtre paylaşılmamıştır', 'Doğru kurguda iki sorgu aynı listeyi verir.']);

q('jql-due', 'Süresi bugün dolan ve geçenler: due <= endOfDay()', 'due <= endOfDay()', {
aciklama: 'Bitiş tarihi **bugün veya daha önce** olan kayıtlar. ^endOfDay()^ bugünün 23.59.59 anıdır. Alan ^due^ ya da ^duedate^ olarak yazılır.',
amac: 'Bugün teslim edilecekleri ve gecikenleri birlikte görmek.',
ornek: '| Sorgu | Anlamı |\n| ^due < startOfDay() AND resolution is EMPTY^ | **Yalnızca gecikenler** |\n| ^due >= startOfDay() AND due <= endOfDay()^ | Yalnızca bugün bitecekler |\n| ^due >= startOfWeek() AND due <= endOfWeek()^ | Bu hafta bitecekler |\n| ^due is EMPTY^ | Tarihi girilmemişler |',
sonuc: 'Tek başına yazıldığında **bitmiş işler de** gelir. Gecikme listesi için ^resolution is EMPTY^ şarttır. Tarihi boş kayıtlar hiçbir karşılaştırmaya girmez.',
calistir: 'due <= endOfDay() AND resolution is EMPTY ORDER BY due ASC',
senaryo: 'Pazarlama ekibi her sabah 9’da ^due <= endOfDay() AND resolution is EMPTY ORDER BY due ASC^ listesine bakar. Üstte en çok gecikenler, altta bugünküler vardır. Ekip, işlerin sırasını tartışmak yerine listeyi yukarıdan aşağıya eritir.' },
['Yalnızca gecikmiş açık işleri veren sorgu hangisidir?', 'due < startOfDay() AND resolution is EMPTY', 'due <= endOfDay()', 'due is EMPTY', 'due >= startOfDay()', 'startOfDay() bugünü dışarıda bırakır; çözüm (resolution) koşulu bitenleri eler.']);

q('jql-sprint', 'Açık sprinttekiler: sprint in openSprints()', 'sprint in openSprints()', {
aciklama: '^openSprints()^ başlamış ve henüz kapanmamış sprintleri döndürür. Liste döndürdüğü için ^=^ değil ^IN^ ile kullanılır.',
amac: 'Sprint adını her iki haftada bir değiştirmek zorunda kalmadan aktif sprinti izlemek.',
ornek: '| Sorgu | Anlamı |\n| ^sprint in futureSprints()^ | Planlanmış sprintlerdekiler |\n| ^sprint in closedSprints() AND resolution is EMPTY^ | Eski sprintten sarkanlar |\n| ^sprint is EMPTY AND statusCategory = "To Do"^ | İş listesinde (Backlog) bekleyenler |\n| ^sprint = "ABC Sprint 12"^ | Belirli bir sprint |',
sonuc: 'Görebildiğin **bütün projelerin** açık sprintleri gelir. Tek ekip için ^project = ABC^ ekle.',
calistir: 'project = ABC AND sprint in openSprints() ORDER BY status ASC',
senaryo: 'Can’ın gösterge panelindeki (dashboard) “Sprintte sahipsiz işler” bilgi kutusu (gadget) ^project = ABC AND sprint in openSprints() AND assignee is EMPTY^ kullanır. Sprint 12 kapanıp 13 başladığında filtreye dokunmadan çalışmaya devam eder.' },
['openSprints() neden IN ile kullanılır?', 'Birden çok sprint döndürebildiği için', 'Kısa olduğu için', 'Tarih olduğu için', '= yasak olduğu için', 'Fonksiyon bir liste verir; listeler IN ister.']);

q('jql-issuetype', 'İş tipine göre: issuetype = Bug', 'issuetype = Bug', {
aciklama: 'Yalnızca **Hata** (Bug) tipindeki kayıtlar. Alan adı ^issuetype^ veya kısaca ^type^ olarak yazılır. Alt görevleri topluca seçmek için ^issuetype in subTaskIssueTypes()^ vardır.',
amac: 'Hata takibi, kalite raporu ve tipe göre ayrılmış panolar.',
ornek: '| Sorgu | Anlamı |\n| ^issuetype in (Story, Task)^ | Yeni iş, hata değil |\n| ^issuetype != Sub-task^ | Alt görevler hariç |\n| ^issuetype = Bug AND priority = Highest AND resolution is EMPTY^ | Kritik açık hatalar |',
sonuc: 'Açık-kapalı bütün hatalar. Tip adı sitendeki adla birebir aynı olmalı; Türkçe siteye “Hata” olarak tanımlandıysa ^issuetype = Hata^ yazılır.',
senaryo: 'Sürüm toplantısında tek soru vardır: “Çıkmamızı engelleyen hata var mı?” ^issuetype = Bug AND fixVersion = "2.4.0" AND priority >= High AND resolution is EMPTY^ sıfır sonuç veriyorsa sürüm çıkar.' },
['Alt görevler hariç bütün işleri getiren koşul hangisidir?', 'issuetype != Sub-task', 'issuetype = Epic', 'parent is not EMPTY', 'type is EMPTY', 'Tip eşitsizliği alt görevleri dışarıda bırakır.']);

q('jql-project-in', 'Birden çok proje: project in (ABC, XYZ)', 'project in (ABC, XYZ)', {
aciklama: 'Projesi listedekilerden **herhangi biri** olan kayıtlar. ^project = ABC OR project = XYZ^ ile aynıdır ama kısa ve hatasızdır.',
amac: 'Birden çok ekibi tek raporda veya panoda birleştirmek.',
ornek: '| Sorgu | Anlamı |\n| ^project in (ABC, XYZ) AND issuetype = Bug^ | İki projenin hataları |\n| ^project not in (IK)^ | İK hariç bütün projeler |\n| ^category = "Ürün Geliştirme"^ | Kategorideki bütün projeler |',
sonuc: 'İki projenin kayıtları karışık gelir. Okunur olması için ^ORDER BY project ASC, priority DESC^ ekle.',
calistir: 'project in (ABC, XYZ) AND issuetype = Bug ORDER BY priority DESC',
senaryo: 'Mobil ve web ekibi aynı ödeme servisini kullanıyor. Deniz, ^project in (ABC, XYZ) AND labels = ödeme AND resolution is EMPTY^ filtresiyle iki ekibin ödeme işlerini tek panoda izler.\n\n!ipucu Proje listesi uzuyorsa [kategori](#proje-kategorileri) kullan; yeni proje açılınca filtreyi değiştirmen gerekmez.' },
['project = ABC AND project = XYZ neden sonuç vermez?', 'Bir iş kaydı (issue) aynı anda iki projede olamaz', 'XYZ yoktur', 'AND kullanılamaz', 'Tırnak eksiktir', 'Seçeneklerden biri anlamı için OR veya IN gerekir.']);

q('jql-and', 'VE operatörü (AND)', 'project = ABC AND issuetype = Bug AND resolution is EMPTY', {
aciklama: '**AND**, bütün koşulların **aynı anda** sağlanmasını ister. Her eklenen AND listeyi daraltır ya da aynı bırakır, asla büyütmez.',
amac: 'Geniş listeden işe yarar listeye inmek.',
ornek: 'Adım adım daralt ve her adımda sayıya bak:\n\n1. ^project = ABC^\n2. ^project = ABC AND issuetype = Bug^\n3. ^project = ABC AND issuetype = Bug AND resolution is EMPTY^\n4. … ^AND assignee is EMPTY^',
sonuc: 'Üç koşulu birden sağlayan kayıtlar: ABC’nin açık hataları.',
senaryo: 'Karmaşık sorgu yazarken bir anda hepsini ekleme. Mert dört koşullu sorgusunda 0 sonuç alınca sondan başlayarak koşulları siler; suçlunun “Testing” yerine “Test” yazması olduğunu bir dakikada bulur.' },
['Sorguya AND ile yeni koşul eklemek sonuç sayısını nasıl etkiler?', 'Azaltır veya aynı bırakır', 'Artırır', 'Her zaman sıfırlar', 'İkiye katlar', 'AND kesişim alır; küme büyüyemez.']);

q('jql-or', 'VEYA operatörü (OR)', 'project = ABC AND (priority = Highest OR labels = canlı) AND resolution is EMPTY', {
aciklama: '**OR**, koşullardan **en az birinin** sağlanmasını ister. AND ile birlikte kullanıldığında **parantez** anlamı belirler: JQL’de AND, OR’dan önce işlenir.',
amac: 'Farklı nedenlerle ilgilendiğin kayıtları tek listede toplamak.',
ornek: '| Yazım | Jira nasıl okur? |\n| ^project = ABC AND priority = Highest OR labels = canlı^ | (ABC ve Highest) **veya** (herhangi bir projede canlı) |\n| ^project = ABC AND (priority = Highest OR labels = canlı)^ | ABC’de olup Highest **ya da** canlı etiketli |',
sonuc: 'Yalnızca ABC’den, ikisinden en az birine uyan açık kayıtlar. Parantezi kaldırırsan başka projelerin işleri de karışabilir.',
senaryo: 'Nöbetçi ekibin panosu “en yüksek öncelikli ya da canlıyı etkileyen” işleri gösterir. Parantez unutulduğunda İK projesindeki “canlı yayın eğitimi” işi nöbet panosunda çıkmıştı; parantez eklenince kayboldu.\n\n!ipucu Aynı alanın değerleri arasında OR yerine IN kullan: ^status in (Testing, "In Review")^.' },
['AND ve OR birlikte kullanıldığında beklenmedik sonuçtan kaçınmak için ne yapılır?', 'OR koşulları paranteze alınır', 'Tırnak eklenir', 'ORDER BY yazılır', 'Büyük harf kullanılır', 'Parantez olmazsa AND önce işlenir.']);

q('jql-not', 'DEĞİL operatörü (NOT)', 'project = ABC AND NOT (status = Done OR priority = Low)', {
aciklama: '**NOT**, kendinden sonraki koşulu ya da parantezi **tersine çevirir**.',
amac: 'Listeden istisnaları çıkarmak; “şunlar dışında hepsi” demek.',
ornek: '| Sorgu | Anlamı |\n| ^NOT assignee = Mert^ | Mert’e ait olmayanlar |\n| ^assignee != Mert^ | Birine atanmış ve o kişi Mert değil |\n| ^NOT (labels = seo)^ | seo etiketi taşımayanlar |',
sonuc: 'ABC’de ne bitmiş ne de düşük öncelikli olan kayıtlar.',
senaryo: 'Planlama öncesi Deniz, “bitmemiş ve düşük öncelikli olmayan” işleri listeler. Koşulları tek tek tersine çevirmek yerine ikisini parantezde toplayıp başına NOT koyar; okuyan herkes ne elendiğini görür.\n\n!dikkat Jira’da boş alan davranışı şaşırtıcıdır: ^!=^ ve ^NOT IN^ boş alanlı kayıtları **getirmez**. Sahipsizleri de istiyorsan açıkça yaz: ^(assignee != Mert OR assignee is EMPTY)^.' },
['assignee != Mert sorgusunda sahipsiz işler gelir mi?', 'Hayır, ayrıca OR assignee is EMPTY yazılmalıdır', 'Evet, her zaman', 'Yalnızca büyük işler (Epic) gelir', 'Yalnızca Done olanlar gelir', 'JQL’de != boş değerleri kapsamaz.']);

q('jql-in', 'Listede olanlar (IN)', 'status in ("In Review", Testing)', {
aciklama: '**IN**, alanın değeri listedekilerden biriyse eşleşir. Liste parantez içinde virgülle ayrılır; içinde fonksiyon da olabilir.',
amac: 'Uzun OR zincirlerini tek, okunur koşula indirmek.',
ornek: '| Sorgu | Anlamı |\n| ^assignee in (Elif, Mert)^ | İki kişiden birinin işleri |\n| ^key in (ABC-11, ABC-16, XYZ-5)^ | Belirli kayıtlar |\n| ^assignee in membersOf("jira-developers")^ | Grubun üyeleri |\n| ^assignee in (currentUser(), EMPTY)^ | Benim ve sahipsizler |',
sonuc: 'İki statüden herhangi birindeki kayıtlar.',
senaryo: 'Test ekibinin iş listesi ^status in ("In Review", Testing) ORDER BY priority DESC^ filtresidir. “Ready for Test” statüsü eklendiğinde listeye bir kelime eklemek yeter; üç ayrı OR’u düzenlemek gerekmez.\n\n!not Toplantıda konuşulan işleri tek listede açmak için anahtarları yapıştır: ^key in (ABC-11, ABC-12, ABC-16)^.' },
['status = Testing OR status = "In Review" sorgusunun kısa hâli hangisidir?', 'status in (Testing, "In Review")', 'status = (Testing, "In Review")', 'status ~ Testing', 'status is Testing', 'IN, aynı alan için OR zincirinin kısaltmasıdır.']);

q('jql-not-in', 'Listede olmayanlar (NOT IN)', 'project = ABC AND issuetype not in (Epic, Sub-task)', {
aciklama: '**NOT IN**, listedeki değerlerin **hiçbirini** taşımayan kayıtları getirir. Alanı boş olanlar sonuca girmez.',
amac: 'Birkaç değeri dışarıda bırakıp geri kalanı görmek.',
ornek: '| Sorgu | Anlamı |\n| ^status not in (Done, "In Review")^ | Diğer statüler |\n| ^labels not in (seo)^ | Etiketi olup seo taşımayanlar |\n| ^(labels not in (seo) OR labels is EMPTY)^ | Etiketsizler dahil |',
sonuc: 'Ekibin günlük çalıştığı düzey: Hikâye (Story), görev (Task) ve hata (Bug).',
senaryo: 'Ekip iş sayısını raporlarken büyük iş (Epic) ve alt görevleri de saydığı için toplam iki katı çıkıyordu. ^issuetype not in (Epic, Sub-task)^ eklenince sayı gerçeğe iner. Aynı koşul iş bitirme hızı (throughput) raporlarının da temelidir.\n\n!dikkat “Hangi değer eklenirse eklensin dışarıda kalsın” istiyorsan NOT IN kırılgandır: yarın yeni bir tip açılırsa listeye kendiliğinden girer. Kesin liste istiyorsan **IN** ile neyi istediğini say.' },
['Etiketi olmayan kayıtları da getirmek için labels not in (seo) nasıl tamamlanır?', 'OR labels is EMPTY eklenir', 'AND labels is EMPTY eklenir', 'ORDER BY eklenir', 'Tırnak eklenir', 'NOT IN boş alanları getirmez; OR ile eklenmelidir.']);

q('jql-is-empty', 'Boş alanlar (IS EMPTY)', 'assignee is EMPTY AND resolution is EMPTY', {
aciklama: '**IS EMPTY**, alanın hiç değer taşımadığını sorgular. ^IS NULL^ aynı anlamdadır. ^= ""^ yazmak işe yaramaz.',
amac: 'Eksik bilgiyi bulmak: sahipsiz, tarihsiz, tahminsiz işler.',
ornek: '| Sorgu | Bulduğu eksik |\n| ^due is EMPTY^ | Tarihi yok |\n| ^"Story Points" is EMPTY AND issuetype = Story^ | Tahmini yok |\n| ^fixVersion is EMPTY AND status = Done^ | Hangi sürümde çıktığı bilinmiyor |\n| ^parent is EMPTY AND issuetype = Story^ | Büyük işe (Epic) bağlanmamış |',
sonuc: 'Kimseye atanmamış ve çözülmemiş işler.',
senaryo: 'Planlama toplantısından 10 dakika önce Can “hazırlık kontrolü” filtresini açar: ^sprint in futureSprints() AND ("Story Points" is EMPTY OR description is EMPTY)^. Liste boşsa toplantı zamanında başlar.' },
['Tahmini girilmemiş hikâyeleri (Story) bulan sorgu hangisidir?', 'issuetype = Story AND "Story Points" is EMPTY', 'issuetype = Story AND "Story Points" = 0', 'Story Points is EMPTY', '"Story Points" = ""', 'Boşluklu alan adı tırnak ister; 0 ile boş farklıdır.']);

q('jql-is-not-empty', 'Dolu alanlar (IS NOT EMPTY)', 'due is not EMPTY AND resolution is EMPTY ORDER BY due ASC', {
aciklama: '**IS NOT EMPTY**, alanı **dolu** olan kayıtları getirir; değerin ne olduğu önemli değildir.',
amac: 'Bir alanın kullanıldığı kayıtları ayırmak ve doluluk oranını ölçmek.',
ornek: '| Sorgu | Anlamı |\n| ^sprint is not EMPTY^ | En az bir sprinte girmiş |\n| ^assignee is not EMPTY^ | Sahibi olan |\n| ^labels is not EMPTY^ | En az bir etiketi olan |\n| ^attachments is not EMPTY^ | Eki olan (gerçek Jira’da) |',
sonuc: 'Tarihi olan açık işler, en yakın tarih üstte.',
senaryo: 'Yönetici “Müşteri” alanını kaldırmayı düşünür. ^"Müşteri" is not EMPTY AND created >= -180d^ sorgusu altı ayda yalnızca 4 kayıt bulur. Karar veriyle alınır: alan kaldırılır.' },
['Bir özel alanın hiç kullanılıp kullanılmadığını en iyi hangi koşul gösterir?', 'is not EMPTY', 'is EMPTY', '= 0', '~ "*"', 'Dolu kayıtların sayısı kullanım oranını verir.']);

q('jql-was', 'Geçmişte olanlar (WAS)', 'status WAS "In Review"', {
aciklama: '**WAS**, kaydın **şu anda veya geçmişte herhangi bir zamanda** o değeri taşıyıp taşımadığına bakar. Jira’nın History kaydını kullanır.\n\nEkleyebileceğin süzgeçler: ^AFTER^, ^BEFORE^, ^ON^, ^DURING (t1, t2)^, ^BY kişi^. Çeşitleri: ^WAS NOT^, ^WAS IN^, ^WAS NOT IN^.',
amac: 'Bugünkü duruma değil, yaşanan sürece soru sormak.',
ornek: '| Sorgu | Anlamı |\n| ^status WAS "In Review" AND status != "In Review"^ | İncelemeden geçip ayrılmış |\n| ^status WAS NOT "In Review" AND status = Done^ | **İncelemesiz kapatılmış** |\n| ^status WAS Testing BY Zeynep^ | Zeynep’in teste aldığı |\n| ^assignee WAS Mert AND assignee != Mert^ | Mert’ten devralınan (gerçek Jira’da) |',
sonuc: 'Hâlâ incelemede olanlar da, incelemeden geçmiş olanlar da gelir.',
senaryo: 'Denetçi, “inceleme yapılmadan canlıya çıkan iş var mı?” diye sorar. ^status = Done AND status WAS NOT "In Review"^ kesin cevap verir; ekip hafızasına güvenmek gerekmez.\n\n!not WAS her alanda çalışmaz. Atlassian belgelerinde desteklenen alanlar arasında atanan kişi (Assignee), düzeltme sürümü (Fix Version), öncelik (Priority), bildiren kişi (Reporter), çözüm (Resolution) ve statü (Status) sayılır.' },
['İncelemeden geçmeden kapatılan işleri bulan sorgu hangisidir?', 'status = Done AND status WAS NOT "In Review"', 'status = "In Review"', 'status != Done', 'status CHANGED', 'WAS NOT, geçmişte hiç o statüde bulunmamış olanları verir.'],
['status = Testing ile status WAS Testing farkı nedir?', 'WAS geçmişte bulunmuş olanları da getirir', 'WAS yalnızca silinmişleri getirir', 'Fark yoktur', '= daha yavaştır', '= yalnızca şu anki değere bakar.']);

q('jql-changed', 'Değişenler (CHANGED)', 'status CHANGED TO Done AFTER -7d', {
aciklama: '**CHANGED**, değerin **değiştiği anı** yakalar. ^FROM^, ^TO^, ^BY^, ^AFTER^, ^BEFORE^, ^ON^, ^DURING^ ile daraltılır. WAS “orada bulundu mu?”, CHANGED “ne zaman, neyden neye geçti?” sorusudur.',
amac: 'Haftalık kapananlar, geri dönenler, değişen öncelikler gibi **olayları** listelemek.',
ornek: '| Sorgu | Anlamı |\n| ^status CHANGED FROM Testing TO "In Progress"^ | Testten dönenler |\n| ^status CHANGED BY Elif AFTER startOfDay()^ | Elif’in bugün ilerlettikleri |\n| ^NOT status CHANGED AFTER -5d AND statusCategory = "In Progress"^ | 5 gündür kıpırdamayanlar |\n| ^priority CHANGED AFTER -1w^ | Önceliği değişenler (gerçek Jira’da) |',
sonuc: 'Son yedi günde Done’a **geçen** kayıtlar. Sonradan yeniden açılmış olsa bile gelir; bitmiş olanları istiyorsan ^AND status = Done^ ekle.',
senaryo: 'Retrospektife hazırlanan Can, testten dönen işleri listeler. Aynı iş iki kez dönmüşse kabul kriteri muhtemelen eksikti. Tartışma “kim hata yaptı”dan “neyi baştan yazmadık”a döner.' },
['Son bir haftada testten geliştirmeye dönen işleri hangi sorgu verir?', 'status CHANGED FROM Testing TO "In Progress" AFTER -7d', 'status = Testing', 'status WAS Testing', 'updated >= -7d', 'FROM…TO geçişi, AFTER ise zamanı sınırlar.']);

q('jql-order-by', 'Sıralama (ORDER BY)', 'resolution is EMPTY ORDER BY priority DESC, due ASC', {
aciklama: '**ORDER BY** sonuçları sıralar; süzme yapmaz ve her zaman **en sonda** yazılır. ^ASC^ küçükten büyüğe, ^DESC^ büyükten küçüğe. Virgülle birden çok ölçüt verilir.',
amac: 'Listeyi karar sırasına dizmek: önce en acil, eşitlikte en yakın tarih.',
ornek: '| Sıralama | Sonuç |\n| ^ORDER BY created DESC^ | En yeni üstte |\n| ^ORDER BY due ASC^ | En yakın tarih üstte |\n| ^ORDER BY Rank ASC^ | İş listesi (Backlog) sırası |\n| ^ORDER BY assignee ASC, priority DESC^ | Kişi kişi, kendi içinde acilden başlayarak |',
sonuc: 'Açık işler: Highest önce, aynı öncelikte tarihi yakın olan üstte.',
senaryo: 'Destek ekibi listeyi “en yeni üstte” kullandığı için eski talepler unutuluyordu. ^ORDER BY priority DESC, created ASC^ yapılınca aynı öncelikte en uzun bekleyen üste çıkar. Tek satırlık değişiklik şikâyetleri azaltır.\n\n!dikkat Scrum/Kanban pano filtresi ^ORDER BY Rank ASC^ ile bitmelidir. Başka sıralama, kart sürüklemeyi kapatır.' },
['ORDER BY sorgunun neresinde yazılır?', 'En sonda', 'En başta', 'AND’den önce', 'Parantez içinde', 'Bütün koşullardan sonra gelir.'],
['priority DESC, created ASC ne anlama gelir?', 'Önce yüksek öncelik; eşitlikte en eski üstte', 'Önce en yeni', 'Önce düşük öncelik', 'Yalnızca bugün açılanlar', 'İkinci ölçüt yalnızca birincide eşitlik varsa devreye girer.']);

q('jql-startofday', 'Günün başı: startOfDay()', 'updated >= startOfDay()', {
aciklama: '**startOfDay()** bugünün 00.00’ıdır. İçine kaydırma yazılabilir: ^startOfDay(-1d)^ dünün başı, ^startOfDay(1)^ yarının başı. Kardeşleri: ^startOfWeek()^, ^startOfMonth()^, ^startOfYear()^.',
amac: 'Takvim gününe göre çalışmak. ^-1d^ saat bazlı kayar, ^startOfDay()^ güne sabitlenir.',
ornek: '| Sorgu | Anlamı |\n| ^created >= startOfDay()^ | Bugün açılanlar |\n| ^created >= startOfDay(-1d) AND created < startOfDay()^ | **Yalnızca dün** |\n| ^resolved >= startOfMonth()^ | Bu ay çözülenler |\n| ^created >= startOfMonth(-1) AND created < startOfMonth()^ | Geçen ay |',
sonuc: 'Gece yarısından beri değişen kayıtlar. Saat dilimi olarak **senin profilin** esas alınır.',
senaryo: 'Aylık rapor her ayın ilk günü hazırlanır. Tarihleri elle yazmak yerine ^startOfMonth(-1)^ ve ^startOfMonth()^ kullanan filtre on iki ay boyunca değişmeden doğru sonucu verir.\n\n!dikkat Haftanın ilk günü site diline göre pazar ya da pazartesi olabilir. ^startOfWeek()^ beklediğinden bir gün önce başlıyorsa ^startOfWeek(1d)^ ile kaydır. Playground pazar gününü başlangıç alır.' },
['Yalnızca dün açılan kayıtlar nasıl sorgulanır?', 'created >= startOfDay(-1d) AND created < startOfDay()', 'created >= -1d', 'created = -1d', 'created <= startOfDay()', 'Alt ve üst sınır gerekir; -1d son 24 saati verir, dünü değil.']);

q('jql-endofday', 'Günün sonu: endOfDay()', 'due >= startOfDay() AND due <= endOfDay("+3d")', {
aciklama: '**endOfDay()** bugünün 23.59.59’udur. ^endOfDay("+3d")^ üç gün sonrasının sonudur. Kardeşleri: ^endOfWeek()^, ^endOfMonth()^, ^endOfYear()^. Artı işaretli değerlerde tırnak kullanmak güvenlidir.',
amac: 'Yaklaşan teslimleri görmek: bugün, bu hafta, ay sonu.',
ornek: '| Sorgu | Anlamı |\n| ^due <= endOfDay() AND resolution is EMPTY^ | Bugün ve gecikenler |\n| ^due <= endOfWeek() AND resolution is EMPTY^ | Hafta sonuna kadar bitmesi gerekenler |\n| ^due > endOfMonth()^ | Gelecek aya sarkanlar |',
sonuc: 'Bugünden başlayarak üç gün içinde teslim edilecek kayıtlar; gecikmişler alt sınır nedeniyle gelmez.',
senaryo: 'Ekip cuma öğleden sonraları sürprizle karşılaşmak istemez. Çarşamba sabahı ^due <= endOfWeek() AND resolution is EMPTY^ listesi e-postayla gelir; yetişmeyecekler iki gün önceden konuşulur.' },
['due <= endOfWeek() AND resolution is EMPTY neyi kapsar?', 'Gecikmiş ve hafta sonuna kadar bitecek açık işleri', 'Yalnızca gelecek haftayı', 'Biten işleri', 'Tarihsiz işleri', 'Alt sınır olmadığı için geçmiş tarihliler de gelir.']);

q('jql-membersof', 'Grup üyeleri: membersOf()', 'assignee in membersOf("jira-developers") AND resolution is EMPTY', {
aciklama: '**membersOf("grup")**, bir Jira **kullanıcı grubunun** o anki üyelerini döndürür. Kullanıcı alanlarında (atanan kişi, bildiren kişi, oy veren…) IN ve NOT IN ile kullanılır.',
amac: 'Kişi adlarını yazmadan ekip bazında sorgulamak.',
ornek: '| Sorgu | Anlamı |\n| ^reporter in membersOf("jira-testers")^ | Test ekibinin açtıkları |\n| ^assignee not in membersOf("jira-developers")^ | Geliştirici dışındakilere atanmışlar |\n| ^assignee in membersOf("jira-developers") AND updated <= -5d^ | Ekibin beklettikleri |',
sonuc: 'Gruptaki kişilere atanmış açık işler. Sahipsiz işler gelmez.',
senaryo: 'Sekiz kişilik ekibin filtresinde sekiz ad yazılıydı. Biri ayrıldı, ikisi geldi; rapor iki ay yanlış çıktı. ^membersOf()^ ile gruptaki değişiklik filtreye kendiliğinden yansır.\n\n!dikkat Fonksiyon **grup** ister, proje rolü ya da Atlassian Team değil. Takım için ^"Team[Team]"^ alanı kullanılır. Grup adını yönetici verir; adında boşluk varsa tırnak şarttır.' },
['membersOf() hangi bilgiyi kullanır?', 'Jira kullanıcı grubunun güncel üyelerini', 'Proje rollerini', 'Sprint üyelerini', 'Gösterge paneli (Dashboard) izleyicilerini', 'Grup üyeliği değişince sonuç da değişir.']);
})();

/* ===== Dashboard ve raporlama ===== */
(() => {
const { module, topic: t } = JA;
module({ id: 'dashboards', key: 'DSH', level: 3, title: 'Gösterge Paneli (Dashboard) ve Raporlama', desc: 'Gösterge paneli kurmayı, paylaşmayı ve her bilgi kutusunun (gadget) hangi soruya cevap verdiğini öğren. Grafikler örnek veriyle çizilmiştir; üzerine gelince değerleri görürsün.' });

t('dashboard-olusturma', 'Gösterge paneli oluşturma (Create dashboard)', 5, `
Bilgi kutusu (Gadget) eklemeden önce tek cümle yaz: “Bu sayfaya bakan **kişi**, hangi **kararı** verecek?” Cevap yoksa gösterge paneli (dashboard) da gerekmiyordur.

## Adımlar
1. Yan menü → **Dashboards** → **Create dashboard** (ya da **+**).
2. **Name:** kim ve ne için? “ABC · Haftalık sürüm durumu”.
3. **Description:** soruyu ve sorumluyu yaz.
4. **Viewers:** kim görecek? Başlangıçta özel bırakabilirsin.
5. **Editors:** en az bir kişi daha ekle; izne çıktığında kimse kilitlenmesin.
6. **Save**. Boş sayfa düzenleme modunda açılır.

:::dialog Yeni gösterge paneli
Create dashboard
Name*=ABC · Haftalık sürüm durumu
Description=2.4.0 zamanında çıkıyor mu? Sorumlu: Deniz
Viewers=ABC Mobil projesi
Editors=Deniz, Can
> Cancel, Save
:::

## Hazırlık: önce filtreler
Bilgi kutularının çoğu kayıtlı filtreyle çalışır. Gösterge panelinden önce şu üçünü kaydet:

| Filtre adı | JQL |
| ABC · 2.4.0 açık işler | ^fixVersion = "2.4.0" AND resolution is EMPTY^ |
| ABC · Kritik hatalar | ^project = ABC AND issuetype = Bug AND priority >= High AND resolution is EMPTY^ |
| ABC · Gecikenler | ^project = ABC AND due < startOfDay() AND resolution is EMPTY^ |

## Kime hangi gösterge paneli?
| Kişi | Soru | Bilgi kutuları (Gadget) |
| Geliştirici | Bugün ne yapacağım? | Assigned to me, Filter results |
| Scrum Master | Sprint yolunda mı? | Sprint kalan iş grafiği (burndown), Flagged, Sprint health |
| Ürün sahibi | Sürüm çıkacak mı? | Filter results, Pie chart, Created vs resolved |
| Yönetici | Ekipler arası denge? | Two dimensional, Average age |

!ipucu Sıfırdan başlamak yerine benzer bir gösterge panelini **… → Copy** ile çoğaltıp filtreleri değiştirmek daha hızlıdır.
`, ['Gösterge paneli oluştururken ilk soru ne olmalıdır?', 'Bakan kişi hangi kararı verecek?', 'Kaç bilgi kutusu sığar?', 'Hangi renk kullanılacak?', 'Kaç proje var?', 'Karara bağlanmayan ekran kısa sürede kullanılmaz olur.']);

t('dashboard-duzenleme', 'Gösterge paneli düzenleme (Edit dashboard)', 4, `
## Düzenleme modu
1. Gösterge panelini (Dashboard) aç, sağ üstteki **Edit** düğmesine bas. Görünmüyorsa editör değilsindir.
2. **Bilgi kutusu (Gadget) taşı:** başlığından tutup sürükle.
3. **Düzen değiştir:** **Change layout** ile tek, iki veya üç kolon seç. İki kolon çoğu ekran için en okunaklısıdır.
4. **Bilgi kutusu ayarı:** sağ üstteki **…** → **Configure / Edit**.
5. **Yeniden adlandır:** Bilgi kutusu başlığını soruya çevir: “Pie Chart” yerine “Açık hatalar hangi bileşende?”
6. **Done** ile çık.

## Yerleşim
:::dash Göz sol üstten başlar: en önemli cevap orada olmalı
2.4.0 açık işler: 3|En kritik sayı, sol üst
Kritik hatalar: 1|Hemen yanında
Oluşan ve çözülen hatalar|Eğilim: durum iyileşiyor mu?|w
Ayrıntı listesi|Aksiyon alınacak işlerin listesi en altta|w
:::

## Yenileme
- Bilgi kutuları sayfa açılınca yüklenir; çoğunda **Auto refresh** (örneğin 15 dakikada bir) seçeneği vardır.
- Ofis ekranına yansıtacaksan tam ekran görünümü kullan (**… → View as wallboard / full screen**).

## Ne zaman silmeli?
Üç ayda bir bak: kimse açmıyorsa sil. Silinen gösterge paneli iş kayıtlarını (issue) ve filtreleri etkilemez. Sahibi ayrılan gösterge panellerinin sahipliğini yönetici Settings → System → **Shared dashboards** üzerinden değiştirebilir.

!dikkat Paylaşılan gösterge panelini düzenlediğinde **herkes** yeni hâlini görür. Deneme yapacaksan önce kopyala.
`, ['Bilgi kutusu başlığını nasıl adlandırmak en yararlıdır?', 'Cevapladığı soruyla', 'Bilgi kutusu türünün adıyla', 'Oluşturan kişinin adıyla', 'Tarihle', 'Başlık soru olduğunda grafik kendini açıklar.']);

t('dashboard-paylasma', 'Gösterge paneli paylaşma (Share dashboard)', 5, `
Gösterge panelinin (Dashboard) doğru görünmesi için **üç ayrı kapı** açık olmalıdır. Biri kapalıysa kullanıcı boş kutu ya da hata görür.

:::flow Üç kapı
Dashboard izni, Filtre izni, Proje izni, Veri görünür
:::

| Kapı | Nereden açılır? | Kapalıysa görünen |
| Gösterge paneli (Dashboard) | Dashboard → … → **Share / Edit details** → Viewers | Gösterge paneli listede yok |
| Filtre | Filters → filtre → **Edit permissions** | “Filter not found” veya boş bilgi kutusu (gadget) |
| Proje | Projede Browse izni | Bilgi kutusu açılır ama sayılar eksik/0 |

## Paylaşma adımları
1. Gösterge panelinde **…** → **Edit / Rename or share** seç.
2. **Viewers** altında paylaşım türünü belirle: Private, Group, Space (proje), Space + rol, My organization.
3. **Editors** alanına ikinci bir sorumlu ekle.
4. Kullanılan filtreleri **aynı kitleyle** paylaş.
5. Ekip arkadaşından açmasını iste. En güvenilir test budur.

!ornek Deniz gösterge panelini yönetim ekibiyle paylaşır. Toplantıda herkes farklı sayı görür. Neden: yöneticilerin yalnızca bir kısmı XYZ projesini görebiliyor. JQL her kullanıcıya **kendi görebildiği** kayıtları döndürür. Çözüm: izinleri eşitlemek ya da gösterge panelini tek projeyle sınırlamak.

!dikkat “Public / Anyone on the web” seçeneği, izin veriliyorsa, giriş yapmamış kişilere de açar. Yönetici bunu site genelinde kapatabilir; kapatması önerilir.

## Rapor olarak gönderme
Gösterge panelinin kendisi e-postayla zamanlanamaz. Ama içindeki **filtreye abone** olunabilir: filtre sayfası → **…** → **Manage subscriptions** → saat ve alıcı grubu.
`, ['İki kişi aynı bilgi kutusunda farklı sayı görüyorsa en olası neden nedir?', 'Görebildikleri projeler veya kayıtlar farklıdır', 'Tarayıcıları farklıdır', 'Bilgi kutusu bozuktur', 'Sprint kapanmıştır', 'JQL sonuçları kişinin izinlerine göre süzülür.']);

t('gadget-ekleme', 'Bilgi kutusu ekleme (Gadget)', 4, `
Bilgi kutusu (Gadget), gösterge panelindeki (dashboard) tek bir bilgi kutusudur: liste, grafik, sayı ya da metin.

## Adımlar
1. Gösterge panelinde **Edit** → **Add gadget**. Sağda kitaplık açılır.
2. Ada göre ara: “pie”, “burndown”, “filter”.
3. **Add**’e bas; bilgi kutusu sayfaya düşer ve ayar formu açılır.
4. Filtreyi, alanı, dönemi seç → **Save**.

## Hangi bilgi kutusu, hangi soru?
| Soru | Bilgi kutusu (Gadget) |
| Hangi işler? | [Filtre Sonuçları (Filter Results)](#filter-results) |
| Nasıl dağılıyor? | [Pasta Grafik (Pie Chart)](#pie-chart) |
| İki boyutta nasıl dağılıyor? | [İki Boyutlu Filtre İstatistiği (Two Dimensional Filter Statistics)](#two-dimensional) |
| Yığılıyor muyuz? | [Created vs Resolved](#created-vs-resolved) |
| İşler yaşlanıyor mu? | [Ortalama Yaş Grafiği (Average Age Chart)](#average-age) |
| Sprint yetişecek mi? | [Sprint Kalan İş Grafiği (Sprint Burndown)](#burndown-gadget) |
| Ne kadar iş alabiliriz? | [Ekip hızı (Velocity)](#velocity-gadget) |
| Nerede tıkanıyoruz? | [Kümülatif Akış kutusu (Cumulative Flow gadget)](#cfd-gadget) |
| Ne kadar sürüyor? | [Kontrol Grafiği (Control Chart)](#control-chart) |

## Sayı seçimi
Bir gösterge panelinde 4–6 bilgi kutusu idealdir. Yavaş açılıyorsa iki neden vardır: çok bilgi kutusu ya da çok geniş filtre. Filtreye ^project^ ve tarih koşulu eklemek açılışı hızlandırır.

!not Marketplace uygulamaları kitaplığa ek bilgi kutuları getirir. Uygulama kaldırılırsa o kutular boş kalır; gösterge panelini temizlemeyi unutma.

!dc Bilgi kutusu adları Cloud ve Data Center’da çoğunlukla aynıdır. Data Center’da ek olarak dış bilgi kutusu adresi (OpenSocial) tanımlanan eski sürümler vardır.
`, ['“İşler birikiyor mu?” sorusuna en iyi hangi bilgi kutusu cevap verir?', 'Created vs Resolved', 'Pie Chart', 'Assigned to Me', 'Text', 'Gelen ile çözülenin farkı birikimi gösterir.']);

t('gadget-ayarlari', 'Bilgi kutusu ayarları (Gadget settings)', 4, `
Aynı bilgi kutusu (gadget), ayarına göre ya karar verdirir ya yanıltır. Formlarda tekrar eden alanlar şunlardır:

| Ayar | Anlamı | Öneri |
| Space or saved filter | Veri kaynağı | Kayıtlı filtre; sonradan tek yerden değişir |
| Statistic type | Neye göre gruplanacak? | Atanan kişi (Assignee), bileşen (Component), öncelik (Priority)… |
| Period | Zaman dilimi | Günlük değil haftalık: gürültü azalır |
| Days previously | Kaç gün geriye? | 30–90 |
| Cumulative totals | Birikimli mi? | Eğilim için evet |
| Number of results | Satır sayısı | 5–10 |
| Auto refresh | Yenileme sıklığı | 15 dakika |

## Örnek: “Açık hatalar hangi bileşende?”
1. Filtreyi kaydet: ^project = ABC AND issuetype = Bug AND resolution is EMPTY^.
2. **Pie Chart** ekle.
3. Kaynak: bu filtre. **Statistic type:** bileşenler (Components).
4. Başlığı soruya çevir, kaydet.

:::dialog Pie chart ayar formu
Configure: Pie Chart
Space or saved filter*=ABC · Açık hatalar
Statistic type*=Components
Auto refresh=Every 15 minutes
> Cancel, Save
:::

## Yanıltan üç ayar
- **Kısa dönem:** “Son 7 gün” tatil haftasında felaket gibi görünür. En az dört haftaya bak.
- **Proje kaynağı:** Filtre yerine proje seçersen büyük iş (Epic) ve alt görevler de sayılır.
- **Ham sayı:** 10 hatanın 2’si ile 200 hatanın 40’ı aynı orandır. Büyüklüğü de göster.
`, ['Bilgi kutusu kaynağı olarak neden kayıtlı filtre önerilir?', 'Kapsam tek yerden ve denetlenebilir biçimde değiştirilir', 'Daha renkli olur', 'Proje seçilemez', 'Filtre ücretsizdir', 'Ayrıca alt görev ve büyük iş gibi istenmeyen tipler elenir.']);

t('filter-results', 'Filtre Sonuçları (Filter Results)', 4, `
**Cevapladığı soru:** “Tam olarak hangi işler?” Grafikler durumu gösterir, bu bilgi kutusu (gadget) **yapılacak işi** verir. Çoğu gösterge panelinin (dashboard) en yararlı kutusudur.

## Görünüm
:::result
project in (ABC, XYZ) AND due < startOfDay() AND resolution is EMPTY ORDER BY due ASC
:::

## Ayarlar
1. **Saved filter:** Geciken işler.
2. **Number of results:** 10. Fazlası okunmaz.
3. **Columns to display:** Key, Summary, atanan kişi (Assignee), Due date, öncelik (Priority). Statü (Status) yerine kararına yarayan alanı koy.
4. **Auto refresh:** 15 dakika.

Sıralama bilgi kutusundan değil **filtrenin ORDER BY** bölümünden gelir.

## İyi kullanım örnekleri
| Başlık | Filtre |
| Bugün bitmesi gerekenler | ^due >= startOfDay() AND due <= endOfDay() AND resolution is EMPTY^ |
| Sahipsiz acil hatalar | ^issuetype = Bug AND priority >= High AND assignee is EMPTY^ |
| Onayımı bekleyenler | ^status = "In Review" AND assignee = currentUser()^ |
| 10 gündür kıpırdamayanlar | ^updated <= -10d AND statusCategory = "In Progress"^ |

!ornek Can’ın gösterge panelinde “10 gündür kıpırdamayanlar” listesi normalde boştur. Bir satır görünür görünmez konuşulacak konu bellidir. En iyi liste, **boş olduğunda iyi haber veren** listedir.

!dikkat Sürekli dolu ve uzun bir liste göz ardı edilir. Filtreyi, en çok 10 kayıt çıkacak kadar daralt.
`, ['Filter Results’ta satırların sırası nereden belirlenir?', 'Filtrenin ORDER BY bölümünden', 'Gösterge paneli düzeninden', 'Profil ayarından', 'İş kaydı (Issue) numarasından', 'Bilgi kutusu, filtrenin sıralamasını kullanır.']);

t('pie-chart', 'Pasta Grafik (Pie Chart)', 4, `
**Cevapladığı soru:** “Bir bütün, parçalara nasıl bölünüyor?”

:::chart pie Açık sprintte 30 iş: yarısı bitmiş
:::

## Ne zaman uygun?
- Parça sayısı **az** (en çok 5) ve biri belirgin biçimde büyükse.
- Toplam anlamlıysa: “30 işin yarısı bitti.”

## Ne zaman uygun değil?
| Durum | Daha iyisi |
| 12 kişi, benzer dilimler | Two Dimensional tablo |
| Zaman içinde değişim | Created vs Resolved |
| Tam sayıya ihtiyaç var | Issue Statistics bilgi kutusu |

Göz, benzer büyüklükteki dilimleri ayırt edemez. %18 ile %21’i pastada seçemezsin, tabloda hemen görürsün.

## Kurulum
1. Bilgi kutusu (Gadget) ekle → **Pie Chart**.
2. Kaynak filtre: ^sprint in openSprints() AND project = ABC^.
3. **Statistic type:** statü (Status).
4. Dilime tıklayınca o iş kayıtlarının (issue) listesi açılır; gösterge panelini (dashboard) toplantıda kullanırken bundan yararlan.

## Yararlı eşleşmeler
| Statistic type | Ortaya çıkan soru |
| Bileşen (Component) | Hatalar tek yerde mi toplanıyor? |
| Çözüm (Resolution) | Kapanan işlerin ne kadarı Duplicate? |
| Bildiren kişi (Reporter) | İstekler kimden geliyor? |
| Öncelik (Priority) | Her şey mi acil? |

!ornek Kapanan hataların pastasında “Duplicate” dilimi %30 çıkar. Ekip hata açma ekranına “Önce arama yaptım” onayı ekler; sonraki ay oran %12’ye iner.
`, ['Pasta grafik hangi durumda zayıf kalır?', 'Benzer büyüklükte çok sayıda dilim varsa', 'Üç dilim varsa', 'Bir dilim çok büyükse', 'Toplam biliniyorsa', 'Göz yakın açıları ayırt edemez; tablo ya da çubuk kullan.']);

t('created-vs-resolved', 'Oluşturulan ve Çözülen (Created vs Resolved)', 4, `
**Cevapladığı soru:** “Gelen işi eritebiliyor muyuz?”

:::chart cvr Altıncı haftada çözülen toplamı, oluşturulanı geçiyor
:::

## Nasıl okunur?
- **Oluşturulan üstte, ara açılıyor:** birikim var. Ya kapasite ya önceliklendirme sorunu.
- **Çizgiler paralel:** denge var; eski birikim ise duruyor.
- **Çözülen üstte:** birikim eriyor.

Örnekte 3. haftada fark 29 − 20 = 9 iken 6. haftada çözülen 55, oluşturulan 52’dir: ekip yeni gelenleri kapatmış, eski birikimden de 3 iş eritmiştir.

## Kurulum
1. Bilgi kutusu (Gadget) → **Created vs. Resolved Chart**.
2. Filtre: yalnızca hata (Bug). Bütün tipleri koyarsan planlanan yeni işler “sorun” gibi görünür.
3. **Period:** Weekly. **Days previously:** 90.
4. **Cumulative totals:** Yes.
5. **Display versions:** Major only; sürüm tarihlerini çizgi üzerinde gösterir.

## Yorumlarken dikkat
| Görünen | Gerçek olabilir |
| Çözülen bir günde fırladı | Toplu kapatma yapıldı |
| Çözülen hiç artmıyor | İş akışı (Workflow) çözüm (Resolution) atamıyor |
| Oluşturulan azaldı | Kalite arttı **ya da** test azaldı |

!dikkat Bu grafik statüye değil **Çözüm** (Resolution) alanına bakar. Pano DONE dolu ama çizgi düzse önce [Çözüm yönetimi](#workflow-resolution) sayfasına git.
`, ['Çözülen çizgisi düz ama panoda Done kartları var. Neden?', 'Çözüm alanı atanmıyor', 'Dönem kısadır', 'Filtre özeldir', 'Renkler karışmıştır', 'Bilgi kutusu, çözülmüş saymak için çözüm tarihine bakar.']);

t('average-age', 'Ortalama Yaş Grafiği (Average Age Chart)', 4, `
**Cevapladığı soru:** “Açık işler ne kadar zamandır bekliyor?” Her çubuk, o dönemde **çözülmemiş** kayıtların ortalama yaşını gün olarak gösterir.

:::chart age Nisan’da 26 güne çıkan ortalama, temizlikten sonra 18’e inmiş
:::

## Nasıl okunur?
- **Yükseliyor:** Eski işler duruyor, yeniler öne geçiyor.
- **Düşüyor:** Eskiler kapatılıyor **ya da** çok sayıda yeni iş geldi. Hangisi olduğunu Created vs Resolved ile doğrula.

Yeni işlerin yaşı 0 olduğu için iş akını ortalamayı yapay düşürür. Bu yüzden tek başına “iyileşme” kanıtı değildir.

## Kurulum
1. Bilgi kutusu (Gadget) → **Average Age Chart**.
2. Filtre: ^project = ABC AND issuetype = Bug^ (açık/kapalı ayrımını bilgi kutusu yapar).
3. **Period:** Monthly, **Days previously:** 180.

## Benzer üç bilgi kutusu
| Bilgi kutusu (Gadget) | Neyi ölçer? |
| Average Age | Hâlâ **açık** işlerin yaşı |
| Resolution Time | **Kapanan** işlerin çözüm süresi |
| Time Since | Seçilen tarih alanından bu yana kaç kayıt var? |

## Eyleme çevirme
Ortalama yükselince en yaşlı on işi aç ve her biri için karar ver: yap, başkasına ver ya da **Won’t Do** olarak kapat.

:::jql
resolution is EMPTY AND issuetype = Bug ORDER BY created ASC
:::

!ornek Ekip “2 yıldır açık” 40 hatayı tek toplantıda inceler: 31’i artık geçerli değildir. Kapatılır, ortalama 26 günden 18’e iner. Daha önemlisi, listede kalan dokuz iş artık gerçekten iştir.
`, ['Average Age düştü. Tek başına iyileşme kanıtı mıdır?', 'Hayır, çok sayıda yeni iş de ortalamayı düşürür', 'Evet, her zaman', 'Evet, ekip büyümüştür', 'Hayır, bilgi kutusu yalnızca büyük iş (Epic) sayar', 'Yeni kayıtların yaşı sıfır olduğu için ortalamayı aşağı çeker.']);

t('burndown-gadget', 'Sprint Kalan İş Grafiği (Sprint Burndown)', 5, `
**Cevapladığı soru:** “Bu hızla sprint sonunda biter mi?”

:::chart burndown Gerçek çizgi ilk yarıda idealin üstünde, sonra yaklaşıyor
:::

## Okuma rehberi
| Şekil | Anlam | Yapılacak |
| Gerçek çizgi idealin altında | İleridesiniz | Kalite ve sıradaki iş |
| İdealin üstünde, paralel | Küçük gecikme | En değerliye odaklan |
| Günlerce düz | Hiçbir iş **bitmiyor** | İşler büyük veya engelli |
| Ani yükseliş | Kapsam eklendi | Ürün sahibi (Product Owner) ile konuş |
| Son gün dik iniş | Kartlar topluca kapatıldı | Günlük güncelle |

Örnekte ilk iki gün düzdür, düşüş 3. günde başlar ve 10. günde 3 puan kalır. Sprint hedefi küçük bir işle kaçmış olabilir ya da hedef dışı bir iş kalmıştır; grafik bunu söylemez, panoya bakılır.

## Kurulum
1. Bilgi kutusu (Gadget) → **Sprint Burndown Gadget**.
2. **Pano** (Board) seç, **Sprint:** “Next Sprint Due (auto)”. Böylece her sprintte kendiliğinden yenilenir.
3. Kaydet.

Ayrıntılı rapor: proje → **Reports → Burndown chart**. Burada hangi işin ne zaman eklendiği ve çıkarıldığı tablo olarak yazar.

## Ön koşullar
- İşler sprint **başlamadan** tahmin edilmiş olmalı.
- Kart “Done”a iş bittiği gün taşınmalı.
- Panonun en sağ kolonu gerçekten bitiş statüsüne eşli olmalı.
- **Working days** ayarında tatiller tanımlı olmalı.

!dikkat Kalan iş grafiği (Burndown) ekip içi bir araçtır. Yöneticinin her gün “çizgi neden yukarıda?” diye sorması, kartların erken kapatılmasına yol açar.
`, ['Kalan iş grafiğinin üç gün düz gitmesi genellikle ne anlatır?', 'İşler başlamış ama hiçbiri bitmiyor', 'Ekip tatilde değilse hızlanıyor', 'Sprint bitti', 'Puanlar yanlış renkte', 'Puan yalnızca iş tamamen bitince düşer.'],
['Çizginin aniden yukarı çıkmasının nedeni nedir?', 'Sprinte yeni iş eklenmesi', 'Bir işin bitmesi', 'Sprintin kapanması', 'Bilgi kutusu yenilenmesi', 'Kalan iş toplamı artmıştır: kapsam değişikliği.']);

t('velocity-gadget', 'Ekip Hızı Grafiği (Velocity Chart)', 4, `
**Cevapladığı soru:** “Gelecek sprinte ne kadar iş alabiliriz?” Kavram ve hesap [Ekip hızı (Velocity)](#velocity) sayfasında; burada raporun kurulumu ve okunması var.

:::chart velocity Her sprint için iki çubuk: söz verilen ve biten
:::

## Kurulum
1. Bilgi kutusu (Gadget) → **Sprint Velocity** ya da proje → **Reports → Velocity chart**.
2. **Pano** (Board) seç.
3. Dönem: son 6–7 sprint.

## Okurken sorulacaklar
1. **Fark kapanıyor mu?** Sprint 8’de 34/26 (%76), Sprint 12’de 38/38 (%100).
2. **Tamamlanan çubuklar ne kadar oynuyor?** 26 ile 38 arasında. Plan yaparken son üç sprintin en düşüğünü de söyle.
3. **Tek uç değer var mı?** Bayram haftasına denk gelen sprinti ortalamadan çıkar.

## Commitment nasıl hesaplanır?
Sprint **başlatıldığı anda** içinde olan işlerin puanıdır. Sonradan eklenen iş “commitment”a girmez ama bitirilirse “completed”a girer. Bu yüzden completed, commitment’ı geçebilir.

## Sık sorunlar
| Görünen | Neden |
| Grafik boş | Kapanmış sprint yok ya da tahmin girilmemiş |
| Completed hep 0 | Done statüsü en sağ kolonda değil |
| Değerler beklenenden az | Puanlar alt görevlere girilmiş |
| Tek sprint iki panoda | Aynı sprint birden çok pano filtresine giriyor |

!dikkat Panonun tahmin ölçütünü (hikâye puanı ↔ saat) değiştirirsen eski sprintlerle karşılaştırma anlamsızlaşır.
`, ['Completed değeri Commitment’ı nasıl geçebilir?', 'Sprint sırasında eklenen işler de bitirilirse', 'Hesap hatasıyla', 'Alt görevler iki kez sayılırsa', 'Geçemez', 'Commitment başlangıç anında sabitlenir.']);

t('control-chart', 'Kontrol Grafiği (Control Chart)', 5, `
**Cevapladığı soru:** “Bir iş başlandıktan sonra kaç günde bitiyor ve bu ne kadar öngörülebilir?” Yatay eksen bitiş tarihi, dikey eksen süre. Her nokta bir iş ya da iş kümesidir.

:::chart control Çoğu iş 3–5 günde bitmiş; 12 günlük nokta araştırılmalı
:::

## Öğeler
- **Noktalar:** İşler. Dolu/büyük nokta birden çok işi temsil eder.
- **Ortalama çizgisi:** Seçilen dönemin genel ortalaması.
- **Hareketli ortalama:** Yakın işlerin ortalaması; eğilimi gösterir.
- **Gölge alan:** Standart sapma. Dar gölge öngörülebilir süreç demektir.

## Nasıl okunur?
1. Önce **dağılıma** bak. 2–20 gün arası saçılan noktalarda ortalama (ör. 7) hiçbir işi temsil etmez.
2. En yukarıdaki noktaya tıkla, işi aç: engel mi vardı, iş mi büyüktü?
3. Hareketli ortalamanın yönünü gör: iniyor mu?

## Kurulum
1. Proje → **Reports → Control chart** (company-managed). Ekip yönetimli projede (Team-managed) **Cycle time report** benzer bilgiyi verir.
2. **Columns:** süreyi hangi kolonlar sayacak? Çalışma süresi (Cycle time) için In Progress’ten başlayıp Done’dan önce bitir. “To Do”yu dahil edersen toplam süreye (lead time) yaklaşırsın.
3. **Timeframe:** son 1–3 ay.
4. **Hızlı filtre** (Quick filter) ile yalnızca hata (Bug) ya da yalnızca hikâyeye (Story) bak.

## Karara çevirme
Örnekte 12 günlük iş incelenir: kod 2 günde bitmiş, dokuz gün banka onayı beklemiş. Ekip “Dış onay” için ayrı bir statü açar. Gecikme artık gizli değil, ölçülüdür.

!dikkat Kartları topluca cuma günü taşıyan ekipte tüm noktalar cumaya dizilir ve süreler uzun çıkar. Rapor değil, alışkanlık yanlıştır.
`, ['Noktaların dar bir bantta toplanması ne anlama gelir?', 'Sürecin öngörülebilir olduğu', 'İşlerin zor olduğu', 'Ekibin küçük olduğu', 'Verinin eksik olduğu', 'Dağılım ne kadar darsa verilen söz o kadar güvenilirdir.']);

t('cfd-gadget', 'Kümülatif Akış kutusu (Cumulative Flow gadget)', 3, `
**Cevapladığı soru:** “İş hangi aşamada birikiyor?” Grafiğin okunuşu [Kanban modülünde](#cfd) ayrıntılıdır; burada gösterge paneline (dashboard) yerleştirme ve hızlı yorum var.

:::chart cfd Gösterge panelindeki görünüm
:::

## Kurulum
1. Bilgi kutusu (Gadget) → **Cumulative Flow Diagram**.
2. **Pano** (Board) seç. Şirket yönetimli (Company-managed) panolar listelenir.
3. **Columns:** iş listesini (Backlog) çıkar; yoksa üst şerit her şeyi ezer.
4. **Timeframe:** Past month.
5. Genişlet: bu bilgi kutusu dar kolonda okunmaz, tam satır ver.

## 10 saniyelik yorum
1. Orta şeritler **kalınlaşıyor mu?** Evet: başlamayı durdur, bitirmeye yardım et.
2. Done **yükseliyor mu?** Hayır: engel ara.
3. En üst çizgi Done’dan hızlı mı yükseliyor? Evet: önceliklendirme toplantısı yap.

## Kalan iş grafiği (Burndown) mı, CFD mi?
| | Kalan iş grafiği (Burndown) | CFD |
| Çalışma biçimi | Sprint | Sürekli akış, sprint de olur |
| Gösterdiği | Kalan iş | Her aşamadaki iş |
| Tıkanmanın **yerini** gösterir mi? | Hayır | Evet |

!ipucu İki grafiği yan yana koy: kalan iş grafiği “yetişmiyoruz” der, CFD “çünkü testte 6 iş bekliyor” diye tamamlar.
`, ['CFD’nin kalan iş grafiğine göre ek olarak gösterdiği nedir?', 'Tıkanmanın hangi aşamada olduğu', 'Kişilerin performansı', 'Bütçe', 'Sürüm notları', 'Şeritler statülere ayrıldığı için birikim yeri görünür.']);

t('two-dimensional', 'İki Boyutlu Filtre İstatistiği (Two Dimensional Filter Statistics)', 4, `
**Cevapladığı soru:** “İki özelliğe göre birlikte bakınca dağılım nasıl?” Basit ama en çok bilgi veren bilgi kutularından (gadget) biridir: bir pivot tablo.

:::chart two Kişi × statü: Mert’in bekleyen işi diğerlerinden fazla
:::

## Kurulum
1. Bilgi kutusu (Gadget) → **Two Dimensional Filter Statistics**.
2. Filtre: ^project = ABC AND sprint in openSprints()^.
3. **X axis:** Statü (Status). **Y axis:** Atanan kişi (Assignee).
4. **Sort by:** Total, Descending.
5. **Show totals:** Yes. **Number of results:** 10.

Hücredeki sayıya tıklayınca o kesişimdeki iş kaydı (issue) listesi açılır.

## Yararlı eşleştirmeler
| Satır × sütun | Ortaya çıkan soru |
| Atanan kişi × statü | Yük dengeli mi, kim tıkandı? |
| Bileşen (Component) × öncelik (Priority) | Ağır hatalar nerede? |
| Düzeltme sürümü (Fix version) × statü | Hangi sürüm ne kadar hazır? |
| Bildiren kişi (Reporter) × çözüm (Resolution) | Kimin açtıkları geçersiz kapanıyor? |
| Space × iş tipi (Issue type) | Ekipler zamanı neye harcıyor? |

## Örneği yorumlayalım
Zeynep’in Done’ı 0’dır; ama Zeynep test yapar, işler başkasının adına kapanır. Sayı, kişi değil **rol** farkını gösteriyor olabilir. Mert’in 4 bekleyen işi ise gerçek bir soru: iki tanesi Can’a geçebilir mi?

!dikkat Atanan kişi tablosunu performans karnesi olarak kullanma. İnsanlar kolay işi seçmeye, başkasına yardım etmemeye başlar. Tablonun amacı **işi** dengelemektir.
`, ['Bileşen × öncelik tablosu hangi soruya cevap verir?', 'Ağır hatalar hangi bileşende?', 'Sprint ne zaman bitiyor?', 'Kim izinde?', 'Hangi filtre paylaşılmış?', 'Satır bileşeni, sütun önceliği verir; kesişim yoğunluğu gösterir.']);
})();

/* ===== Jira Automation ===== */
(() => {
const { module, topic: t } = JA;
module({ id: 'automation', key: 'OTO', level: 3, title: 'Jira Otomasyonu (Automation)', desc: 'Tekrarlayan işleri kurallara bırak. Parçaları öğren, sonra altı hazır kuralı kendi projene uyarlayarak kur.' });

t('automation-nedir', 'Otomasyon nedir? (Automation)', 7, `
Jira otomasyon (Automation), **kod yazmadan** kural kurmanı sağlar: “Şu olduğunda, koşul uyuyorsa, şunu yap.” Hatırlamaya dayanan işleri insanların omzundan alır.

:::rule Bir kuralın okunuşu
T: Work item created|Yeni issue açıldığında
C: Work type equals Bug|Tipi hata ise
A: Assign to component lead|Bileşen sorumlusuna ata
A: Add comment|“Merhaba {{issue.reporter.displayName}}, hata alındı.”
:::

## Dört yapı taşı
| Parça | Soru | Zorunlu mu? |
| [Tetikleyici (Trigger)](#automation-trigger) | Ne zaman? | Evet, bir tane |
| [Koşul (Condition)](#automation-condition) | Hangi şartla? | Hayır |
| [Dal (Branch)](#automation-branch) | Hangi ilişkili kayıtlar? | Hayır |
| [Eylem (Action)](#automation-action) | Ne yapılsın? | Evet, en az bir |

## Kurallar nerede?
| Kapsam | Yer | Kim? |
| Tek proje | Space settings → **Automation** | Proje yöneticisi |
| Birden çok proje ya da site | Settings → System → **Global automation** | Jira yöneticisi |

## Kullanım kotası
!degisti Atlassian, kotayı “kural çalışması” yerine **adım (step)** üzerinden ölçmeye geçti ve 3 Aralık 2026’da kullanıma dayalı faturalama başladı. Tetikleyici, koşul, dal, döngü ve eylem birer adım sayılır.

| Jira planı | Aylık adım hakkı |
| Free | 150 (abonelik başına) |
| Standard | Kullanıcı başına 400 |
| Premium | Kullanıcı başına 750 |
| Enterprise | Kullanıcı başına 1.000 |

Haklar kuruluşta ortak havuzda toplanır. Jira Service Management’ın hakları ayrıdır ve daha yüksektir. Güncel değerler: [Automation usage](https://support.atlassian.com/cloud-automation/docs/how-is-my-usage-calculated/).

!ornek 20 kullanıcılı Standard sitede 8.000 adım vardır. Günde 50 iş kaydı (issue) açılan projede 4 adımlı bir kural 30 günde 50 × 4 × 30 = **6.000** adım harcar. Koşulu en başa koyup gereksiz çalışmayı erken bitirmek doğrudan maliyeti düşürür.

## İlk kural için üç öneri
1. Kütüphanedeki (**Templates**) hazır kuraldan başla.
2. Tek bir işi yapsın.
3. Açıklamasına amacını ve sahibini yaz.

!dc Data Center’da otomasyon 9.0’dan itibaren ürünün içindedir; kota yoktur ama sunucu kaynağını sen karşılarsın.
`, ['Bir kuralda hangi iki parça zorunludur?', 'Tetikleyici ve eylem', 'Koşul ve dal', 'Dal ve tetikleyici', 'Koşul ve eylem', 'Ne zaman ve ne yapılacağı belli olmalıdır; koşul ve dal isteğe bağlıdır.'],
['Adım tasarrufu için ne yapılmalıdır?', 'Koşulları mümkün olduğunca başa koymak', 'Daha çok eylem eklemek', 'Her kuralı global yapmak', 'Denetim kaydını (Audit log) kapatmak', 'Koşul sağlanmazsa kural durur, sonraki adımlar sayılmaz.']);

t('automation-trigger', 'Tetikleyici (Trigger)', 5, `
Tetikleyici (Trigger), kuralı **başlatan olaydır**. Her kuralda tam bir tane bulunur ve kuralın hangi iş kaydı (issue) ile çalışacağını belirler.

## Sık kullanılan tetikleyiciler
| Tetikleyici | Ne zaman çalışır? | Örnek |
| Work item created | Yeni kayıt açılınca | Otomatik atama |
| Work item transitioned | Statü değişince (from/to seçilir) | Done’a geçince büyük işi (Epic) kontrol et |
| Field value changed | Seçilen alan değişince | Priority High olunca bildir |
| Work item commented | Yorum yazılınca | Müşteri yanıt verince ilerlet |
| Scheduled | Belirli aralık ya da cron | Her sabah 09.00 |
| Manual trigger | Kullanıcı düğmeye basınca | “Destek paketini oluştur” |
| Incoming webhook | Dış sistem çağırınca | İzleme aracından hata açma |
| Sprint started / completed, Version released | Sprint ve sürüm olayları | Duyuru gönder |

(Ekranında “Issue created” gibi eski adları görebilirsin.)

## Olay mı, zamanlama mı?
- **Bir şey olunca** tepki: olay tetikleyicisi.
- **Bir şey olmayınca** tepki (gecikme, hareketsizlik): **Scheduled**. “Due date geçti” bir olay değildir; kimse bir düğmeye basmaz. Bunu her gün bakan bir kural yakalar.

## Scheduled + JQL
Zamanlanmış kurala JQL eklersen kural, bulunan **her kayıt için** ayrı çalışır:

:::rule Her iş günü 09.00
T: Scheduled|Her gün 09.00 · JQL: due < startOfDay() AND resolution is EMPTY
A: Add comment|Bitiş tarihi geçti.
:::

!dikkat “Only include work items that have changed since the last run” kutusu işaretliyse, aradan beri değişmeyen kayıtlar **atlanır**. Hareketsiz işleri arayan kuralda bu kutuyu mutlaka kapat.

!ipucu “Work item transitioned” ile “Field value changed: Statü (Status)” benzer çalışır. İlkini seç: from/to alanları sayesinde kural gereksiz yere başlamaz.
`, ['Bitiş tarihi geçen işleri yakalamak için hangi tetikleyici gerekir?', 'Scheduled', 'Work item created', 'Manual trigger', 'Work item commented', 'Tarihin geçmesi bir kullanıcı olayı değildir; düzenli kontrol gerekir.']);

t('automation-condition', 'Koşul (Condition)', 5, `
Koşul (Condition), kuralın **devam edip etmeyeceğine** karar veren kapıdır. Sağlanmazsa kural o noktada sessizce durur; denetim kaydında (Audit log) “No actions performed” görünür.

## Koşul türleri
| Koşul | Kullanım |
| Work item fields condition | Alan karşılaştırması: Priority equals High |
| JQL koşulu | Karmaşık şartları tek satırda yazmak |
| Related work items condition | “Bütün alt görevler Done ise” |
| User condition | “Değişikliği yapan Developers rolündeyse” |
| {{smart values}} koşulu | Metin/sayı karşılaştırması, regex |
| If / else block | Duruma göre farklı yollar |

## If / else örneği
:::rule Öncelik neyse ona göre davran
T: Work item created
C: If: Priority = Highest
 A: Send Slack message|#nobet kanalına
 A: Assign|Nöbetçi kişiye
C: Else if: Priority = High
 A: Assign|Component lead
C: Else
 A: Add label|^triage^
:::

## JQL koşulu mu, alan koşulu (fields condition) mu?
Tek alan için **alan koşulu** okunurdur. Üç ve üzeri şart için **JQL koşulu** kullan:

:::text
project = ABC AND issuetype = Bug AND priority >= High AND assignee is EMPTY
:::

## Sıralama ilkesi
1. En çok eleyen koşul **en üstte**. İş kayıtlarının (Issue) %90’ını eleyen koşul, adım tüketimini de düşürür.
2. Ucuz kontrol önce (alan), pahalı kontrol sonra (ilişkili kayıtlar).
3. Koşulu tetikleyiciye taşıyabiliyorsan taşı: “transitioned **to** Done”.

!dikkat Koşul, kuralın **o anki** değerine bakar. Önceki eylemde değişen alanı kontrol edeceksen araya **Re-fetch work item data** eylemi koy; yoksa eski değeri görür.
`, ['Önceki eylemin değiştirdiği değeri koşulda görmek için ne eklenir?', 'Re-fetch work item data', 'Scheduled', 'İkinci bir tetikleyici (trigger)', 'Delete work item', 'Kural başta okuduğu veriyi kullanır; yeniden okutmak gerekir.']);

t('automation-branch', 'Dal (Branch)', 5, `
Dal (Branch), eylemleri tetikleyen kayıttan **başka kayıtlara** uygulamanı sağlar: üst iş, alt görevler, bağlantılı işler ya da bir JQL’in sonucu.

:::rule Üst iş kapanınca alt görevleri kapat
T: Work item transitioned|To: Done
C: Work type is not Sub-task
B: For: Subtasks|Her alt görev için ayrı ayrı
 C: statusCategory != Done
 A: Transition work item|Done
:::

## Dal türleri
| Related work items | Kapsam |
| Üst iş (Parent) | Üst kayıt (büyük iş dahil) |
| Alt görevler (Subtasks) / Child work items | Alt kayıtlar |
| Linked work items | Seçilen bağlantı türündekiler |
| Most recently created | Kuralın az önce oluşturduğu kayıt |
| Current work item | Tetikleyen kayıt |
| JQL | Herhangi bir sorgunun sonucu |
| Advanced branching | Sürüm, liste, akıllı değer (smart value) üzerinde döngü |

## Bilmen gereken üç davranış
1. **Dalın içinde {{issue}} değişir.** Artık daldaki kaydı gösterir. Tetikleyen kayda ^{{triggerIssue}}^ ile ulaşılır.
2. **Dal tek kayıt döndürmüyorsa paralel işler.** Dalın dışındaki eylemler, dal bitmeden çalışabilir. Dal sonucuna dayanan eylemi dalın **içine** yaz.
3. **Dal içinde dal açılamaz.** Gerekirse ikinci kural kurulur.

!ornek ABC-16 çözüldüğünde, engellediği ABC-11’e haber gitmesi isteniyor. Dal: Linked work items → “blocks”. Eylem: yorum, “{{triggerIssue.key}} çözüldü, artık başlayabilirsin.” Elif engelin kalktığını sormadan öğrenir.

!dikkat JQL dalı 200 kayıt döndürüyorsa içindeki her eylem 200 kez çalışır ve adım kotasına öyle yansır. Dal sorgusunu dar tut.
`, ['Dal içinde tetikleyen kayda nasıl ulaşılır?', '{{triggerIssue}}', '{{issue}}', '{{parent}}', '{{user}}', 'Dal içinde {{issue}} daldaki kaydı temsil eder.']);

t('automation-action', 'Eylem (Action)', 4, `
Eylem (Action), kuralın **yaptığı iştir**. Bir kuralda birden çok eylem olabilir, yukarıdan aşağıya çalışır.

## Eylem aileleri
| Aile | Eylemler |
| Kayıt | Edit, geçiş (Transition), Assign, Create, Clone, Link, Create subtasks |
| İletişim | Add comment, Send email, Slack/Teams message |
| Dış sistem | Send web request |
| Veri | Create variable, Lookup work items, Re-fetch |
| Yazılım | Create sprint/version, geliştirme araçları eylemleri |

## Edit work item: iki biçim
Basit alanlar listeden seçilir. Karmaşık güncelleme için **More options → Additional fields** kutusuna JSON yazılır:

:::json
{
  "fields": {
    "labels": ["otomatik", "triage"],
    "duedate": "{{now.plusDays(3).jiraDate}}"
  }
}
:::

## Kopya güncellemeyi önleme
^labels^ alanına ^fields^ ile yazmak **eskileri siler**. Ekleme yapmak istersen ^update^ kullan:

:::json
{ "update": { "labels": [ { "add": "otomatik" } ] } }
:::

## Lookup work items
JQL ile en çok 100 kaydı listeye alır; sonraki eylemde topluca kullanılır. Günlük özet e-postası için idealdir:

:::smart
Geciken {{lookupIssues.size}} iş var:
{{#lookupIssues}}
- {{key}} {{summary}} ({{assignee.displayName}})
{{/}}
:::

Her kayıt için ayrı e-posta yerine tek özet: okuyanın gelen kutusu da kotan da rahatlar.

!dikkat Eylemler, kuralın **Rule actor** kullanıcısının yetkisiyle çalışır (varsayılan: Automation for Jira). Bu kullanıcının projede izni yoksa eylem hata verir.
`, ['“fields” ile etiketler (labels) yazmanın riski nedir?', 'Var olan etiketleri siler', 'İş kaydını (Issue) siler', 'E-posta gönderir', 'Risk yoktur', 'Üzerine yazar. Eklemek için “update … add” kullanılır.']);

t('rule-olusturma', 'Kural oluşturma (Create rule)', 5, `
Uygulama: “Hata (Bug) açıldığında önceliği Highest ise ekibe haber ver.”

## Adımlar
1. Space settings → **Automation** → **Create rule** (boş kural) ya da **Templates**.
2. **Tetikleyici** (Trigger): Work item created.
3. **+ Add component → IF: Condition** → Work item fields condition → Work type **equals** hata.
4. Bir koşul daha: Öncelik (Priority) **equals** Highest.
5. **THEN: Action** → **Send email** (ya da Slack).
  - To: rol veya grup
  - Subject: ^[{{issue.key}}] Kritik hata: {{issue.summary}}^
6. **Rule details:** ad, açıklama, sahip, hata bildirimi.
7. **Turn on rule**.

:::rule Sonuç
T: Work item created
C: Work type equals Bug
C: Priority equals Highest
A: Send email|ABC geliştiricilerine: {{issue.url}}
:::

## Rule details’ta atlanmaması gerekenler
| Alan | Neden? |
| Name | “ABC · Kritik hata bildirimi”; tetik + sonuç anlaşılmalı |
| Description | Neden kuruldu, kim istedi? |
| Owner | Hata e-postası kime gidecek? |
| Notify on error | İlk hatada haber ver |
| Who can edit | Kazara değişikliği önler |
| Allow rule trigger | Başka kuralın bu kuralı başlatmasına izin; gerekmedikçe **kapalı** |

## Yazmadan önce sına
Kuralı Türkçe tek cümleyle söyle. “ve” kelimesi üçten fazla geçiyorsa muhtemelen iki ayrı kuraldır.

!ipucu Cloud’da kuralı doğal dille tarif edip taslak ürettiren yapay zekâ desteği bulunabilir. Ürettiği kuralı açmadan önce kapsamını ve koşullarını satır satır oku.
`, ['“Allow rule trigger” neden varsayılan olarak kapalı tutulmalıdır?', 'Kuralların birbirini sonsuz tetiklemesini önlemek için', 'Lisans gerektirdiği için', 'E-postaları durdurduğu için', 'Kuralı sildiği için', 'Başka kuralların yaptığı değişiklikle çalışmak döngüye yol açabilir.']);

t('rule-duzenleme', 'Kural düzenleme (Edit rule)', 4, `
## Düzenleme
1. Automation → kurala tıkla.
2. Bir bileşene tıklayınca sağda ayarı açılır; değiştir, **Next/Save**.
3. Bileşen eklemek için aradaki **+**, sırasını değiştirmek için sürükle.
4. **Update** (ya da Publish changes) ile yayımla. O ana kadar eski sürüm çalışır.

## Kuralı çoğaltma ve taşıma
| İhtiyaç | İşlem |
| Benzer kural | **… → Copy** |
| Yedek almak, başka siteye taşımak | **Export** (JSON) ve **Import** |
| Birden çok projede çalışsın | Jira yöneticisi **Scope**’u değiştirir |
| Geçici durdurmak | Aç/kapat düğmesi |

## Güvenli değişiklik sırası
1. Kuralı **kopyala**, kopyayı düzenle.
2. Kopyanın koşuluna geçici sınır koy: ^key = ABC-99^.
3. Dene, denetim kaydını (Audit log) oku.
4. Sınırı kaldır, kopyayı aç, eskisini **kapat**.
5. Bir hafta sonra eskisini sil.

## Bakım
Yılda birkaç kez otomasyon listesini tara:

- Son 90 günde hiç çalışmayan kural var mı?
- Sahibi ayrılmış kural var mı?
- Aynı işi yapan iki kural var mı?
- En çok adım harcayan beş kural hangileri? (**Usage** sekmesi)

!ornek Ekip, aynı iş kaydına (issue) iki farklı kişinin atandığını görür. Nedeni, iki yıl arayla kurulmuş iki “otomatik atama” kuralıdır. Kural adları “Kural 7” ve “test kopya” olduğu için kimse fark etmemişti.

!dikkat Statü, alan ya da proje adı değişince kurallar sessizce bozulabilir. İş akışı (Workflow) değişikliği yaptığın gün denetim kaydına bak.
`, ['Çalışan bir kuralı değiştirmenin en güvenli yolu nedir?', 'Kopyalayıp dar kapsamda denedikten sonra değiştirmek', 'Canlıda doğrudan değiştirmek', 'Silip yeniden yazmak', 'Bütün kuralları kapatmak', 'Deneme, etkilenecek kayıt sayısını sınırlar.']);

t('rule-calistirma', 'Kural çalıştırma ve test (Run rule)', 4, `
Kuralın doğru çalıştığını varsayma; **küçük bir alanda kanıtla**.

## Çalıştırma yolları
| Yol | Nasıl? |
| Olayla | Deneme iş kaydında (issue) tetikleyici olayı gerçekleştir |
| Elle | Manual trigger: issue → **Automation** paneli → kuralı seç |
| Zamanlı | **Run rule** düğmesiyle beklemeden çalıştır |
| Toplu | Scheduled + JQL ile bir kez çalıştır |

## Test tekniği: Log action
Kurala **Log action** eylemi ekle; değerleri denetim kaydına (Audit log) yazdırır, kimseyi rahatsız etmez.

:::smart
Atanan: {{issue.assignee.displayName}}
Bitiş: {{issue.duedate}}
Bulunan: {{lookupIssues.size}}
:::

## Test listesi
1. Koşulu **sağlayan** kayıtla dene.
2. **Sağlamayan** kayıtla dene; çalışmaması da test edilir.
3. Boş alanlı kayıtla dene (atanan kişi yok, Due date yok).
4. Yetkisi az bir kullanıcının değişikliğiyle dene.
5. Aynı olayı iki kez yap; iki yorum mu yazıyor?

## Manual trigger’ın güzel kullanımları
- Destek temsilcisinin tek tıkla hata şablonu oluşturması
- Ürün sahibinin “Lansman kontrol listesi” alt görevlerini açması
- **User input** ile çalışırken bilgi sorması: “Hangi sürüm?”

!dikkat Scheduled kuralı denemek için **Run rule** dediğinde gerçek kayıtlar değişir. Önce JQL’i arama ekranında çalıştırıp kaç kayıt geldiğini gör, eylemi geçici olarak **Log action** yap.
`, ['Kuralı kimseye bildirim göndermeden denemek için hangi eylem kullanılır?', 'Log action', 'Send email', 'Delete work item', 'Geçiş (Transition)', 'Log action değerleri yalnızca denetim kaydına yazar.']);

t('automation-audit-log', 'Kural günlüğü (Audit Log)', 4, `
Her kural çalıştığında günlüğe bir satır düşer. “Kural neden çalışmadı?” sorusunun cevabı hemen her zaman buradadır: Automation → **Audit log** ya da kuralın kendi **Denetim kaydı** (Audit log) sekmesi.

## Durumlar
| Durum | Anlamı | Yapılacak |
| Success | Eylemler tamamlandı | Yok |
| No actions performed | Koşul sağlanmadı | Beklenen mi, kontrol et |
| Some errors | Bir kısmı başarısız | Satırı aç, mesajı oku |
| Failure | Kural durdu | Hemen düzelt |
| Throttled / limit | Kota veya servis sınırı | Kural kapsamını daralt |
| **Kayıt yok** | Tetikleyici hiç çalışmadı | Kapsam, açık mı, tetikleyici doğru mu? |

## Sorun giderme yolu
:::flow Kural çalışmadı: hangi adımdayız?
Kayıt var mı?, Koşul geçti mi?, Eylem hata verdi mi?, Düzelt
:::

1. Satır yoksa: kural açık mı, **Scope** bu projeyi kapsıyor mu, olay gerçekten gerçekleşti mi?
2. “No actions” ise: koşulu o iş kaydının (issue) değerleriyle karşılaştır.
3. Hata varsa: ayrıntıdaki mesajı oku.

## Sık görülen hatalar
| Mesajın özü | Neden |
| Field cannot be set / not on screen | Alan o tipin ekranında yok |
| Destination status could not be resolved | İş akışında (Workflow) geçiş yok |
| No permission | Rule actor’ın izni eksik |
| User not found / cannot be assigned | Kişi atanabilir değil |
| Loop detected | Kurallar birbirini tetikliyor |

!not Günlük sınırlı süre saklanır. Uzun süreli kanıt gerekiyorsa kurala yorum veya özel alan yazan bir eylem ekle.
`, ['Denetim kaydında hiç kayıt yoksa ilk ihtimal nedir?', 'Tetikleyici çalışmadı ya da kapsam dışında', 'Koşul sağlanmadı', 'Eylem hata verdi', 'Kota doldu ama eylem çalıştı', 'Koşul sağlanmadığında bile “No actions performed” satırı düşer.']);

t('smart-values', 'Akıllı Değerler (Smart Values)', 7, `
Akıllı değer (Smart value), kuralın çalıştığı anda **gerçek veriyle değişen yer tutucudur**. Çift süslü parantezle yazılır: ^{{issue.key}}^ → ABC-11.

## Temel değerler
| Akıllı değer (Smart value) | Sonuç |
| ^{{issue.key}}^ | ABC-11 |
| ^{{issue.summary}}^ | Kayıtlı kartla ödeme |
| ^{{issue.status.name}}^ | In Progress |
| ^{{issue.assignee.displayName}}^ | Elif Aydın |
| ^{{issue.parent.key}}^ | ABC-10 |
| ^{{issue.project.key}}^ | ABC |
| ^{{issue.url}}^ | İş kaydının (Issue) tam adresi |
| ^{{initiator.displayName}}^ | Kuralı başlatan kişi |
| ^{{comment.body}}^ | Yorumun metni |

## Tarihler
| Akıllı değer (Smart value) | Sonuç |
| ^{{now.jiraDate}}^ | 2027-03-05 |
| ^{{now.plusDays(3).jiraDate}}^ | Üç gün sonrası |
| ^{{now.plusBusinessDays(2).jiraDate}}^ | İki iş günü sonrası |
| ^{{issue.duedate.format("dd.MM.yyyy")}}^ | 10.03.2027 |
| ^{{issue.created.diff(now).days}}^ | Kaç gündür açık? |

## Boş değer ve metin işlemleri
:::smart
Merhaba {{issue.assignee.displayName|ekip}},
{{issue.summary.toUpperCase()}}
Etiketler: {{issue.labels.join(", ")}}
:::

Dikey çizgiden sonraki metin, değer **boşsa** kullanılır. Yukarıda atanan yoksa “Merhaba ekip,” yazar.

## Liste döngüsü
:::smart
{{#issue.subtasks}}
- {{key}}: {{summary}} ({{status.name}})
{{/}}
:::

^{{#liste}}^ ile ^{{/}}^ arasındaki satır her öğe için tekrarlanır. Döngünün içinde ^issue.^ öneki yazılmaz.

## Alan adını bulma
1. Özel alanlar adıyla çalışır: ^{{issue.Müşteri}}^. Aynı adda iki alan varsa kimliğini kullan: ^{{issue.customfield_10050}}^.
2. Kimliği, yönetici alan ayarları sayfasının adresinden ya da API’den öğrenir.
3. Değeri doğrulamak için kurala **Log action** ekleyip akıllı değeri yazdır.

!dikkat Akıllı değer büyük-küçük harfe duyarlı olabilir ve **yanlış yazılan değer hata vermez, boş döner**. “E-postada isim çıkmıyor” sorununun nedeni çoğunlukla budur.

!degisti Proje adı Space olsa da akıllı değerlerde ^{{project}}^ ve ^{{issue}}^ geçerlidir.
`, ['{{issue.assignee.displayName|ekip}} ifadesi atanan yoksa ne yazar?', 'ekip', 'Boş bırakır', 'Hata verir', 'null', 'Dikey çizgiden sonraki değer varsayılandır.'],
['Yanlış yazılmış bir akıllı değer ne yapar?', 'Boş döner, hata vermez', 'Kuralı durdurur', 'İş kaydını siler', 'Kendini düzeltir', 'Bu yüzden Log action ile doğrulamak gerekir.']);

t('oto-atama', 'Örnek kural: Otomatik atama', 4, `
**İhtiyaç:** Yeni hatalar panoda saatlerce sahipsiz kalıyor. Bileşenin sorumlusuna, bileşen yoksa sırayla ekibe atansın.

:::rule ABC · Yeni hatayı otomatik ata
T: Work item created
C: Work type = Bug ve Assignee is empty
C: If: Component is not empty
 A: Assign work item|Component lead
C: Else
 A: Assign work item|Grup içinde sırayla (Balanced workload / Round robin)
A: Add comment|Hata {{issue.assignee.displayName}} adına açıldı. Yanlışsa devret.
:::

## Kurulum
1. Tetikleyici (Trigger): **Work item created**.
2. Fields condition: Work type = Bug. Ardından atanan kişi (Assignee) **is empty** (elle atanmışı ezmemek için).
3. **If/else block** ekle, şart: Components is not empty.
4. If içine **Assign** → Automatic / component lead.
5. Else içine **Assign** → “User in a group/role” ve yöntem seç: Balanced workload, Random veya Round robin.
6. Atama değiştiği için yorumdan önce **Re-fetch work item data** ekle.
7. Rule details → ad ve sahip → aç.

## Yöntemlerin farkı
| Yöntem | Nasıl dağıtır? |
| Balanced workload | Açık işi en az olana (JQL ile sınırlandırılabilir) |
| Round robin | Sırayla |
| Random | Rastgele |

## Test
1. Bileşenli hata aç → bileşen sorumlusu atanmalı.
2. Bileşensiz hata aç → gruptan biri atanmalı.
3. Elle atayarak aç → dokunulmamalı.

!dikkat İzindeki kişi de sıraya girer. Ekipte bir “nöbet” grubu tut ve kuralı o gruba bağla; izin değişince kural değil grup güncellenir.
`, ['Kurala “Assignee is empty” koşulu neden eklenir?', 'Elle yapılmış atamayı ezmemek için', 'Kuralı hızlandırmak için', 'E-posta göndermek için', 'Zorunlu olduğu için', 'Kişi bilinçli atandıysa otomasyon değiştirmemelidir.']);

t('oto-oncelik', 'Örnek kural: Yüksek öncelikte yöneticiye bildirim', 4, `
**İhtiyaç:** Bir iş High veya Highest olduğunda takım lideri hemen bilsin; her küçük düzeltmede tekrar bildirim gitmesin.

:::rule ABC · Yüksek öncelik bildirimi
T: Field value changed|Alan: Priority · İşlem: Edit ve Create
C: Priority is one of High, Highest
C: JQL: resolution is EMPTY
A: Send email|Proje lideri ve nöbet grubu
A: Add label|^eskalasyon^
:::

## Kurulum
1. Tetikleyici (Trigger): **Field value changed** → Fields: Priority → For: Create work item, Edit work item.
2. Koşul (Condition): Öncelik **is one of** High, Highest.
3. Eylem (Action): **Send email**.
4. Konu ve içerik:

:::smart
Konu: [{{issue.priority.name}}] {{issue.key}} {{issue.summary}}

{{issue.key}} kaydının önceliği {{issue.priority.name}} oldu.
Atanan: {{issue.assignee.displayName|henüz kimse}}
Değiştiren: {{initiator.displayName}}
Açık kaldığı süre: {{issue.created.diff(now).hours}} saat
{{issue.url}}
:::

## Bildirim yorgunluğunu önleme
- Koşula ^labels not in (eskalasyon) OR labels is EMPTY^ ekle: aynı iş için bir kez haber gider.
- Mesai dışında yalnızca **Highest** için Slack/SMS gönder; High sabahı bekleyebilir.
- Alıcıyı kişi değil **rol** yap: “Administrators” ya da “Nöbet”.

!ornek İlk haftada günde 14 bildirim gelir ve lider e-postayı süzgece atar. Koşula ^issuetype = Bug^ eklenip High çıkarılınca haftada 2 bildirime iner ve ikisi de okunur. İyi alarm, seyrek çalan alarmdır.

Uçtan uca uygulaması: [Senaryo 5](#senaryo-otomasyon).
`, ['Aynı iş için tekrar tekrar bildirim gitmesi nasıl önlenir?', 'İlk bildirimde etiket ekleyip koşulda kontrol ederek', 'Kuralı her gün kapatıp açarak', 'İş kaydını (Issue) silerek', 'Alıcıyı kaldırarak', 'Etiket, “haber verildi” işareti olarak kullanılır.']);

t('oto-gecikme', 'Örnek kural: Bitiş tarihi (Due date) geçtiğinde uyarı', 4, `
**İhtiyaç:** Bitiş tarihi geçen işler fark edilmiyor. Atanan kişi uyarılsın, takım lideri günde **tek** özet alsın.

## Kural 1: kişiye yorum
:::rule ABC · Geciken işe yorum (bir kez)
T: Scheduled|Hafta içi 09.00 · JQL aşağıda
A: Add comment|[~accountid:{{issue.assignee.accountId}}] bitiş tarihi {{issue.duedate.format("dd.MM")}} idi. Yeni tarih verir misin?
A: Add label|^gecikme-uyarıldı^
:::

:::text
project = ABC AND due < startOfDay() AND resolution is EMPTY
AND (labels not in (gecikme-uyarıldı) OR labels is EMPTY)
:::

## Kural 2: lidere günlük özet
:::rule ABC · Gecikme özeti
T: Scheduled|Hafta içi 09.05 · JQL yok
A: Lookup work items|project = ABC AND due < startOfDay() AND resolution is EMPTY
C: {{lookupIssues.size}} greater than 0
A: Send email|Takım liderine tek liste
:::

## Kurulum notları
1. Tetikleyici (Trigger) **Scheduled** → hafta içi için Cron ya da gün seçimi kullan.
2. Kural 1’de JQL’i tetikleyiciye yaz; kural her kayıt için ayrı çalışır.
3. “Only include work items that have changed since the last run” kutusunu **kapat**. Gecikmiş iş zaten değişmeyen iştir.
4. Kural 2’de JQL’i tetikleyiciye değil **Lookup** eylemine yaz; böylece tek e-posta çıkar.

## Etiketi temizleme
Tarih ertelenince uyarı hakkı yenilensin:

:::rule ABC · Tarih değişince işareti kaldır
T: Field value changed|Due date
A: Edit work item|Labels: “gecikme-uyarıldı” kaldır
:::

!dikkat Yorumla uyarmak sorunu çözmez, görünür kılar. Aynı işler sürekli gecikiyorsa tarihler tahmin değil dilektir; planlamayı konuş.
`, ['Günde tek özet e-postası için JQL nereye yazılır?', 'Lookup work items eylemine', 'Scheduled tetikleyicisine', 'E-posta konusuna', 'Kural (Rule) adına', 'Tetikleyicide JQL olursa kural her kayıt için ayrı çalışır.']);

t('oto-epic', 'Örnek kural: İşler bitince üst işi (Epic) güncelleme', 4, `
**İhtiyaç:** Altındaki bütün işler bittiği hâlde büyük işler (Epic) aylarca “In Progress” kalıyor.

:::rule ABC · Son iş bitince büyük işi ilerlet
T: Work item transitioned|To: Done
C: Parent exists ve Work type is not Sub-task
B: For: Parent
 C: Related work items: All child work items → statusCategory = Done
 A: Transition work item|IN REVIEW
 A: Add comment|Son iş {{triggerIssue.key}} tamamlandı. Epic kapatılmaya hazır mı?
:::

## Neden doğrudan Done değil?
Büyük işin bitmesi, işlerin bitmesinden fazlasıdır: belki yeni bir iş açılacak, belki duyuru yapılacaktır. Kuralın **karar vermek yerine karar isteğini** sahibine götürmesi daha güvenlidir. Küçük ekiplerde doğrudan Done yapılabilir.

## Kurulum
1. Tetikleyici (Trigger): **Work item transitioned**, To status: Done.
2. Koşul: Work type is not Sub-task.
3. **Branch rule / related work items** → **Parent**.
4. Dalın içine **Related work items condition** → Child work items → **All match specified JQL**: ^statusCategory = Done^.
5. Eylemler: Geçiş (Transition) ve Comment.

## Tersini de düşün
Kapanmış büyük işin altına yeni iş eklenirse büyük iş yeniden açılsın:

:::rule ABC · Kapalı büyük işe iş eklenince
T: Work item created
C: Parent status category = Done
B: For: Parent
 A: Transition work item|IN PROGRESS
:::

!not Aynı mantık hikâye (Story) ile alt görevleri için de kurulabilir; dal yine üst iş (Parent), koşul “All subtasks”tır.

!dikkat Birden çok iş aynı anda topluca kapatılırsa kural her biri için çalışır ve büyük işe birkaç yorum yazabilir. Dalın içine “Büyük iş statüsü IN REVIEW değil” koşulunu ekle.
`, ['Dalın içinde hangi koşul bütün işlerin bittiğini doğrular?', 'Related work items condition: bütün çocuklar statusCategory = Done', 'Priority = High', 'Assignee is empty', 'User condition', 'Üst iş dalında, üst kaydın bütün çocukları kontrol edilir.']);

t('oto-yorum', 'Örnek kural: Statüye geçince yorum ekleme', 4, `
**İhtiyaç:** İş teste geldiğinde Zeynep neyi, nasıl test edeceğini soruyor. Statü değiştiğinde kontrol listesi kendiliğinden yazılsın ve test sorumlusu atansın.

:::rule ABC · Teste hazırlık notu
T: Work item transitioned|To: TESTING
C: Work type is one of Story, Bug
A: Assign work item|Testers rolünden, sırayla
A: Add comment|Kontrol listesi (aşağıda)
:::

:::smart
Teste hazır: {{issue.summary}}

Geliştiren: {{initiator.displayName}}
Sürüm: {{issue.fixVersions.name|belirtilmemiş}}

Kontrol listesi
- Kabul kriterleri tek tek denendi
- Android ve iOS’ta bakıldı
- Hata mesajları Türkçe ve anlaşılır
- Sonuç bu yoruma yanıt olarak yazıldı
:::

## Kurulum
1. Tetikleyici (Trigger): **Work item transitioned** → To: TESTING.
2. From alanını boş bırak; testten dönüp yeniden gelen işte de çalışsın.
3. Koşul: Hikâye (Story) veya hata (Bug).
4. **Assign**, ardından **Add comment**.

## Aynı kalıbın başka kullanımları
| Statü | Yorum |
| WAITING FOR CUSTOMER | “Yanıtınızı bekliyoruz. 5 iş günü içinde yanıt gelmezse kayıt kapanacaktır.” |
| BLOCKED | “Engelin nedenini ve kimden beklendiğini yazar mısın?” |
| DONE | “Kök nedeni bir cümleyle ekler misin?” |

!dikkat Her geçişe yorum ekleyen kural, gerçek konuşmayı boğar. Ölçü şu: bu yorumu okuyan kişi **farklı bir şey yapacak mı**? Yapmayacaksa kural değil alışkanlık gerekir.

!ipucu Sabit kontrol listesini yorum yerine **alt görev** olarak da açabilirsin; işaretlenebilir olduğu için unutulanı gösterir.
`, ['Testten dönüp tekrar gelen işlerde de kuralın çalışması için ne yapılır?', 'From alanı boş bırakılır', 'To alanı boş bırakılır', 'Kural iki kez kurulur', 'Scheduled seçilir', 'From belirtilmezse hangi statüden gelirse gelsin tetiklenir.']);

t('oto-hareketsiz', 'Örnek kural: Güncellenmeyen görevleri tespit etme', 4, `
**İhtiyaç:** “In Progress”te görünen ama kimsenin dokunmadığı işler panoyu yalancı çıkarıyor. 5 iş günüdür hareketsizse sor, 10 gün olursa işaretle.

:::rule ABC · Hareketsiz iş kontrolü
T: Scheduled|Hafta içi 10.00 · JQL aşağıda
C: If: updated <= -10d
 A: Edit work item|Labels: hareketsiz ekle
 A: Send email|Takım liderine
C: Else
 A: Add comment|Hâlâ üzerinde misin? Bekliyorsan BLOCKED’a al.
:::

:::text
project = ABC AND statusCategory = "In Progress" AND updated <= -7d
:::

## Dikkat: kural kendi izini siler
Yorum yazmak ^updated^ alanını **tazeler**. Ertesi gün iş artık “7 gündür dokunulmamış” değildir ve 10 günlük basamağa hiç ulaşmaz. Çözüm, ^updated^ yerine statünün değişmediği süreye bakmaktır:

:::jql
project = ABC AND statusCategory = "In Progress" AND NOT status CHANGED AFTER -7d
:::

## Düzeltilmiş kurulum
1. Tetikleyici (Trigger): Scheduled, hafta içi 10.00, yukarıdaki JQL.
2. “Only include … changed since the last run” kutusu **kapalı**.
3. Aynı işe her gün yorum yazmamak için JQL’e ekle: ^AND (labels not in (hareket-soruldu) OR labels is EMPTY)^.
4. Eylemler: yorum, ardından ^hareket-soruldu^ etiketi.
5. İkinci kural: statü değişince etiketi kaldır.

## Başlangıç eşiği nasıl seçilir?
[Kontrol Grafiği (Control Chart)](#control-chart)’ne bak: işlerinin %85’i kaç günde bitiyorsa o süre iyi bir eşiktir. Ortalaması 4 gün olan ekipte 3 günlük eşik herkesi rahatsız eder.

!ornek İlk çalışmada 11 iş bulunur: 6’sı bitmiş ama taşınmamış, 3’ü engelli, 2’si unutulmuş. Kuralın asıl yararı bu ayrımı konuşturmasıdır.
`, ['Yorum ekleyen kural neden updated koşuluyla kendini bozar?', 'Yorum updated değerini yeniler', 'Yorum iş kaydını (issue) kapatır', 'JQL yorumları aramaz', 'Scheduled bir kez çalışır', 'Bunun yerine statü değişimine (CHANGED) bakılır.']);
})();
