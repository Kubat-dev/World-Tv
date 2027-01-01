/* INTERMEDIATE · Proje yönetimi, issue yönetimi, Scrum ve Kanban */
(() => {
const { module, topic: t } = JA;

module({ id: 'projects', key: 'PRJ', level: 2, title: 'Proje Yönetimi', desc: 'Bir projeyi doğru türde açmaktan arşivlemeye kadar bütün yaşam döngüsü. Ekranda Space adını görürsen aynı şeyden söz ediyoruz.' });

t('proje-olusturma', 'Proje oluşturma', 7, `
Proje açmak iki dakika sürer, yanlış türde açılmış projeyi düzeltmek günler. Bu yüzden önce karar, sonra tıklama.

## Karar tablosu
| Soru | Cevap | Seçim |
| İş sabit dönemlere mi bölünüyor? | Evet | Scrum şablonu |
| | Hayır, sürekli akıyor | Kanban şablonu |
| İş dışarıdan talep olarak mı geliyor? | Evet | Service management şablonu |
| Ayarları kim yönetecek? | Ekip kendisi | Ekip yönetimli proje (Team-managed) |
| | Merkezi Jira yöneticisi | Şirket yönetimli proje (Company-managed) |
| Alan ve akış başka projelerle ortak mı olmalı? | Evet | Şirket yönetimli proje (Company-managed) |

## Adım adım
1. Yan menüde **Spaces** üzerine gel, **Create space** seç.
2. Şablon kategorisini ve şablonu seç, önizlemede hangi iş tiplerinin ve akışın geldiğine bak.
3. **Use template** düğmesine bas.
4. **Ekip yönetimli proje** (Team-managed) ya da **Şirket yönetimli proje** (Company-managed) seç. Bazı şablonlar yalnızca birini sunar.
5. **Name** gir. Ekip veya ürün adı kullan, yıl ve kişi adı koyma.
6. **Key**’i düzenle: kısa, söylenebilir, benzersiz.
7. Erişimi belirle (ekip yönetimli projede **Open / Limited / Private**).
8. Oluştur, ardından ilk üyeleri davet et.

:::dialog Şirket yönetimli proje formu
Add space details
Name*=XYZ Web Sitesi
Key*=XYZ
Share settings with an existing space=ABC Mobil (isteğe bağlı)
> Cancel, Next
:::

!ipucu **Share settings with an existing space** seçeneği yeni projeyi var olanın şemalarına bağlar. Kopya değil, ortak kullanımdır: şemada yapılan değişiklik iki projeyi de etkiler.

## Açtıktan sonra kontrol listesi
1. Proje yöneticisi (Administrator) en az iki kişi olsun.
2. Gereksiz iş tiplerini kaldır.
3. İş akışını (Workflow) ekiple birlikte yürüyerek kontrol et.
4. Bildirim ayarlarına bak.
5. Proje açıklamasına amaç, iletişim kişisi ve ilgili Confluence sayfasını yaz.

!dc Data Center’da **Projects → Create project** yolu kullanılır ve ekip yönetimli proje seçeneği yoktur. Proje açmak **Jira Administrators** yetkisi ister.
`, ['“Share settings with an existing space” seçeneğinin sonucu nedir?', 'İki proje aynı şemaları ortak kullanır', 'İş kayıtları (Issue) kopyalanır', 'Kullanıcılar silinir', 'Proje arşivlenir', 'Ortak kullanım olduğu için birinde yapılan şema değişikliği diğerini de etkiler.']);

t('company-managed', 'Şirket yönetimli proje (Company-managed)', 6, `
Şirket yönetimli (Company-managed) projelerde (eski adıyla **classic**) ayarlar **site düzeyindeki şemalardan** gelir ve Jira yöneticisi tarafından yönetilir. Birden çok projenin aynı süreci paylaşması için tasarlanmıştır.

## Yapı: proje şemalara bağlanır
:::tree Bir şirket yönetimli projenin arkasındaki şemalar
XYZ Web Sitesi
  Issue Type Scheme: hangi tipler kullanılabilir?
  Workflow Scheme: hangi tip hangi akışı izler?
  Issue Type Screen Scheme: hangi ekranda hangi alanlar var?
  Field Scheme: hangi alan hangi tipte geçerli?
  Permission Scheme: kim ne yapabilir?
  Notification Scheme: kime haber gider?
:::

## Ne zaman doğru seçim?
- Beş ekip aynı hata yönetim sürecini izleyecekse
- Denetim veya uyum nedeniyle süreç değişikliği onaya bağlıysa
- Projeler arası raporda alanların birebir aynı olması gerekiyorsa
- Gelişmiş iş akışı (workflow) kuralları, ekran ayrımı veya iş kaydı güvenliği (issue security) isteniyorsa

## Güçlü ve zayıf yönleri
| Güçlü | Zayıf |
| Bir şemayı değiştir, yirmi proje güncellensin | Küçük değişiklik için bile yöneticiye gidilir |
| Ayrıntılı izin ve ekran denetimi | Öğrenmesi zaman alır |
| Panolar birden çok projeyi kapsayabilir | Şemalar zamanla birikir, bakım ister |

!ornek Bankanın altı geliştirme ekibi aynı “Değişiklik Onayı” akışını kullanmak zorunda. Yönetici tek iş akışı şeması (workflow scheme) hazırlar, altı projeye bağlar. Denetçi yeni bir onay adımı isteyince değişiklik bir yerde yapılır.

!dikkat Ortak şemayı düzenlemeden önce **kaç projenin kullandığına** bak. Şema listesinde bağlı projeler yazar. Yalnızca bir proje için farklılık gerekiyorsa şemayı kopyala, kopyayı düzenle.
`, ['Ortak bir iş akışında yaptığın değişiklik neyi etkiler?', 'O iş akışını kullanan bütün projeleri', 'Yalnızca açtığın projeyi', 'Yalnızca yeni iş kayıtlarını (issue)', 'Hiçbir şeyi', 'Şemalar paylaşılır; bu hem en büyük gücü hem en büyük riskidir.']);

t('team-managed', 'Ekip yönetimli proje (Team-managed)', 6, `
Ekip yönetimli (eski adıyla **next-gen**) yapıda bütün ayarlar **projenin içindedir**. Proje yöneticisi, Jira yöneticisini beklemeden iş tipi, alan, iş akışı (workflow) ve erişimi değiştirir. Yalnızca Cloud’da vardır.

## Şirket yönetimli proje (Company-managed) ile karşılaştırma
| Konu | Ekip yönetimli proje (Team-managed) | Şirket yönetimli proje (Company-managed) |
| Ayarı kim değiştirir? | Proje yöneticisi | Jira yöneticisi |
| Ayar paylaşımı | Yok, projeye özel | Şemalarla ortak |
| Özel alan | Projeye özel; siteden de eklenebilir | Site genelinde |
| Erişim | Open, Limited, Private + roller | İzin şeması (Permission scheme) |
| İş akışı (Workflow) | Tip başına sade editör | İş akışı şeması (Workflow scheme) |
| Tahmin alanı | Story point estimate | Hikâye puanı (Story Points) |
| Kurulum süresi | Dakikalar | Planlama ister |

## Temel ayarlar nerede?
Proje adının yanındaki **…** → **Space settings**:

1. **Access:** Erişim düzeyi, kişiler ve roller.
2. **Work types:** Tip ekle, alanları sürükleyerek düzenle, **Edit workflow**.
3. **Features:** iş listesi (Backlog), Sprints, tahminleme (Estimation), Releases, Code gibi özellikleri aç/kapat.
4. **Notifications, otomasyon (Automation), pano (Board)** ayarları.

!ornek Dört kişilik tasarım ekibi “Revizyon sayısı” diye bir alana ihtiyaç duyar. Work types → Task ekranına bir Number alanı sürükler, kaydeder. İki dakika sürer ve başka hiçbir proje etkilenmez.

## Bilmen gereken sınırlar
- Aynı adlı alan iki ekip yönetimli projede **iki ayrı alandır**. Ortak rapor hazırlarken ikisini de sorgulaman gerekir.
- Türü sonradan tek düğmeyle değiştirilemez. Yeni şirket yönetimli proje açılıp iş kayıtları (issue) **toplu taşınır**; özel alan ve statü eşlemesi yapılır, bazı veriler kaybolabilir.

!dikkat Ekip sayısı arttıkça her ekibin kendi alanını açması rapor kargaşası yaratır. Baştan şu kuralı koyun: birden çok ekibin raporlayacağı alanı Jira yöneticisi site genelinde açar.
`, ['İki ekip yönetimli projede “Müşteri” adlı alanlar için hangisi doğrudur?', 'Birbirinden bağımsız iki ayrı alandır', 'Aynı alanı paylaşırlar', 'İkincisi oluşturulamaz', 'Yalnızca büyük işte (Epic) görünür', 'Projeye özel alanlar paylaşılmaz; ortak raporda ikisi de sorgulanmalıdır.'],
['Ekip yönetimli proje hangi ortamda yoktur?', 'Data Center', 'Cloud Free', 'Cloud Standard', 'Cloud Premium', 'Bu tür yalnızca Cloud’a aittir.']);

t('proje-turleri', 'Proje türleri', 5, `
Proje **türü** hangi özelliklerin geleceğini, **şablonu** ise başlangıç ayarlarını belirler. Yönetim biçimi (ekip ya da şirket yönetimli) bunlardan ayrı bir karardır.

## Türler
| Tür | Kimin için? | Ayırt edici özellik |
| Software | Yazılım ekipleri | İş listesi (Backlog), sprint, release, kod bağlantısı |
| Business | Pazarlama, İK, finans | List, calendar, form |
| Service management | Destek ve hizmet masaları | Portal, kuyruk, SLA |
| Product discovery | Ürün yöneticileri | Fikir toplama ve puanlama (ayrı ürün) |

## Yaygın şablonlar
| Şablon | Gelen yapı |
| Scrum | İş listesi + sprint + Scrum panosu (Scrum board) |
| Kanban | Sürekli akan pano |
| Bug tracking | Hata tipi ve liste odaklı görünüm |
| Project management | Görev (Task) ağırlıklı, zaman çizelgesi odaklı |
| IT service management | Incident, change, problem akışları |
| Recruitment | Başvuru–görüşme–teklif akışı |

## Nasıl seçilir?
1. İşi kim başlatıyor? Dışarıdan geliyorsa **Service management**.
2. Kod ya da sürüm çıkıyor mu? **Software**.
3. Hiçbiri değilse **Business**.
4. Software içinde: düzenli planlama toplantısı yapılabiliyorsa **Scrum**, iş öngörülemez geliyorsa **Kanban**.

!ornek Altyapı ekibi Scrum şablonu seçer ama her gün acil iş geldiği için hiçbir sprint hedefi tutmaz. Kanban’a geçip WIP limiti koyunca hem acil işler hem planlı işler görünür olur. Sorun ekipte değil, şablondaydı.

!not Scrum projesine sonradan Kanban panosu, Kanban projesine sprint eklenebilir. Şablon bir kafes değil, başlangıç noktasıdır. Ancak **Service management** türünden Software’e geçiş iş kaydı (issue) taşımayı gerektirir.
`, ['İşin öngörülemez biçimde sürekli geldiği bir altyapı ekibine hangi şablon uygundur?', 'Kanban', 'Scrum', 'Recruitment', 'Product discovery', 'Sabit dönem planı tutmayacağı için sürekli akış daha uygundur.']);

t('proje-ayarlari', 'Proje ayarları', 6, `
Proje ayarlarına (**Space settings**) proje adının yanındaki **…** menüsünden ya da yan menünün altından girilir. Yalnızca proje yöneticileri görür.

## Ayarların haritası
| Bölüm | Ne yapılır? | Ekip yönetimli proje (Team-managed) | Şirket yönetimli proje (Company-managed) |
| Details | Ad, anahtar, lider, simge, kategori | Değiştirir | Değiştirir |
| Access / People | Üye ve roller | Değiştirir | Değiştirir |
| İş tipleri (Work types) | Tipler ve alanlar | Değiştirir | Şemadan gelir |
| İş akışları (Workflows) | İş akışları | Değiştirir | Şemadan gelir |
| Ekranlar (Screens), Fields | Ekran ve alanlar | İş tipleri içinde | Şemadan gelir |
| İzinler (Permissions) | İzinler | Roller ile | Şemadan gelir |
| Notifications | Bildirim kuralları | Değiştirir | Şemadan gelir |
| Otomasyon (Automation) | Proje kuralları | Değiştirir | Değiştirir |
| Features | Özellik aç/kapat | Değiştirir | Sınırlı |
| Bileşenler (Components), sürümler (Versions) | Bileşen ve sürüm | Değiştirir | Değiştirir |

## Sık yapılan üç ayar
**Proje liderini değiştirme**

1. Space settings → **Details**.
2. **Space lead** alanından yeni kişiyi seç.
3. **Default assignee** ayarını gözden geçir: “Space lead” ise atanmamış işler bu kişiye düşer.
4. Kaydet.

**Anahtar değiştirme:** Details → **Key**. Jira bütün iş kayıtlarını (issue) yeniden numaralandırmaz, yalnızca ön eki değiştirir ve eski adresleri yönlendirir. Büyük projelerde işlem arka planda sürer. Entegrasyonları ve betikleri elle güncellemen gerekir.

**Özellik kapatma:** Ekip yönetimli projede **Features**. Tahmin yapmayan ekipte tahminlemeyi (Estimation) kapatmak, her kartta boş duran alanı kaldırır.

!dikkat Şirket yönetimli projede “İş akışları” sayfasında **Edit** dediğinde yalnızca o projeyi değil, aynı iş akışını kullanan bütün projeleri değiştirirsin. Sayfadaki “used by” bilgisini oku.
`, ['Default assignee “Space lead” ise atanmadan açılan iş kime gider?', 'Proje liderine', 'Bildiren kişiye (Reporter)', 'Kimseye', 'Jira yöneticisine', 'Varsayılan atama ayarı proje lideri olarak tanımlanmıştır.']);

t('kullanici-ekleme', 'Kullanıcı ekleme', 6, `
Bir kişinin projede çalışabilmesi için **iki kapıdan** geçmesi gerekir: önce **siteye/ürüne erişim**, sonra **projeye erişim**. “Ekledim ama göremiyor” sorununun nedeni genelde bu iki adımdan birinin eksik olmasıdır.

:::flow İki aşamalı erişim
Davet, Jira ürün erişimi, Proje rolü, Çalışabilir
:::

## Projeye kişi ekleme
1. Proje adının yanındaki **Add people** simgesine veya Space settings → **Access / People** sayfasına git.
2. Adı ya da e-postayı yaz. Birden çok kişi ve **grup** eklenebilir.
3. **Role** seç: Administrator, Member, Viewer (team-managed) ya da tanımlı roller (company-managed).
4. **Add** ile tamamla.

Kişi sitede yoksa ekranda davet seçeneği çıkar. Davetin doğrudan gidip gitmeyeceği ya da yönetici onayına düşeceği site ayarına bağlıdır.

:::dialog Kişi ekleme penceresi
Add people to ABC Mobil
Names or emails*=zeynep@ornek.com
Role*=Member
> Cancel, Add
:::

## Kişi mi, grup mu?
| | Tek tek kişi | Grup |
| 3–5 kişilik ekip | Uygun | Gereksiz |
| 20+ kişi, sık değişen ekip | Yorucu | Uygun |
| İşten ayrılma | Her projeden elle çıkarılır | Gruptan çıkınca hepsinden çıkar |

!ornek Test ekibi sekiz projede çalışıyor. ^jira-testers^ grubu her projeye Member rolüyle eklenir. Yeni test uzmanı gruba eklendiği an sekiz projeye birden erişir.

## Sorun giderme: “Proje görünmüyor”
1. Davet kabul edilmiş mi?
2. Kişinin **Jira ürün erişimi** var mı? (admin.atlassian.com → Users)
3. Projede bir rolü var mı?
4. Şirket yönetimli proje ise izin şemasında (permission scheme) **Browse Projects** izni o role verilmiş mi?
5. Yalnızca bazı kayıtlar görünmüyorsa [iş kaydı güvenliği (issue security)](#issue-security) düzeyi olabilir.
`, ['Kullanıcı siteye girebiliyor ama projeyi göremiyor. En olası eksik nedir?', 'Projede rolü veya Browse Projects izni yok', 'Profil fotoğrafı yok', 'Sprint başlamamış', 'Tarayıcısı eski', 'Ürün erişimi ile proje erişimi ayrı adımlardır.']);

t('roller', 'Roller (Roles)', 6, `
**Proje rolü**, kişilerin o projedeki görevidir. Aynı kişi ABC’de yönetici, XYZ’de yalnızca izleyici olabilir. Roller, izinleri tek tek kişilere değil göreve bağlamayı sağlar.

## Hazır roller
| Proje türü | Rol | Yapabildiği |
| Ekip yönetimli proje (Team-managed) | Administrator | Ayarlar dahil her şey |
| | Member | İş kaydı (Issue) açar, düzenler, ilerletir |
| | Viewer | Okur, yorum yapabilir |
| Şirket yönetimli proje (Company-managed) | Administrators | Proje ayarları |
| | Diğer roller | İzin şeması (Permission scheme) ne verdiyse |

Şirket yönetimli projelerde “Developers”, “Testers” gibi özel roller site düzeyinde tanımlanır ve izin şemasında izinlerle eşlenir.

## Rol, grup ve izin ilişkisi
:::tree Doğru kurgu: izin role, kişi role
Permission scheme: **Edit work items** izni
  Rol: Developers
    ABC projesinde: Elif, Mert, Can
    XYZ projesinde: web-ekibi grubu
:::

Şema tek kalır, her proje kendi kişilerini role yerleştirir.

## Kişiye rol verme ve değiştirme
1. Space settings → **Access** veya **People**.
2. Kişinin satırındaki rol listesini aç.
3. Yeni rolü seç. Şirket yönetimli projede birden çok rol verilebilir.
4. Kişiyi çıkarmak için satır sonundaki **Remove**.

## Ekip yönetimli projede özel rol (Free dışı planlarda)
1. Space settings → **Access** → **Manage roles**.
2. **Create role** seç, ad ver.
3. İzinleri işaretle: örneğin yalnızca “yorum yaz” ve “durum değiştir”.

!dikkat Herkesi Administrator yapma. Bir kişinin iyi niyetle sildiği statü, bütün ekibin panosunu değiştirir. İki yönetici yeterlidir: biri izinliyken diğeri müdahale eder.
`, ['İzni kişiye değil role vermenin yararı nedir?', 'Aynı şema birçok projede farklı kişilerle kullanılabilir', 'Sayfa daha hızlı açılır', 'Lisans ücretsiz olur', 'İş kayıtları silinemez', 'Şema sabit kalır; her proje role kendi kişilerini koyar.']);

t('proje-izinler', 'İzinler (Permissions)', 7, `
Jira’da üç izin katmanı vardır. Sorunu doğru katmanda aramak zaman kazandırır.

| Katman | Örnek | Kim ayarlar? |
| Global | Jira’yı yönetme, toplu değişiklik | Site/Jira yöneticisi |
| Proje | Görme, açma, düzenleme, kapatma | İzin şeması (Permission scheme) veya roller |
| İş kaydı (Issue) | Yalnızca belirli kişilerin görmesi | İş kaydı güvenliği (Issue security) |

## Ekip yönetimli proje (Team-managed): erişim düzeyi
| Düzey | Görme | Düzenleme |
| Open | Sitedeki herkes | Sitedeki herkes |
| Limited | Sitedeki herkes görür ve yorum yapar | Yalnızca üyeler |
| Private | Yalnızca eklenenler | Yalnızca eklenenler |

1. Space settings → **Access**.
2. **Change access** ile düzeyi seç.
3. Private seçersen üye listesini hemen kontrol et.

## Şirket yönetimli proje (Company-managed): önemli proje izinleri
| İzin | Ne sağlar? | Genelde kime? |
| Browse projects | Projeyi ve kayıtları görür | Ekip ve paydaşlar |
| Create work items | İş kaydı açar | Ekip |
| Edit work items | Alanları değiştirir | Ekip |
| Transition work items | Durum değiştirir | Ekip |
| Assign / Assignable user | Atar / atanabilir | Ekip |
| Delete work items | Kalıcı siler | Yalnızca yönetici |
| Manage sprints | Sprint açar, başlatır, kapatır | Scrum Master, yönetici |
| Administer projects | Proje ayarları | Proje yöneticisi |

Yöneticinin adımları: Settings → Work items → **Permission schemes** → şemayı aç → izin satırında **Edit** → rol seç.

## “Neden yapamıyor?” sorusunun hızlı cevabı
1. Jira yöneticisi olarak Settings → System → **Permission helper** sayfasını aç.
2. Kullanıcıyı, iş anahtarını ve izni yaz.
3. Sonuç, iznin hangi şema ve koşul yüzünden verilmediğini açıklar.

!ornek Can “Sprint başlatamıyorum” der. Permission helper, **Manage sprints** izninin yalnızca “Administrators” rolünde olduğunu gösterir. Yönetici izni “Scrum Masters” rolüne ekler, Can’ı role koyar.

!dikkat “Any logged in user” (giriş yapmış herkes) seçeneğini Browse iznine vermek, projeyi sitedeki herkese açar. Maaş, performans, sözleşme gibi bilgi içeren projelerde bu ayarı özellikle kontrol et.
`, ['Yöneticinin “Bu kişi neden yapamıyor?” sorusuna en hızlı cevap veren aracı hangisidir?', 'Permission helper', 'Kalan iş grafiği (Burndown)', 'İş geçmişi (Issue history)', 'Label manager', 'Kişi + iş kaydı + izin girildiğinde nedenini açıklar.'],
['Delete work items izni genelde kimde olmalıdır?', 'Yalnızca yöneticide', 'Herkeste', 'Bildiren kişide (Reporter)', 'Viewer rolünde', 'Silme geri alınamaz; yanlış kayıtlar kapatılarak çözülür.']);

t('proje-kategorileri', 'Proje kategorileri', 4, `
**Kategori**, projeleri gruplamaya yarayan basit bir etikettir: “Ürün Geliştirme”, “Kurumsal İşler”, “Tamamlanan”. İzin ya da süreç etkisi yoktur; bulmayı ve raporlamayı kolaylaştırır.

## Ne işe yarar?
- Proje listesinde süzme yapılır.
- JQL’de tek koşulla bir grup proje seçilir.
- Yeni proje eklenince filtreyi düzenlemek gerekmez.

:::text
category = "Ürün Geliştirme" AND statusCategory != Done
:::

## Kategori oluşturma (Jira yöneticisi)
1. Settings → **Spaces** → **Space categories** sayfasını aç.
2. Ad ve açıklama gir, **Add** de.

## Projeye kategori atama
1. Space settings → **Details**.
2. **Category** alanından seç, kaydet.

Yönetici aynı işi proje listesinden de yapabilir.

!ornek Şirketin 46 projesi vardır. Genel müdür “ürün tarafında kaç kritik hata açık?” diye sorar. On iki projeyi tek tek yazmak yerine ^category = "Ürün Geliştirme" AND issuetype = Bug AND priority = Highest AND resolution is EMPTY^ yazılır. Gelecek ay on üçüncü proje açıldığında sorgu değişmeden doğru kalır.

## İyi kategori nasıl olur?
- Organizasyon şeması yerine **raporlama ihtiyacına** göre kur. Şema yılda iki kez değişir.
- 5–8 kategori yeterlidir.
- Bir projenin yalnızca **bir** kategorisi olabilir; ikinci bir boyut gerekiyorsa adlandırma kuralı kullan.
`, ['Kategori atanınca projede ne değişir?', 'Yalnızca gruplanması ve aranması kolaylaşır', 'İzinleri değişir', 'İş akışı (Workflow) değişir', 'İş kayıtları (Issue) taşınır', 'Kategori yalnızca sınıflandırmadır.']);

t('bilesenler', 'Bileşenlerin yönetimi (Components)', 5, `
Kavramı [Bileşen (Component)](#component) sayfasında gördün; burada proje yöneticisi olarak bileşen listesini nasıl kurup yaşatacağın anlatılıyor.

## Bileşen oluşturma
1. Projede **Bileşenler** (Components) sayfasını aç. Sekme yoksa **More** altına ya da Space settings’e bak.
2. **Create component** düğmesine bas.
3. Ad ver. Ürünün parçasını söyleyen bir isim kullan: “Ödeme Servisi”.
4. **Description** alanına sınırını yaz: “Kart saklama ve tahsilat. Fatura dahil değildir.”
5. **Component lead** ve **Default assignee** seç.
6. Kaydet.

:::dialog Yeni bileşen
Create component
Name*=Ödeme Servisi
Description=Kart saklama, 3D Secure ve tahsilat
Component lead=Mert Kaya
Default assignee=Component lead
> Cancel, Save
:::

## Listeyi küçültme: birleştirme ve silme
Bir bileşeni silerken Jira, bağlı iş kayıtları (issue) için sorar: **başka bir bileşene taşı** ya da **yalnızca kaldır**. Birleştirme böyle yapılır.

1. Bileşenler sayfasında satırın **…** menüsünden **Delete** seç.
2. Açılan pencerede hedef bileşeni işaretle.
3. Onayla; iş kayıtlarının bileşeni topluca değişir.

## Çalışan bir bileşen listesi için
- **Mimariyi değil, sorumluluğu yansıt.** Aynı kişinin baktığı iki mikro servis tek bileşen olabilir.
- **“Diğer” bileşeni açma.** Herkes onu seçer.
- **Üç ayda bir bak.** Son 90 günde kullanılmayan bileşen adaydır:

:::text
project = ABC AND component = "Bildirim" AND created >= -90d
:::

!not Atlassian, yazılım bileşenlerini ayrı ürünü **Compass** ile de yönetir. Sitende Compass bağlıysa bileşenler sayfası oradaki kataloğu gösterebilir; proje içi bileşenlere dönmek ayardan mümkündür.
`, ['Bir bileşeni silerken bağlı iş kayıtları için ne yapabilirsin?', 'Başka bir bileşene aktarabilirsin', 'Hiçbir şey, iş kayıtları silinir', 'Otomatik Done olurlar', 'Büyük işe (Epic) dönüşürler', 'Silme penceresi hedef bileşen seçmene izin verir.']);

t('surumler', 'Sürümler (Versions)', 6, `
Sürümler (**Releases** sayfası), “Bu yayında ne var ve hazır mıyız?” sorusunu cevaplar. Kavram için [Sürüm (Version)](#version), alan için [Düzeltme Sürümü (Fix Version)](#fix-version) sayfalarına bak.

## Sürüm açma
1. Projede **Releases** sekmesini aç. Ekip yönetimli projede (Team-managed) yoksa Space settings → **Features** → Releases.
2. **Create version**.
3. Ad (2.4.0), başlangıç ve yayın tarihi, kısa açıklama gir.
4. Kaydet. Listede “Unreleased” olarak görünür.

## Sürüme iş bağlama
- Tek tek: iş kaydının (issue) **düzeltme sürümleri (Fix versions)** alanı.
- Çoklu: iş listesinde (backlog) sürüm panelini açıp kartları sürükleyerek.
- Toplu: arama sonucunda **Bulk change → Edit → Fix versions**.

## Yayınlama
1. Releases’te sürümün adına tıkla; biten, süren ve başlamamış işleri gör.
2. Açık işleri gözden geçir: yetişmeyecekleri sonraki sürüme al.
3. **Release** düğmesine bas.
4. Açık iş kaldıysa Jira sorar: **sonraki sürüme taşı** veya **olduğu gibi bırak**.
5. Yayın tarihini onayla.

:::dash 2.4.0 sürüm sayfasında göreceğin özet
Done|15 iş
In progress|2 iş
To do|1 iş
Uyarılar|Kod tarafı bağlıysa: birleşmemiş pull request, başarısız derleme
:::

## Sürüm notu hazırlama
Sürüm sayfasındaki **Release notes** seçeneği işleri tipe göre listeler. Özetler kullanıcı diline çevrilmeden yayımlanmamalıdır: “ABC-16 3D Secure callback fix” yerine “Banka onayından sonra boş ekran görünmesi giderildi”.

!ornek Yayından bir gün önce Deniz sürüm sayfasında bir pull request’in birleşmediği uyarısını görür. İş “Done” ama kod ana dalda değildir. Uyarı olmasaydı sürüm notunda olan özellik uygulamada olmayacaktı.

!dikkat Yanlışlıkla **Release** dediysen panik yapma: sürümün **…** menüsünden **Unrelease** seçilir.
`, ['Yayın anında açık kalan işler için Jira ne önerir?', 'Sonraki sürüme taşımayı ya da bırakmayı', 'Silmeyi', 'Otomatik Done yapmayı', 'Projeyi arşivlemeyi', 'Release penceresi açık işler için karar ister.']);

t('proje-arsivleme', 'Proje arşivleme (Archive)', 5, `
Arşivleme, biten bir projeyi **silmeden ortadan kaldırmaktır**. Kayıtlar korunur, listelerden ve aramadan çıkar. Cloud’da **Premium ve Enterprise** planlarda bulunur.

## Arşivlenince ne olur?
| | Sonuç |
| İş kayıtları (Issue) | Salt okunur; aramada çıkmaz, doğrudan bağlantıyla açılır |
| Pano ve raporlar | Projenin verisi görünmez |
| Şemalar, ortak iş akışları (workflow) | Etkilenmez |
| Geri dönüş | Yönetici geri yükleyebilir |

## Arşivlemeden önce
1. Açık işleri kapat ya da başka projeye taşı: ^project = XYZ AND resolution is EMPTY^.
2. Bu projeyi kullanan gösterge paneli (dashboard) ve filtreleri belirle.
3. Projeye bağlı otomasyon kurallarını ve entegrasyonları kapat.
4. Paydaşlara haber ver.

## Arşivleme
1. Spaces menüsünden **View all / Manage spaces** sayfasını aç.
2. Projenin satırında **… (More actions)** → **Archive**.
3. Onayla.

## Geri yükleme
1. Settings → **Spaces** → **Archive** bölümüne git.
2. Projenin **…** menüsünden **Restore** seç.

## Planın Free veya Standard ise
Arşiv düğmesi yoktur. Yaklaşık aynı sonucu şöyle alırsın:

1. Kategoriyi “Tamamlanan” yap.
2. Erişimi daralt: şirket yönetimli projede (company-managed) salt okunur bir izin şeması (permission scheme), ekip yönetimli projede (team-managed) **Private**.
3. Proje adının başına “(Arşiv)” ekle.

!ornek Ajans, biten her müşteri projesini arşivler. İki yıl sonra müşteri geri döndüğünde eski kararlar, dosyalar ve yazışmalar projeyi geri yükleyince olduğu gibi gelir.

!dc Data Center’da proje arşivleme de iş kaydı arşivleme de Data Center lisansıyla gelir; System yöneticisi proje listesinden yapar.
`, ['Arşivlenen projenin iş kayıtları için hangisi doğrudur?', 'Aramada çıkmaz ama bağlantısıyla okunabilir', 'Kalıcı silinir', 'Düzenlenmeye devam eder', 'Başka projeye taşınır', 'Veri korunur, salt okunur olur ve geri yüklenebilir.']);

t('proje-silme', 'Proje silme (Delete)', 4, `
Silme, projeyle birlikte **bütün iş kayıtlarını (issue), yorumları, ekleri, bileşen ve sürümleri** kaldırır. Cloud’da proje önce çöp kutusuna (**Trash**) gider, **60 gün** sonra kalıcı olarak silinir.

## Önce sor: gerçekten silmeli miyim?
| Durum | Doğru işlem |
| Proje bitti | Arşivle |
| Ad ya da anahtar yanlış | Ayarlardan değiştir |
| Başka projeyle birleşecek | İş kayıtlarını taşı, boş projeyi sil |
| Deneme için açıldı | Sil |
| Yasal saklama süresi dolmamış | **Silme** |

## Silme adımları (Jira yöneticisi)
1. Gerekirse iş kayıtlarını CSV olarak dışa aktar.
2. Spaces → **Manage spaces** listesini aç.
3. Satırda **…** → **Move to trash**.
4. Uyarıyı oku, proje adını kontrol edip onayla.

Ekip yönetimli (Team-managed) projeyi proje yöneticisi de silebilir.

## Geri getirme
1. Settings → **Spaces** → **Trash**.
2. Projenin **…** menüsünden **Restore**.
3. 60 gün geçtiyse ya da **Delete permanently** seçildiyse geri dönüş yoktur; yalnızca yedekten kurtarılabilir.

!dikkat Proje silmek ona bağlı şema, iş akışı (workflow) ve özel alanları silmez. Bunlar yönetim ekranında sahipsiz kalır; [Şema Yönetimi (Scheme Management)](#scheme-management) konusundaki bakım listesinden yararlan.

!dc Data Center’da çöp kutusu yoktur. Silme onaylandığı an kalıcıdır; öncesinde yedek almak şarttır.
`, ['Cloud’da çöp kutusuna atılan proje ne kadar süre geri alınabilir?', '60 gün', '24 saat', '7 gün', 'Süresiz', '60 günün sonunda kalıcı olarak silinir.']);

/* ------------------------------------------------------------------ */
module({ id: 'issues', key: 'ISS', level: 2, title: 'Görev (Issue) Yönetimi', desc: 'Jira’da geçirdiğin zamanın çoğu burada. On sekiz işlem; her biri senaryosu, adımları ve püf noktasıyla.' });

t('issue-olusturma', 'İş kaydı oluşturma (Create issue)', 6, `
!ornek **Senaryo:** Elif toplantıdan çıktı; kullanıcıların kayıtlı kartla ödeme yapabilmesi kararlaştırıldı. İşi unutmadan, başkasının da anlayacağı biçimde kaydetmesi gerekiyor.

## Create penceresiyle
1. ^c^ tuşuna ya da **Create** düğmesine bas.
2. **Space** ve **İş tipi** (Work type) seç: ABC Mobil, hikâye (Story).
3. **Summary** yaz: “Kullanıcı kayıtlı kartıyla ödeme yapabilmeli”.
4. **Description**’a bağlam ve kabul kriterlerini ekle.
5. Bilinen alanları doldur: Üst iş (Parent), öncelik (Priority), etiketler (Labels). Bilmediğini boş bırak; tahmin yazma.
6. **Create**. Ekranda çıkan bildirimdeki bağlantıdan işi açabilirsin.

:::dialog Create penceresi
Create Story
Space*=ABC Mobil (ABC)
Work type*=Story
Summary*=Kullanıcı kayıtlı kartıyla ödeme yapabilmeli
Description=Kullanıcı olarak kayıtlı kartımla ödemek istiyorum, böylece…
Parent=ABC-10 Mobil ödeme deneyimi
Priority=High
> Cancel, Create
:::

## Diğer yollar
| Yol | Ne zaman? |
| İş listesi (Backlog) veya panoda **+ Create** | Hızlıca birkaç başlık girerken |
| Büyük işin (Epic) Child work items bölümü | İş doğrudan o büyük işe aitse |
| **Create another** kutusu | Art arda benzer işler açarken, alanlar korunur |
| CSV içe aktarma | Onlarca kaydı tablodan taşırken |
| E-posta, form, Slack | Jira kullanmayanlardan iş toplarken |

## İyi özetin formülü
| Zayıf | Güçlü |
| Ödeme | Kullanıcı kayıtlı kartıyla ödeme yapabilmeli |
| Hata var | Ödeme: 3D Secure dönüşünde boş ekran |
| Toplantıdaki konu | Banka sözleşmesinin taslağını hazırla |

!ipucu Zorunlu alan yıldızla (*) işaretlidir. Zorunlu alanlar fazlaysa kullanıcılar “.” yazıp geçer. Proje yöneticisiysen zorunlu alanı, raporda gerçekten kullandıklarınla sınırla.
`, ['Özet alanına hangisi yazılmalıdır?', 'Ödeme: 3D Secure dönüşünde boş ekran', 'ACİL HATA', 'Test', 'Bugünkü toplantıda konuştuğumuz konu', 'Yer ve belirti birlikte verildiğinde kayıt açılmadan anlaşılır.']);

t('issue-duzenleme', 'İş kaydı düzenleme (Edit issue)', 4, `
!ornek **Senaryo:** Açılan hikâyenin (Story) kapsamı değişti: süresi dolan kartlar listede gri görünecek. Kayıt güncellenmeli ve ekip fark etmeli.

## Yerinde düzenleme
Cloud’da ayrı bir “düzenle” ekranına gerek yoktur; alanın üstüne tıklayınca düzenlenir.

1. İş kaydını (Issue) aç.
2. Özet, açıklama veya sağdaki bir alana tıkla.
3. Değiştir. Kısa alanlar çıkınca kaydolur; açıklamada **Save** düğmesine bas.
4. Kapsam değiştiyse yorum yazıp ilgilileri **@** ile an. Alan değişikliği gözden kaçabilir, yorum kaçmaz.

## Panodan ve listeden düzenleme
- Karta tıklayınca açılan pencerede aynı alanlar bulunur.
- **List** görünümünde hücreye tıklayıp tablo gibi düzenlersin; on işin tarihini değiştirirken en hızlı yoldur.

## Alan görünmüyorsa
1. Sağ sütunda **More fields** bölümünü aç.
2. Yoksa alan o iş tipinin ekranında değildir; proje yöneticisine sor.
3. Görünüyor ama tıklanmıyorsa düzenleme iznin yoktur ya da statü düzenlemeyi kilitler.

!dikkat Sprintteki bir işin kapsamını sessizce büyütme. Açıklamaya “Kapsam değişikliği, 5 Mart” notu düş ve puanı ekiple yeniden konuş. Aksi hâlde kalan iş grafiğindeki (burndown) sapmanın nedeni anlaşılmaz.

!dc Data Center’da **Edit** (kısayol ^e^) bütün alanları tek formda açar; yerinde düzenleme de vardır.
`, ['Kapsamı değiştirdiğinde ekibin fark etmesini en iyi ne sağlar?', 'Yorum yazıp ilgilileri @ ile anmak', 'Sayfayı yenilemek', 'Özeti büyük harf yapmak', 'İş kaydını silip yeniden açmak', 'Anılan kişiye doğrudan bildirim gider ve karar kayda geçer.']);

t('issue-silme', 'İş kaydı silme (Delete issue)', 4, `
!ornek **Senaryo:** Can yanlışlıkla aynı hatayı iki kez açtı. Fazla kaydı ortadan kaldırmak istiyor.

## Önce: silmek yerine kapat
Silme, iş kaydını (issue) yorumları, ekleri ve geçmişiyle kaldırır. Cloud’da silinen kayıt için her sitede güvenebileceğin bir geri alma düğmesi yoktur. Çoğu durumda doğrusu kapatmaktır:

| Durum | Yapılacak |
| Aynı kayıt iki kez açıldı | **Duplicate** olarak kapat, asılına bağla |
| Yapılmayacak | **Won’t Do** olarak kapat |
| Yanlış projede | [Taşı](#issue-tasima) |
| Parola veya kişisel veri yazıldı | Önce alanı temizle, sonra sil; parolayı da değiştir |
| Deneme kaydı | Sil |

## Silme adımları
1. İş kaydını aç, sağ üstte **…** menüsüne tıkla.
2. **Delete** seç.
3. Uyarıyı oku: alt görevler de silinir.
4. Onayla.

Seçenek görünmüyorsa **Delete work items** iznin yoktur. Bu genellikle bilinçli bir ayardır.

## Sildikten sonra
- Anahtar yeniden kullanılmaz: ABC-24 silindiyse sıradaki yine ABC-25’tir.
- Kim sildiğini yönetici **Denetim kaydında** (Audit log) görebilir.
- Kurtarma ihtiyacın varsa yönetici önce sitede silinen kayıtlar için çöp kutusu olup olmadığına, sonra yedeklere ya da önceden kurulmuş bir geri dönüşüm uygulamasına bakar.

!ipucu Premium planlarda tek tek iş kaydı **arşivlenebilir**. Panodan ve aramadan kalkar, geri getirilebilir. Silmeye en iyi seçenek budur.
`, ['İki kez açılan bir hata kaydı için en doğru işlem nedir?', 'Birini Duplicate olarak kapatıp asılına bağlamak', 'İkisini de silmek', 'İkisini de açık bırakmak', 'Yeni bir büyük iş (Epic) açmak', 'Bilgi kaybolmaz ve tekrar açılma oranı ölçülebilir kalır.']);

t('issue-kopyalama', 'İş kaydı kopyalama (Clone)', 4, `
!ornek **Senaryo:** Her ay aynı on maddelik “ay sonu kapanışı” işi açılıyor. Zeynep sıfırdan yazmak istemiyor.

## Clone adımları
1. Kopyalanacak iş kaydını (issue) aç.
2. **…** menüsünden **Clone** seç (veya ^.^ tuşuna basıp “clone” yaz).
3. Özeti düzenle; Jira başına “CLONE -” ekler, temizle.
4. Alt görevler, ekler, bağlantılar ve sprint değerinin kopyalanıp kopyalanmayacağını işaretle.
5. **Clone**.

:::dialog Clone penceresi
Clone work item
Summary*=Ay sonu kapanışı, Nisan 2027
Include=Subtasks: evet · Attachments: hayır · Links: hayır
> Cancel, Clone
:::

## Neler kopyalanır?
| Kopyalanır | Kopyalanmaz |
| Özet, açıklama, öncelik, etiket, özel alanlar | Yorumlar |
| İstenirse alt görev, ek, bağlantı | Geçmiş (History) ve çalışma kaydı |
| Atanan kişi (Assignee), bildiren kişi (ayar ve izne göre) | Statü: kopya akışın başından başlar |

Jira asıl kayıtla kopya arasına **clones / is cloned by** bağlantısı koyar.

## Sürekli tekrarlayan işler için
Her ay elle kopyalamak yerine bir şablon iş kaydı tut ve [otomasyon](#automation-nedir) kur: **Scheduled** tetikleyicisi her ayın 25’inde işi ve alt görevlerini oluştursun.

!dikkat Kopyadaki eski tarihleri, sprinti ve düzeltme sürümünü (Fix version) kontrol et. Mart tarihli bir Nisan işi, açıldığı an “gecikmiş” görünür.
`, ['Clone işleminde hangisi kopyalanmaz?', 'Yorumlar', 'Açıklama', 'Öncelik', 'Etiketler', 'Yorum ve geçmiş asıl kayda aittir.']);

t('issue-tasima', 'İş kaydı taşıma (Move)', 5, `
!ornek **Senaryo:** Bir müşteri hatası Web projesine (XYZ) açılmış ama sorun mobil uygulamada. Kaydın ABC projesine geçmesi gerekiyor.

## Move adımları
1. İş kaydını (Issue) aç, **…** → **Move** seç.
2. Hedef projeyi ve iş tipini belirle.
3. Hedef projede aynı statü yoksa **yeni statüyü eşle**.
4. Hedefte zorunlu olan alanları doldur, karşılığı olmayan alanları gözden geçir.
5. Özeti kontrol edip **Confirm**.

:::flow Taşıma sihirbazı
Proje ve tip, Statü eşleme, Alanlar, Onay
:::

## Sonuç
- Kayıt yeni anahtar alır: XYZ-7 → ABC-24. Eski bağlantı yenisine yönlenir.
- Yorumlar, ekler ve geçmiş korunur.
- Alt görevler üst kayıtla birlikte taşınır.
- Hedef projede bulunmayan **bileşen (component) ve sürüm (version)** değerleri kaybolur ya da eşlenir.
- Ekip yönetimli projeye (Team-managed) özel alanlar başka projeye taşınmaz.

## Taşımak mı, kopyalamak mı, bağlamak mı?
| İhtiyaç | İşlem |
| Yanlış projeye açılmış | Move |
| İki ekip de kendi parçasını yapacak | Yeni iş kaydı + link |
| Aynı işin benzeri başka projede de lazım | Clone, sonra Move |
| Yalnızca tipi yanlış (Task → Bug) | İş tipi (Work type) alanını değiştir |

!dikkat Move için kaynak projede **Move work items**, hedefte **Create work items** izni gerekir. Menüde seçenek yoksa önce bunları sor.

!ipucu Yüzlerce kaydı taşıyacaksan önce iki kayıtla dene; kaybolan alanı baştan görürsün.
`, ['Taşınan iş kaydının yorumlarına ne olur?', 'Korunur', 'Silinir', 'Eski projede kalır', 'PDF olarak eklenir', 'Yorum, ek ve geçmiş kayıtla birlikte gelir; bileşen ve sürüm eşleme ister.']);

t('issue-atama', 'İş kaydı atama (Assign)', 4, `
!ornek **Senaryo:** Pazartesi sabahı panoda dört sahipsiz kart var. Scrum Master Can, herkesin ne yapacağının belli olmasını istiyor.

## Atama yolları
1. **İş kaydı (Issue) içinden:** Atanan kişi (Assignee) alanına tıkla, adı yaz, seç.
2. **Kendine almak:** **Assign to me** bağlantısı veya ^i^ tuşu.
3. **Panodan:** Kartın avatar alanına ya da **…** menüsüne tıkla.
4. **Toplu:** Arama sonucunda Bulk change → Edit → Assignee.
5. **Otomatik:** Component lead, proje varsayılanı veya otomasyon kuralı.

## Kim atanabilir?
Listede yalnızca projede **Assignable User** izni olanlar çıkar. Aradığın kişi yoksa:

1. Siteye davet edilmiş ve hesabı etkin mi?
2. Projede rolü var mı?
3. Şirket yönetimli projede (Company-managed) o rol Assignable User iznine sahip mi?

## Ekip alışkanlıkları
- **İşi çekin, itmeyin.** Lider dağıtmak yerine, boşa çıkan kişi üstten ilk işi kendine alır.
- **Devrederken yorum yaz.** “Mert, inceleme sende; dikkat: süresi dolan kartlar.” Sessiz atama soru doğurur.
- **İzne çıkarken boşalt.** Açık işlerini devret ya da Unassigned yap.

:::jql
project = ABC AND sprint in openSprints() AND assignee is EMPTY
:::

!dikkat Atama, kişinin işi kabul ettiği anlamına gelmez. Başka ekipten birine iş atıyorsan önce konuş; yoksa kart haftalarca bekler.
`, ['Aradığın kişi atanan kişi listesinde yoksa ilk neye bakarsın?', 'Projede rolü ve Assignable User izni var mı', 'Kartın rengi', 'Sprintin adı', 'Tarayıcı geçmişi', 'Liste yalnızca atanabilir kullanıcıları gösterir.']);

t('oncelik-degistirme', 'Öncelik değiştirme (Priority)', 4, `
!ornek **Senaryo:** “Medium” açılan hata, müşteri destek verisine göre ödemelerin %10’unu etkiliyor. Önceliğin yükseltilmesi ve nedeninin görünmesi gerekiyor.

## Adımlar
1. İş kaydında (Issue) **Öncelik** (Priority) alanına tıkla.
2. Yeni değeri seç: **Highest**.
3. Yorumla gerekçe yaz: “Son 24 saatte ödemelerin %10’u başarısız.”
4. Sıralamayı da değiştir: iş listesinde (backlog) kartı yukarı taşı. Öncelik alanı kartın yerini kendiliğinden değiştirmez.

## Etki ve aciliyet tablosu
Öncelik tartışmasını kısaltmanın yolu, iki soruya bakan ortak bir tablodur.

| | Acil | Bekleyebilir |
| Çok kişi etkileniyor | Highest | High |
| Az kişi etkileniyor | High | Medium |
| Görsel, küçük rahatsızlık | Medium | Low |

## Öncelik enflasyonunu önleme
- High ve üzerini açan kişi gerekçe yazsın.
- Haftada bir şu sorguya bak; iki haftadır dokunulmayan “High” aslında High değildir:

:::jql
priority >= High AND resolution is EMPTY AND updated <= -14d
:::

- Önceliği yalnızca ürün sahibi değiştirsin istiyorsan bunu iş akışı (workflow) veya ekran düzeniyle kur; sözlü kural uzun sürmez.

!not Service Management projelerinde öncelik, **Impact** ve **Urgency** alanlarından otomatik hesaplanabilir.
`, ['Öncelik değişince kartın iş listesi sırası ne olur?', 'Kendiliğinden değişmez, ayrıca taşınmalıdır', 'En üste çıkar', 'En alta iner', 'Kart silinir', 'Sırayı Rank belirler; öncelik ayrı bir alandır.']);

t('durum-degistirme', 'Statü değiştirme (Status)', 5, `
!ornek **Senaryo:** Elif kartı bitirdi, incelemeye gönderecek. Panoda kartı sürüklediğinde bazı kolonlar kabul etmiyor.

## Üç yol
1. **Panoda sürükle:** Kartı hedef kolona bırak. Sürüklerken yalnızca izin verilen kolonlar etkinleşir.
2. **İş kaydından (Issue):** Sağ üstteki durum düğmesine tıkla, geçişi seç.
3. **Toplu:** Arama sonucunda Bulk change → **Transition**.

## Geçiş sırasında neler olabilir?
| Ekranda görünen | Arkadaki neden |
| Hedef kolon gri | İş akışında (Workflow) o geçiş yok |
| Geçiş düğmesi hiç görünmüyor | Kısıtlama (Condition) seni kapsamıyor |
| “Pull request gerekli” uyarısı | Doğrulama (Validator) sağlanmadı |
| Küçük bir form açılıyor | Geçişe ekran bağlanmış |
| Atanan kişi (Assignee) kendiliğinden değişti | Geçiş sonrası işlem (Post function) |

:::flow Kartın gidebileceği yerler iş akışında çizilidir
TO DO, IN PROGRESS, IN REVIEW, DONE
3>2 Değişiklik iste
:::

## İyi alışkanlık
- Durumu **iş değiştiği anda** güncelle; gün sonuna bırakma.
- Bekliyorsan “In Progress”te bırakma. **Blocked** statüsü ya da Flag kullan: kart menüsünden **Add flag**, kart sarı görünür.
- “Done”a taşımadan kabul kriterlerini bir kez daha oku.

!dikkat Kartı geri taşımak ayıp değildir. Testten dönen işi “Testing”de bırakıp yorumla düzeltmek, sürenin nerede geçtiğini gizler.
`, ['Kartı sürüklerken hedef kolon kabul etmiyorsa en olası neden nedir?', 'İş akışında o geçiş tanımlı değildir', 'Kart çok eskidir', 'Özet kısadır', 'Sprint hedefi yoktur', 'Pano yalnızca iş akışının izin verdiği geçişleri yapar.']);

t('aciklama-yazma', 'Açıklama yazma (Description)', 5, `
!ornek **Senaryo:** Mert sprintin ilk günü üç kart açıyor. İkisinde açıklama boş, üçüncüsünde “Toplantıda konuştuğumuz gibi” yazıyor. Toplantıda o yoktu.

Açıklama, **o toplantıda olmayan birinin** işi yapabilmesi için yazılır.

## İş tipine göre iskelet
:::text
STORY
Amaç: Kim, ne istiyor, neden?
Kabul kriterleri: Doğrulanabilir maddeler
Kapsam dışı: Bilerek yapılmayacaklar
Bağlantılar: Tasarım, doküman

BUG
Adımlar / Beklenen / Gerçekleşen / Ortam / Sıklık

TASK
Yapılacak iş
Bitti sayılma koşulu
:::

## Editör
| Yazdığın | Sonuç |
| ^/^ | Ekleme menüsü: tablo, kod, panel, kontrol listesi |
| ^@^ | Kişi anma |
| ^- ^ veya ^1. ^ | Liste |
| ^[] ^ | İşaretlenebilir yapılacak maddesi |
| Üç ters tırnak | Kod bloğu |
| Yapıştırılan bağlantı | Akıllı karta (smart link) dönüşür |

## İyi kabul kriteri
| Zayıf | Güçlü |
| Hızlı olmalı | Liste 2 saniyede açılır |
| Hatalar düzgün gösterilmeli | Yetersiz bakiyede “Bakiye yetersiz” mesajı görünür |
| Tüm cihazlarda çalışmalı | Android 12+, iOS 16+ üzerinde test edildi |

## Herkesin aynı kalıbı kullanması için
1. Ekip yönetimli projede (Team-managed) Space settings → Work types → Bug → **Description** alanına varsayılan metin gir.
2. Şirket yönetimli projede (Company-managed) yönetici, alan bağlamında varsayılan açıklama tanımlayabilir ya da otomasyonla boş açıklamaya şablon ekler.

!dikkat Parola, kart numarası, müşteri kimlik bilgisi açıklamaya yazılmaz. Alan temizlense bile eski hâli History’de kalır.
`, ['Hangisi doğrulanabilir bir kabul kriteridir?', 'Kart listesi 2 saniye içinde açılır', 'Kullanıcı dostu olmalı', 'Hızlı çalışmalı', 'Güzel görünmeli', 'Ölçülebilen ölçüt “bitti mi?” tartışmasını bitirir.']);

t('yorum-ekleme', 'Yorum ekleme (Comment)', 4, `
!ornek **Senaryo:** Mert, kartın süresi dolmuşsa ne gösterileceğini bilmiyor. Sohbetten sorsa cevap kaybolacak.

## Adımlar
1. İş kaydının (Issue) altındaki **Activity → Comments** bölümüne in (kısayol ^m^).
2. Yazmaya başla; soruyu sorduğun kişiyi **@** ile an.
3. Gerekirse ekran görüntüsünü doğrudan yapıştır.
4. **Save**.

Yazdığın yorumu **Edit** ile düzeltebilirsin; “Edited” ibaresi görünür. Belirli bir yoruma bağlantı vermek için zaman damgasına tıklayıp adresi kopyala.

## İyi yorum: bağlam, soru, son tarih
| Zayıf | Güçlü |
| Bakar mısın? | @Deniz süresi dolan kart gri mi görünsün, gizlensin mi? Yarın öğlene kadar karar gerekiyor. |
| Bitti | Düzeltildi. Neden: dönüş adresi boştu. Test: Android 15, iOS 18. |
| Olmuyor | Adım 3’te 500 hatası alıyorum, ekran görüntüsü ekte. |

## Görünürlüğü kısıtlama
Şirket yönetimli (Company-managed) projelerde yorum kutusundaki kilit simgesiyle yorumu bir **role ya da gruba** sınırlayabilirsin. Service Management’ta **Internal note** ile **Reply to customer** ayrımına dikkat et.

## Kararı yukarı taşı
Yorumlarda netleşen karar **açıklamaya** da işlenmeli. Kırk yorumun yirmi üçüncüsünde kalan karar, sonradan gelen için yok hükmündedir.

!ipucu Activity bölümünde sıralamayı “Newest first” yaparsan uzun tartışmalarda son duruma hemen ulaşırsın.
`, ['Yorumlarda alınan önemli bir kararla ne yapılmalı?', 'Açıklamaya da işlenmeli', 'Yorumda bırakılmalı', 'Yeni proje açılmalı', 'Silinmeli', 'Açıklama işin güncel hâlini, yorumlar oraya nasıl gelindiğini anlatır.']);

t('dosya-ekleme', 'Dosya ekleme (Attachment)', 4, `
!ornek **Senaryo:** Zeynep’in bulduğu hata yalnızca bazı cihazlarda oluyor. On satır anlatmak yerine 20 saniyelik ekran kaydı ekleyecek.

## Ekleme yolları
1. Dosyayı iş kaydının (issue) üzerine **sürükleyip bırak**.
2. Ekran görüntüsünü panodan **yapıştır** (Ctrl/Cmd + V).
3. Açıklamanın altındaki **+** → **Attachment**.
4. Açıklama veya yorum içinde ^/^ → Image.

Eklenen dosyalar **Attachments** bölümünde listelenir; tümünü tek seferde indirebilir, gereksizi silebilirsin.

## Ne eklemeli?
| İş | Yararlı ek |
| Hata | Ekran kaydı, hata günlüğünün ilgili 20 satırı |
| Tasarım | Dosyanın kendisi değil, Figma **bağlantısı** |
| Uzun doküman | Confluence bağlantısı |
| Tablo | Küçükse açıklamada tablo, büyükse paylaşılan dosya bağlantısı |

Yaşayan belgeyi ek olarak koyma: “teklif_son_v3_final.docx” altı ay sonra hangisinin geçerli olduğunu söylemez. Bağlantı her zaman günceldir.

## Sınırlar
- En büyük dosya boyutunu site yöneticisi belirler.
- Plan depolaması sınırlıdır: Free’de toplam 2 GB. Ekran kayıtları hızla doldurur.
- Ekleri, iş kaydını görebilen **herkes** görür.

!dikkat Ekran görüntüsünde müşteri adı, e-posta veya kart bilgisi varsa eklemeden önce kapat. Ek silindiğinde de dosya adı History’de görünmeye devam eder.
`, ['Sürekli güncellenen bir tasarım dosyası iş kaydına nasıl eklenmeli?', 'Bağlantı olarak', 'Her gün yeni ek olarak', 'Ekran görüntüsü olarak', 'Özete yazılarak', 'Bağlantı her zaman son sürümü gösterir.']);

t('etiket-ekleme', 'Etiket ekleme (Labels)', 4, `
!ornek **Senaryo:** Üç ayrı projede müşteriden gelen istekler var. Deniz bunları tek listede görmek istiyor ama yeni alan açtırmak istemiyor.

## Adımlar
1. İş kaydında (Issue) **Etiketler** (Labels) alanına tıkla.
2. ^müşteri^ yazmaya başla; **önerilerde varsa onu seç**.
3. Yoksa ^müşteri-isteği^ yaz ve Enter’a bas.
4. Alan dışına tıkla, kaydolur.

Toplu eklemek için: arama sonucu → Bulk change → Edit → **Labels** → **Add to existing**. “Replace all” seçersen eski etiketler gider.

## Etiketle arama
:::jql
labels = mobil AND resolution is EMPTY
:::

## Ekip sözlüğü
Etiket serbesttir; bu yüzden kural ekipten gelmelidir.

| Kural | Örnek |
| Küçük harf, boşluk yerine tire | ^teknik-borç^ |
| Tekil ad | ^rapor^ (raporlar değil) |
| Ön ek ile gruplama | ^kaynak-destek^, ^kaynak-satış^ |
| Geçici etikete dönem | ^2027-q1^ |

Sözlüğü projenin açıklamasında veya Confluence’ta tut.

## Etiket, bileşen (component), özel alan: hangisi?
| Soru | Evet ise |
| Sorumlusu var mı ve kalıcı mı? | Bileşen (Component) |
| Her işte doldurulacak ve raporlanacak mı? | Özel alan (açılır liste) |
| Geçici veya projeler üstü bir işaret mi? | Etiket (Label) |

!dikkat Aynı etiketin büyük-küçük harfli iki yazımı listede ayrı görünür. Yanlış yazımı düzeltmek için o etiketi taşıyan kayıtları bulup toplu değiştir.
`, ['Toplu etiket eklerken eskilerin korunması için ne seçilir?', 'Add to existing', 'Replace all', 'Clear field', 'Delete', 'Replace all bütün eski etiketleri siler.']);

t('alt-gorev-olusturma', 'Alt görev oluşturma (Sub-task)', 4, `
!ornek **Senaryo:** “Kayıtlı kartla ödeme” işinde arka uç, arayüz ve test ayrı kişilerde. Günlük toplantıda kimin nerede olduğu anlaşılmıyor.

## Adımlar
1. Üst iş kaydını (ABC-11) aç.
2. Başlığın altındaki **+** → **Create subtask** seç.
3. “Kart listesi servisi” yaz, **Enter**. Satır açık kalır, sıradakini yaz.
4. Her alt göreve tıklayıp **Atanan kişi** (Assignee) ver.

:::issue subtask|Alt görevler ilerledikçe üstteki ilerleme çubuğu dolar
:::

## Alt görevi işe, işi alt göreve çevirme
- **İş tipi** (Work type) alanından **Alt görev** (Sub-task) seçersen Jira bir üst kayıt sorar.
- Alt görev büyüdüyse tipini görev (Task) yap ve asıl işe **link** ile bağla; böylece ayrı planlanabilir.

## Ne zaman alt görev açmalı?
| Durum | Alt görev | Kontrol listesi | Ayrı iş kaydı |
| Farklı kişiler paralel çalışacak | ✓ | | |
| Aynı kişinin küçük adımları | | ✓ | |
| Ayrı sprintte bitebilir | | | ✓ |
| Ayrı test ve teslim gerektiriyor | | | ✓ |

## Panoda görünümü
Kulvar (Swimlane) ayarını **Stories** (company-managed) ya da **Group by: Subtask** (team-managed) yaparsan her işin alt görevleri kendi satırında durur.

!dikkat Alt görevlerin hepsi bitince üst iş kendiliğinden “Done” olmaz. Bu bilinçlidir, çünkü son kontrol gerekir. İstersen otomasyonla ilerletebilirsin: “All subtasks are done → geçiş (transition) üst iş (parent)”.
`, ['Bütün alt görevler Done olunca üst iş ne olur?', 'Kendiliğinden değişmez; elle ya da otomasyonla ilerletilir', 'Otomatik Done olur', 'Silinir', 'Büyük işe (Epic) dönüşür', 'Varsayılan davranış üst işi olduğu gibi bırakır.']);

t('issue-baglama', 'Görevleri birbirine bağlama (Link)', 4, `
!ornek **Senaryo:** Elif’in işi, Mert’in düzelteceği hata bitmeden test edilemiyor. Bu bağımlılık planlama toplantısında görünmezse iş sprinte alınır ve takılır.

## Bağlantı kurma
1. ABC-11’i aç.
2. Başlığın altındaki **+** → **Link work item**.
3. İlişkiyi seç: **is blocked by**.
4. ^ABC-16^ yaz, listeden seç.
5. **Link** de. Karşı kayıtta “blocks ABC-11” kendiliğinden görünür.

:::issue link|Linked work items bölümü
:::

## Web sayfası ve doküman bağlama
Aynı menüdeki **Web link** ile dış adres, **Confluence content** ile sayfa bağlanır. Smart link olarak açıklamaya yapıştırmak da mümkündür; fark, ayrı listede görünmesidir.

## Bağlantıları sorgulama
| Amaç | JQL (Cloud) |
| Engellenen işler | ^issueLinkType = "is blocked by"^ |
| ABC-10 ile bağlantılı her şey | ^issue in linkedIssues(ABC-10)^ |
| ABC-16’nın engelledikleri | ^issue in linkedIssues(ABC-16, "blocks")^ |

## Bağlantının gerçek etkisi
**blocks** bağlantısı tek başına kimseyi durdurmaz; yalnızca gösterir. Engel sürerken geçişi önlemek istersen otomasyon veya Marketplace uygulaması gerekir. Basit bir kural: “İş In Progress’e geçtiğinde, açık engelleyicisi varsa yorumla uyar.”

!ipucu Her pazartesi engellenen işlere bak. Bir engel bir haftadan uzun süredir duruyorsa sorun iş değil, ekipler arası önceliktir.
`, ['blocks bağlantısı varsayılan olarak ne yapar?', 'Yalnızca ilişkiyi gösterir', 'Engellenen işin durumunu kilitler', 'İşi siler', 'Atanan kişiyi (Assignee) değiştirir', 'Zorlama için otomasyon ya da uygulama gerekir.']);

t('toplu-guncelleme', 'Toplu görev güncelleme (Bulk change)', 6, `
!ornek **Senaryo:** 2.4.0’a yetişmeyen 34 iş 2.5.0’a taşınacak. Tek tek yapmak yarım saat, toplu yapmak bir dakika.

## Adımlar
1. Filters → **Search work items** ekranında hedef listeyi **tam olarak** getir:

:::text
project = ABC AND fixVersion = "2.4.0" AND statusCategory != Done
:::

2. Sayıyı kontrol et: beklediğin 34 mü?
3. Sonuçların başındaki kutuları işaretle **ya da** sağ üstteki **…** → **Bulk change** seç.
4. İşlemi seç ve alanı doldur.
5. Özet ekranını oku, onayla. İşlem arka planda sürer, ilerleme görünür.

## Yapılabilecek işlemler
| İşlem | Kullanım |
| Edit | Alan değiştir: Atanan kişi (Assignee), düzeltme sürümü (Fix version), etiketler (Labels), öncelik (Priority) |
| Geçiş (Transition) | Hepsini aynı duruma geçir |
| Move | Başka projeye ya da tipe taşı |
| Delete | Kalıcı sil |
| Watch / Stop watching | İzlemeyi topluca aç veya kapat |

## Güvenli toplu işlem kuralları
1. **Önce iki kayıtla dene.**
2. Çoklu değer alanlarında seçeneği oku: **Add to existing**, **Replace all**, **Find and remove**, **Clear**.
3. **Send notification** kutusunu kapat; yoksa 34 iş × izleyen sayısı kadar e-posta gider.
4. İşlemden önce sonucu CSV olarak dışa aktar. Geri alma düğmesi yoktur.

!not Cloud’da tek seferde en çok **1000** kayıt değiştirilebilir. Bunun için **Make bulk changes** global izni ve ilgili proje izinleri gerekir.

!dikkat Geçiş işlemi kayıtları iş akışlarına (workflow) göre gruplar. Farklı akıştaki işler ayrı ayrı sorulur, seçilmeyenler değişmez.
`, ['Toplu işlemden önce bildirim seli nasıl önlenir?', 'Send notification kutusu kapatılarak', 'Tarayıcı kapatılarak', 'İş kayıtları (Issue) silinerek', 'Proje arşivlenerek', 'Sihirbazdaki bu seçenek her değişiklik için e-posta gönderimini belirler.'],
['Cloud’da bir seferde en çok kaç kayıt toplu değiştirilebilir?', '1000', '50', '250', 'Sınırsız', 'Daha fazlası için sorguyu parçalara böl ya da otomasyon/API kullan.']);

t('issue-history', 'İş kaydı geçmişi (Issue History)', 4, `
!ornek **Senaryo:** Bir işin bitiş tarihi iki kez ertelenmiş. Yönetici “Kim, ne zaman, neden?” diye soruyor.

## Geçmişi açma
1. İş kaydını (Issue) aç, **Activity** bölümüne in.
2. **Show: History** seç. Her satırda kişi, zaman, alan ve eski → yeni değer yazar.
3. **All** seçeneği yorum, geçmiş ve çalışma kaydını birlikte zaman sırasına dizer; “neden” sorusunun cevabı genelde o saatteki yorumdadır.

:::line ABC-12 geçmişinden örnek
5 Mart 09:12|Can · Due date|6 Mart → 10 Mart
5 Mart 09:13|Can · Yorum|“Metin onayı hukuktan bekleniyor.”
9 Mart 17:40|Deniz · Due date|10 Mart → 12 Mart
9 Mart 17:41|Deniz · Priority|Medium → High
:::

## Neler kaydedilir?
- Alan değişiklikleri, durum geçişleri, atamalar, sprint ve sürüm değişiklikleri, ek ve bağlantılar.
- Otomasyonun yaptığı değişikliklerde kişi yerine **Automation for Jira** yazar.

Geçmiş **silinemez ve düzenlenemez**; yöneticiler dahil. Denetimde kanıt değeri buradan gelir.

## Geçmişi JQL ile arama
Tek bir iş kaydı yerine “son hafta Testing’den geri dönenler” gibi bir listeye ihtiyacın varsa [WAS](#jql-was) ve [CHANGED](#jql-changed) operatörlerini kullan:

:::jql
status CHANGED FROM Testing TO "In Progress"
:::

!dikkat History suçlu bulma aracı değildir. Aynı değişiklik sık sık oluyorsa (ör. tarihler hep erteleniyorsa) kişiye değil sürece bak.
`, ['History’de bir satırı kim silebilir?', 'Hiç kimse', 'Atanan kişi (Assignee)', 'Bildiren kişi (Reporter)', 'Proje yöneticisi', 'Geçmiş değiştirilemez; bu yüzden denetimde güvenilirdir.']);

t('watchers', 'İzleyenler (Watchers)', 3, `
!ornek **Senaryo:** Müşteri temsilcisi Deniz, ödeme hatasını kendisi düzeltmeyecek ama düzeldiği an müşteriyi arayacak.

**İzleyen** (Watcher), bir iş kaydından (issue) sorumlu olmayan ama **gelişmelerden haberdar olmak isteyen** kişidir. Atanan kişinin (Assignee) aksine sayısı sınırsızdır.

## Kendini ekleme
1. İş kaydının sağ üstündeki **göz** simgesine tıkla.
2. **Start watching** seç. Yanındaki sayı artar.
3. İlgin bitince aynı yerden **Stop watching**.

## Başkasını ekleme
1. Göz simgesi → **Add watchers**.
2. Kişiyi yaz, seç. Bunun için **Manage watchers** izni gerekir.

Alternatif: yorumda **@** ile an. Çoğu ayarda anılan kişi yalnızca o yorumdan haberdar olur, sürekli izleyen olmaz.

## İzleyen, mention, atanan kişi farkı
| | Sorumluluk | Bildirim | Sayı |
| Atanan kişi (Assignee) | Var | Her değişiklik | 1 |
| İzleyen (Watcher) | Yok | Her değişiklik | Sınırsız |
| @mention | Yanıt beklenir | O yorum | Sınırsız |

## İzlediklerini listeleme
:::text
watcher = currentUser() AND resolution is EMPTY
:::

!ipucu E-posta kalabalığının baş nedeni **Autowatch**’tır. Personal settings’ten kapatırsan yalnızca kendin seçtiklerini izlersin.
`, ['Sorumlu olmayan ama sonucu öğrenmek isteyen kişi ne olarak eklenir?', 'İzleyen (Watcher)', 'Atanan kişi (Assignee)', 'Component lead', 'Büyük iş (Epic)', 'İzleyen bildirim alır, sorumluluk almaz.']);

t('voters', 'Oy verenler (Voters)', 3, `
!ornek **Senaryo:** Aynı istek on farklı kişiden geliyor. Herkes “bende de var” yorumu yazınca konuşma okunmaz hâle geliyor.

**Vote**, “bu benim için de önemli” demenin sessiz yoludur. Yorum üretmez, sayı üretir.

## Oy verme
1. İş kaydını (Issue) aç, sağ üstteki **beğeni/oy** simgesine ya da **…** → **Vote** seçeneğine tıkla.
2. Vazgeçersen aynı yerden geri al.

Kurallar:

- **Kendi açtığın** kayda oy veremezsin.
- **Çözülmüş** kayda oy verilemez.
- Oylama site genelinde yönetici tarafından kapatılmış olabilir (Settings → System → General configuration).

## Oyları kullanma
:::text
project = ABC AND issuetype = Story AND resolution is EMPTY ORDER BY votes DESC
:::

En çok oy alan on istek, çeyrek planlamasında iyi bir başlangıç listesidir.

## Oyun sınırları
Oy, **Jira’ya girebilen** kişilerin ilgisini ölçer; müşterilerin değil. Yüz kişilik bir ekip, bin müşterinin sorununu oylamada geride bırakabilir. Oyu tek ölçüt değil, destek sayısı ve gelir etkisiyle birlikte bir işaret olarak kullan.

!not Ürün fikirlerini düzenli olarak toplayıp puanlayacaksan Atlassian’ın ayrı ürünü **Jira Product Discovery** bunun için tasarlanmıştır.
`, ['Hangi kayda oy verilemez?', 'Kendi raporladığın kayda', 'Başkasının açtığı hikâyeye (Story)', 'Atanmamış kayda', 'Etiketi olan kayda', 'Kendi kaydına ve çözülmüş kayıtlara oy verilemez.']);
})();

/* ===== Scrum ve Agile ===== */
(() => {
const { module, topic: t } = JA;
module({ id: 'scrum', key: 'SCR', level: 2, title: 'Scrum ve Çevik (Agile) Yönetim', desc: 'Scrum’ı tanımlarla değil, ABC Mobil ekibinin iki haftalık gerçekçi sprinti üzerinden öğren: iş listesinden (backlog) ekip hızına (velocity).' });

t('scrum-nedir', 'Scrum nedir?', 6, `
Scrum, karmaşık işleri **kısa ve sabit süreli dönemlerde** teslim etmeye yarayan hafif bir çerçevedir. Ne yapılacağını değil, nasıl birlikte çalışılacağını tarif eder: az sayıda rol, toplantı ve çıktı.

## Üç sorumluluk
| Sorumluluk | Ne yapar? | Jira’daki karşılığı |
| Ürün sahibi (Product Owner) | Değeri en yükseğe çıkarır, iş listesini (backlog) sıralar | İş listesi sırası, büyük işler (Epic) |
| Scrum Master | Süreci işler tutar, engel kaldırır | Sprint başlatma/kapatma, pano |
| Developers | İşi yapar, nasıl yapılacağına karar verir | Tahmin, alt görev, durum |

## Beş etkinlik ve üç çıktı
:::line İki haftalık sprintte zaman
Gün 1|Sprint Planning|Hedef ve işler belirlenir (en çok 4 saat)
Her gün|Daily Scrum|15 dakika, hedefe göre plan
Gün 5|Refinement|Gelecek işleri netleştirme (resmî etkinlik değil, yaygın uygulama)
Gün 10|Sprint Review|Sonuç paydaşlara gösterilir
Gün 10|Sprint Retrospective|Ekip kendi çalışmasını iyileştirir
:::

Çıktılar: **Ürün iş listesi** (Product Backlog), **Sprint iş listesi** (Sprint Backlog) ve **Increment** (kullanılabilir ürün parçası). Beşinci etkinlik, hepsini içine alan **Sprint**’in kendisidir.

## Örnek projemiz
Bu modül boyunca **ABC Mobil** ekibini izleyeceğiz: ürün sahibi Deniz, Scrum Master görevini de üstlenen Can, geliştiriciler Elif ve Mert, test uzmanı Zeynep. Hedefleri mobil uygulamaya kayıtlı kartla ödeme eklemek.

## Scrum ne zaman uymaz?
- İşler saatlik geliyorsa (destek, operasyon): [Kanban](#kanban-nedir).
- Kapsam ve tarih tamamen sabitse ve geri bildirim alınmayacaksa.
- Ekip, sprint içinde bitirebileceği parçalara bölemiyorsa.

!dikkat Jira’da Scrum panosu açmak Scrum yapmak değildir. Retrospektif yapmayan, hedef koymayan ekip yalnızca iki haftalık bir iş listesi kullanıyordur.
`, ['İş listesinin sırasından kim sorumludur?', 'Ürün sahibi (Product Owner)', 'Scrum Master', 'Test uzmanı', 'Jira yöneticisi', 'Ürünün değerinden ve önceliklerden ürün sahibi sorumludur.'],
['Scrum hangi işe en az uygundur?', 'Saatlik gelen destek talepleri', 'Yeni ürün geliştirme', 'Mobil uygulama özellikleri', 'Kademeli web sitesi yenilemesi', 'Sabit dönem planı, öngörülemeyen anlık işte tutmaz.']);

t('agile-nedir', 'Çevik çalışma nedir? (Agile)', 5, `
Agile (çeviklik), belirsizliği yüksek işlerde **küçük adımlarla ilerleyip geri bildirimle yön bulma** anlayışıdır. 2001’de yazılan Agile Manifestosu dört tercih sıralar; sağdakiler değersiz değildir ama soldakiler önce gelir.

| Öncelik verilen | Karşısındaki |
| Bireyler ve etkileşim | Süreçler ve araçlar |
| Çalışan yazılım | Kapsamlı dokümantasyon |
| Müşteri ile iş birliği | Sözleşme pazarlığı |
| Değişime yanıt verme | Plana bağlı kalma |

## Agile bir şemsiyedir
:::tree Yaklaşım ve çerçeveler
Agile: anlayış ve ilkeler
  Scrum: sabit dönemler, roller, etkinlikler
  Kanban: sürekli akış, WIP limiti
  Scrumban: ikisinin karışımı
  XP: test ve kod uygulamaları
:::

## Şelale ile farkı
| | Şelale (Waterfall) | Agile |
| Plan | Baştan, ayrıntılı | Sürekli güncellenen |
| İlk kullanılabilir sonuç | Projenin sonunda | Haftalar içinde |
| Değişiklik | Maliyetli istisna | Beklenen durum |
| Risk | Sona birikir | Her dönemde azalır |

Şelale kötü değildir. Köprü inşaatında temel atıldıktan sonra yön değiştirilmez. Kullanıcının ne isteyeceğini bilmediğin dijital üründe ise Agile daha güvenlidir.

!ornek ABC ekibi altı aylık “yeni ödeme sistemi” planı yerine ilk iki haftada yalnızca kayıtlı kartla ödemeyi çıkarır. Kullanımdan, asıl sorunun kart kaydetmeye güvensizlik olduğu anlaşılır. Taksit özelliği ertelenir, güven mesajları öne alınır.

## Jira’nın rolü
Jira, Agile’ı **görünür** kılar: küçük parçalar (Story), sık teslim (Sprint, Release), ölçüm (Velocity). Ama manifestonun ilk satırı hatırlatıcıdır: araç, konuşmanın yerini almaz.
`, ['Agile ile Scrum’ın ilişkisi nedir?', 'Scrum, Agile anlayışını uygulayan çerçevelerden biridir', 'İkisi aynı şeydir', 'Agile, Scrum’ın bir toplantısıdır', 'Scrum şelale yöntemidir', 'Agile ilkeleri, Scrum ve Kanban bunları uygulama yollarını verir.']);

t('sprint-nedir', 'Sprint nedir?', 5, `
Sprint, Scrum’da bütün etkinliklerin içine sığdığı **bir ay veya daha kısa, sabit süreli** dönemdir. Biri biter bitmez diğeri başlar. Kavram sayfası: [Sprint](#sprint). Burada süre seçimi ve Jira’daki yaşam döngüsü var.

## Jira’da sprintin üç hâli
:::flow Sprint yaşam döngüsü
Future, Active, Closed
:::

| Hâl | Nerede görünür? | JQL |
| Future (planlanan) | İş listesinde (Backlog) kutu olarak | ^sprint in futureSprints()^ |
| Active (açık) | Panoda (Board) | ^sprint in openSprints()^ |
| Closed (kapalı) | Raporlarda | ^sprint in closedSprints()^ |

## Süre nasıl seçilir?
| Süre | Artısı | Eksisi |
| 1 hafta | Hızlı geri bildirim | Toplantı payı yüksek |
| 2 hafta | En yaygın denge | |
| 3–4 hafta | Büyük işlere yer | Geri bildirim geç, sapma büyük |

Kural basittir: işi küçük parçalayabiliyorsan kısalt. Süreyi seçtikten sonra en az üç sprint değiştirme; yoksa ekip hızı (velocity) karşılaştırılamaz.

## Sprint boyunca neler sabit, neler esnek?
- **Sabit:** süre, sprint hedefi, kalite ölçütü.
- **Esnek:** hedefe giden işlerin ayrıntısı ve kapsamı; ürün sahibi (Product Owner) ile konuşularak.

!ornek ABC ekibi iki hafta seçer, sprintleri **pazartesi** başlatıp **cuma** bitirir. Cuma günü kapatıp pazartesi planlamak, hafta sonuna yarım iş bırakmaz.

!dikkat Sprint’i “mini şelale” yapma: ilk hafta kodla, ikinci hafta test et. Test son iki güne yığılır. İşleri tek tek sona kadar götür.
`, ['Sprint uzunluğu neden sık değiştirilmemelidir?', 'Ekip hızı karşılaştırması anlamsızlaşır', 'Jira izin vermez', 'İş kayıtları (Issue) silinir', 'Lisans ücreti artar', 'Aynı sürede biten işler kıyaslanınca hız ölçümü işe yarar.']);

t('product-backlog', 'Ürün İş Listesi (Product Backlog)', 6, `
Ürün iş listesi (Product Backlog), ürün için gereken her şeyin **tek ve sıralı listesidir**. Hiçbir zaman “tamamlanmaz”; ürün yaşadıkça değişir. Sahibi ürün sahibidir (Product Owner).

## İyi bir iş listesi (backlog): DEEP
| Harf | Anlam | Jira’da nasıl görünür? |
| Detailed appropriately | Üsttekiler ayrıntılı, alttakiler kaba | İlk 15 işte kabul kriteri dolu |
| Estimated | Tahmini yapılmış | Hikâye puanı (Story Points) girilmiş |
| Emergent | Sürekli gelişen | Her hafta yeni ve kapanan kayıt |
| Prioritized | Sıralı | Rank ile dizilmiş |

## ABC Mobil’in iş listesi
:::backlog
# Backlog | 7 iş | Epic: ABC-10 Mobil ödeme deneyimi
ABC-11 story 5 - | Kullanıcı kayıtlı kartıyla ödeme yapabilmeli
ABC-16 bug 3 - | 3D Secure dönüşü hatalı
ABC-12 task 2 - | Ödeme bildirimi metinlerini hazırla
ABC-18 story 5 - | Kullanıcı ödeme geçmişini görebilmeli
ABC-13 story 8 - | Kullanıcı taksit seçebilmeli
ABC-17 bug - - | Android 15 açılış çökmesi
ABC-21 story - - | Biyometrik onay
:::

## Netleştirme (Refinement): haftalık bakım
1. Toplantıdan önce ürün sahibi sıradaki 8–10 işi üste alır.
2. Ekip her iş için sorar: anlaşılıyor mu, bölünmeli mi, bağımlılığı var mı?
3. Kabul kriterleri eksikse **o anda** yazılır.
4. Tahmin yapılır, hikâye puanı girilir.
5. Altı aydır bakılmayan işler kapatılır.

Hedef, sıradaki **iki sprintlik** işin hazır olmasıdır. Daha fazlasını ayrıntılandırmak israftır, çünkü öncelikler değişecektir.

## Sıralama nasıl yapılır?
Tek formül yoktur ama şu sıra çoğu zaman işler: önce **riski azaltan**, sonra **değeri yüksek ve küçük** olan, sonra büyük ve değerli olan. “Küçük ama değersiz” işler aşağıda kalır.

:::text
project = ABC AND sprint is EMPTY AND statusCategory = "To Do" AND updated <= -180d
:::
`, ['Netleştirmenin hedefi nedir?', 'Sıradaki bir-iki sprintlik işi hazır hâle getirmek', 'Bütün iş listesini ayrıntılandırmak', 'Sprinti kapatmak', 'Performans değerlendirmek', 'Uzaktaki işler değişeceği için erken ayrıntı israftır.']);

t('sprint-backlog', 'Sprint İş Listesi (Sprint Backlog)', 4, `
Sprint iş listesi (Sprint Backlog) üç şeyin toplamıdır: **sprint hedefi** (neden), **seçilen işler** (ne) ve **plan** (nasıl). Ürün iş listesi (Product Backlog) ürün sahibinin, sprint iş listesi geliştiricilerindir.

:::backlog Jira’da sprint kutusu hedefiyle birlikte
# ABC Sprint 12 | 1–12 Mart · 16 puan | Hedef: Kullanıcı kayıtlı kartıyla güvenle ödeyebilsin
ABC-11 story 5 Elif | Kullanıcı kayıtlı kartıyla ödeme yapabilmeli
ABC-16 bug 3 Mert | 3D Secure dönüşü hatalı
ABC-18 story 5 Can | Kullanıcı ödeme geçmişini görebilmeli
ABC-12 task 2 Can | Ödeme bildirimi metinlerini hazırla
ABC-23 bug 1 Can | Bildirim iki kez geliyor
# Backlog | Sıradakiler
ABC-13 story 8 - | Kullanıcı taksit seçebilmeli
:::

## İkisi arasındaki fark
| | Ürün iş listesi (Product Backlog) | Sprint iş listesi (Sprint Backlog) |
| Süre | Ürün boyunca | Bir sprint |
| Sahibi | Ürün sahibi (Product Owner) | Developers |
| Ayrıntı | Üstte çok, altta az | Alt görev düzeyinde |
| Jira’da | İş listesi (Backlog) bölümü | Sprint kutusu, aktifken pano (Board) |

## Sprint sırasında değişiklik
Sprint iş listesi donmuş değildir; iş öğrenildikçe alt görev eklenir. Ancak yeni **iş** eklemek hedefi etkiliyorsa kural şudur:

1. Ürün sahibi ve ekip konuşur.
2. Eklenen iş kadar puan dışarı çıkarılır.
3. Değişiklik Sprint Report’ta yıldızla (*) işaretli görünür; retrospektifte konuşulur.

!ornek Dördüncü gün ABC-17 (açılış çökmesi, Highest) gelir. Ekip onu alır, 5 puanlık ABC-18’i iş listesine geri koyar. Hedef (kayıtlı kartla ödeme) etkilenmez.

!ipucu Her sprintte kapasitenin %15–20’sini boş bırakmak, sürpriz işlere karşı en ucuz sigortadır.
`, ['Sprint iş listesi hangi üç parçadan oluşur?', 'Hedef, seçilen işler, plan', 'Büyük iş (Epic), hikâye (Story), görev (Task)', 'Kalan iş grafiği (Burndown), ekip hızı (velocity), CFD', 'Rol, izin, şema', 'Neden, ne ve nasıl sorularının cevabıdır.']);

t('sprint-planning', 'Sprint Planlama (Sprint Planning)', 7, `
Sprint planlaması (Sprint Planning), sprinti başlatan toplantıdır. İki haftalık sprint için en çok **4 saat**; iyi hazırlanmış iş listesi (backlog) ile 1,5 saat yeter. Üç soruya cevap verir.

## 1. Neden? Sprint hedefi
Ürün sahibi (Product Owner) önerir, ekip birlikte tek cümleye indirir: “Kullanıcı kayıtlı kartıyla güvenle ödeyebilsin.”

## 2. Ne? İşlerin seçimi
Önce kapasite hesaplanır, sonra iş çekilir.

| | Hesap |
| Son üç sprintin ekip hızı (velocity) | 14, 17, 17 → ortalama 16 |
| Bu sprint izinler | Mert 2 gün yok: 40 kişi-günün 38’i |
| Uyarlanmış kapasite | 16 × 38/40 ≈ **15 puan** |
| Alınan iş | 5 + 3 + 5 + 2 = **15 puan** |

## 3. Nasıl? Plan
Ekip ilk birkaç günün işlerini alt görevlere böler. Hepsini ayrıntılandırmaya gerek yoktur.

## Jira’da adım adım
1. **İş listesi** (Backlog) sekmesini aç, **Create sprint** ile kutuyu oluştur.
2. İşleri üstten alta sprint kutusuna sürükle.
3. Kutu başlığındaki **puan toplamını** izle: To Do / In Progress / Done olarak ayrı görünür.
4. Atanan kişi (Assignee) bazında yükü görmek için **Workload** özetine (avatar yanındaki …) bak.
5. Bağımlılığı olan işte **is blocked by** bağlantısını kontrol et.
6. Hedefi yaz ve **Start sprint**.

## Toplantı gündemi (90 dakika)
:::line
0–10 dk|Önceki sprintten öğrenilenler|Velocity ve retro aksiyonu
10–25 dk|Sprint hedefi|Tek cümle, herkes tekrar edebilmeli
25–60 dk|İş seçimi|Backlog’un üstünden, kapasite dolana kadar
60–85 dk|İlk günlerin planı|Alt görevler, bağımlılıklar
85–90 dk|Taahhüt|“Bu hedefe inanıyor muyuz?” El kaldırma
:::

!dikkat Kapasiteyi yöneticinin “bir tane daha sığar” baskısıyla aşma. Taşan iş ekstra teslim değil, yarım iş demektir.
`, ['Sprint’e alınacak iş miktarı neye göre belirlenir?', 'Geçmiş ekip hızı ve o sprintteki gerçek kapasiteye göre', 'İş listesindeki iş sayısına göre', 'Yöneticinin isteğine göre', 'Takvimdeki gün sayısına göre', 'Geçmiş hız, izin ve tatillere göre uyarlanır.']);

t('daily-scrum', 'Günlük Toplantı (Daily Scrum)', 4, `
Günlük toplantı (Daily Scrum), geliştiricilerin sprint hedefine göre **günü yeniden planladığı** 15 dakikadır. Yöneticiye rapor toplantısı değildir.

## Jira panosuyla 15 dakika
1. Panoyu aç, **sağdan sola** yürü: önce bitmeye en yakın işler.
2. Her kart için tek soru: “Bunu bugün ileri götürmek için ne lazım?”
3. Takılan karta **flag** koy (kart menüsü → **Add flag**).
4. Kalan iş grafiğine (Burndown) bir bakış: çizgi düz gidiyorsa neden?
5. Ayrıntılı konuşma gerekiyorsa “toplantı sonrası Elif ve Mert” diye not al, devam et.

:::board Sağdan sola: önce Testing, sonra In Review
# TO DO
ABC-12 task 2 Can | Ödeme bildirimi metinleri
# IN PROGRESS
ABC-11 story 5 Elif | Kayıtlı kartla ödeme
# IN REVIEW
ABC-16 bug 3 Mert | 3D Secure dönüşü hatalı
# TESTING
ABC-18 story 5 Zeynep | Ödeme geçmişi ekranı
:::

## Kişi kişi mi, kart kart mı?
| Kişi kişi (“dün, bugün, engel”) | Kart kart (panoyu yürümek) |
| Herkes konuşur | Odak işin akışında |
| Rapora dönüşmeye yatkın | Sahipsiz kart görünür olur |
| Yeni kurulan ekipte kolay | Olgun ekipte daha etkili |

Panoyu yürürken işi olmayan kişi görünmez kalabilir; sonda “kartı geçmeyen var mı?” diye sor.

## Yaygın bozulmalar
- **Yöneticiye anlatmak.** Çözüm: soru soran kişi yönetici değil, Scrum Master olsun; sonra o da çekilsin.
- **Çözüm tartışmak.** 15 dakika 45 olur.
- **Panoyu toplantıda güncellemek.** Kartlar önceden güncel olmalı.

!ipucu Dağıtık ekiplerde yazılı daily işe yarar: herkes saat 10’a kadar kartına tek satır yorum yazar.
`, ['Günlük toplantıda panoyu sağdan sola yürümenin nedeni nedir?', 'Bitmeye en yakın işleri öne almak', 'Kartların daha güzel görünmesi', 'Jira’nın zorunlu kılması', 'Yeni iş eklemek', 'Yeni işe başlamak yerine süreni bitirmeye odaklanılır.']);

t('sprint-review', 'Sprint Değerlendirme (Sprint Review)', 4, `
Sprint değerlendirmesinde (Sprint Review) ekip, sprint sonunda ortaya çıkan **çalışan ürünü** paydaşlara gösterir ve geri bildirime göre iş listesini (backlog) uyarlar. Sunum değil, çalışma toplantısıdır. İki haftalık sprintte en çok 2 saat.

## Hazırlık (Jira’da 10 dakika)
1. Panoda (Board) **Done** kolonunu aç; yalnızca biten işler gösterilir.
2. Biten işleri listele ve hedefe göre sırala:

:::jql
sprint in openSprints() AND statusCategory = Done
:::

3. Her iş için bir kişi ve canlı gösterim ortamı belirle.

## Akış
| Süre | Konu |
| 5 dk | Sprint hedefi ve sonuç: ulaşıldı mı? |
| 30 dk | Canlı gösterim, kullanıcı senaryosu üzerinden |
| 15 dk | Geri bildirim; o anda iş listesine yazılır |
| 10 dk | Pazar, tarih veya bütçede değişen ne var, sırada ne olmalı? |

## Geri bildirimi kaybetme
Toplantı sırasında biri iş listesinde **+ Create** ile not alır. “Kart son dört hanesi daha büyük olsun” sözü, yazılmazsa iki hafta sonra “söylemiştik” olur.

!ornek Gösterimde müşteri hizmetlerinden Aylin, kullanıcıların kartı silmek isteyeceğini söyler. Deniz hemen “Kullanıcı kayıtlı kartını silebilmeli” hikâyesini (Story) açar ve iş listesinde taksit özelliğinin üstüne koyar.

!dikkat %90 biten iş gösterilmez, “neredeyse bitti” denmez. Yarım iş, iş listesine döner. Aksi hâlde paydaşlar yakında kullanabileceklerini sanır.
`, ['Review’da hangi işler gösterilir?', 'Yalnızca tamamen biten işler', '%90’ı biten işler', 'Bütün iş listesi', 'Gelecek sprint planı', 'Yarım işi göstermek yanlış beklenti yaratır.']);

t('sprint-retrospective', 'Geriye Bakış (Sprint Retrospective)', 5, `
Retrospektif, ekibin **nasıl çalıştığına** baktığı toplantıdır. Ürün değil, süreç konuşulur. Sonucu bir-iki somut iyileştirmedir; iki haftalık sprintte en çok 1,5 saat.

## Veriyle başla
Anılar son üç güne takılır; rapor bütün sprinti hatırlar.

1. **Sprint Report:** Hangi işler sonradan eklendi, hangileri kaldı?
2. **Kalan iş grafiği** (Burndown): Çizgi ne zaman düz gitti?
3. **Testten dönenler:**

:::jql
status CHANGED FROM Testing TO "In Progress"
:::

## Basit bir format
| Soru | ABC Sprint 12’den örnek |
| Ne iyi gitti? | Alt görevler paralel çalışmayı kolaylaştırdı |
| Ne zorladı? | Üç kart incelemede 3+ gün bekledi |
| Ne deneyeceğiz? | Yeni işe başlamadan önce incelemede bekleyen var mı bakılacak |

## Aksiyonu Jira’ya taşı
Retro kararlarının çoğu, kimse sahiplenmediği için uygulanmaz.

1. Her kararı **Görev** (Task) olarak aç, etiketi ^retro^ olsun.
2. Tek bir atanan kişi (Assignee) ve ölçü yaz: “Ortalama inceleme süresi 1 günün altına insin”.
3. Gelecek sprinte **al**; iş listesinde (backlog) bırakma.
4. Sonraki retroda ilk beş dakika bunun sonucuna ayrılsın.

!dikkat Retro, kişi yargılama yeri değildir. “Mert geç bitirdi” yerine “İncelemeye giren işler neden üç gün bekliyor?” diye sor. İnsanlar suçlanacağını düşünürse gerçek sorunu söylemez.

!ipucu Aynı format üç retrodan sonra körleştirir. Arada “yelkenli” (rüzgâr, çapa, kayalık) ya da zaman çizelgesi gibi farklı bir yöntem dene.
`, ['Retro kararının uygulanma ihtimalini en çok ne artırır?', 'Sahibi olan bir iş olarak sonraki sprinte almak', 'Toplantı notuna yazmak', 'Çok sayıda karar almak', 'Yöneticiye e-posta atmak', 'Sahipsiz ve plansız karar genellikle unutulur.']);

t('sprint-olusturma', 'Sprint oluşturma (Create sprint)', 4, `
## Ön koşullar
- Proje Scrum şablonuyla açılmış olmalı ya da sprint özelliği açık olmalı.
  - Ekip yönetimli proje (Team-managed): Space settings → **Features** → **Sprints**
  - Şirket yönetimli proje (Company-managed): projeye bir **Scrum panosu** (Scrum board) eklenir
- Şirket yönetimli projede **Manage sprints** izni, panonun filtresindeki bütün projelerde bulunmalı.

## Adımlar
1. **İş listesi** (Backlog) sekmesini aç.
2. İş listesi bölümünün üstündeki **Create sprint** düğmesine bas. Boş kutu oluşur: “ABC Sprint 12”.
3. Kutudaki **…** → **Edit sprint** ile adı, tarihleri ve hedefi gir.
4. İş listesinden işleri kutuya **sürükle** ya da kartın menüsünden **Move to → ABC Sprint 12** seç.
5. Birden çok iş için Ctrl/Cmd veya Shift ile seçip hepsini birden taşı.

:::dialog Edit sprint penceresi
Edit sprint: ABC Sprint 12
Sprint name*=ABC Sprint 12
Duration=2 weeks
Start date=1 Mart 2027 09.00
End date=12 Mart 2027 17.00
Sprint goal=Kullanıcı kayıtlı kartıyla güvenle ödeyebilsin
> Cancel, Update
:::

## Birden çok sprinti önceden açmak
İki sprint ileriye kutu açmak, paydaşlara sırayı göstermek için yararlıdır. Beş sprint ileriye iş dağıtmak ise hayalî bir plan üretir.

## Adlandırma
- “ABC Sprint 12” gibi **proje ön eki** kullan. JQL ve raporlarda “Sprint 12” adı on projede birden çıkar.
- Tarih eklemek istersen yıl-hafta biçimi sıralanır: “ABC 2027-H10”.

!dikkat Sprint **panoya**, iş kaydı (issue) ise **projeye** aittir. İki projeyi kapsayan panoda açılan sprint iki projenin işlerini de alabilir. “Bu sprint nereden geldi?” sorusunun nedeni genelde budur.
`, ['“Create sprint” düğmesi görünmüyorsa şirket yönetimli projede ne kontrol edilir?', 'Scrum panosu ve Manage sprints izni', 'Profil fotoğrafı', 'Hikâye puanı (Story Points) değeri', 'Etiket (Label) listesi', 'Kanban panosunda sprint yoktur; izin eksikse düğme de görünmez.']);

t('sprint-baslatma', 'Sprint başlatma (Start sprint)', 4, `
Sprint başlayana kadar işler yalnızca iş listesindedir (Backlog). **Start sprint** dediğinde panoya (Board) gelir ve kalan iş grafiği (burndown) ölçümü başlar.

## Başlatmadan önce son kontrol
1. Her işin tahmini var mı? Puansız iş kalan iş grafiğinde görünmez.
2. Hedef yazılı mı?
3. Toplam puan kapasiteyi aşıyor mu?
4. Önceki sprint kapandı mı?

## Adımlar
1. **İş listesinde** (Backlog) sprint kutusunun sağındaki **Start sprint** düğmesine bas.
2. Ad, süre ve tarihleri doğrula.
3. **Sprint hedefini** (Sprint goal) yaz.
4. **Start**.

Sprint hemen **Pano** (Board) sekmesine düşer.

:::chart burndown Başlangıç anındaki 40 puan, ölçümün taban çizgisidir
:::

## Düğme pasifse
| Görünen | Neden | Çözüm |
| Start sprint gri | Kutu boş | İş ekle |
| | Başka sprint açık | Onu tamamla ya da paralel sprinti aç |
| | İznin yok | Manage sprints iste |
| | Sıradaki değil | Kutuyu yukarı taşı |

## Paralel sprint
Aynı projede iki ekip çalışıyorsa yönetici **Parallel sprints** özelliğini açabilir. Her ekip kendi sprintini başlatır. Ekip hızı (Velocity) karışmasın diye her ekibe ayrı pano vermek daha temizdir.

!dikkat Sprint başladıktan sonra eklenen iş **kapsam değişikliği** sayılır ve Sprint Report’ta yıldızla görünür. Planlamayı bitirmeden başlatma.

!ipucu Başlangıç tarihi ileri alınsa da ölçüm düğmeye bastığın an başlar. Pazartesi planladıysan cuma akşamından başlatma.
`, ['Tahmini olmayan bir iş kalan iş grafiğini nasıl etkiler?', 'Puanı olmadığı için grafikte görünmez', 'Grafiği sıfırlar', 'Sprinti kapatır', 'Çift sayılır', 'Kalan iş grafiği, kalan puanları toplar; puansız iş katkı yapmaz.']);

t('sprint-tamamlama', 'Sprint tamamlama (Complete sprint)', 4, `
Sprint süresi dolunca kendiliğinden kapanmaz; biri **Complete sprint** demelidir. Bu an, ekip hızına (velocity) yazılacak puanı belirler.

## Kapatmadan önce
1. Panoyu ekiple yürü: gerçekten biten ama kartı taşınmamış iş var mı?
2. Yarım işleri **Done yapma**. Bölünebiliyorsa biten parçayı ayrı hikâye (Story) olarak kapat.
3. Kalan işlerin nereye gideceğine ürün sahibi (Product Owner) ile karar ver.

## Adımlar
1. **Pano** (Board) sekmesinde sağ üstteki **Complete sprint** düğmesine bas.
2. Jira biten ve açık iş sayısını gösterir.
3. **Move open work items to** alanından seç: sonraki sprint, iş listesi (backlog) ya da yeni sprint.
4. **Complete sprint**.

:::dialog Sprint kapatma penceresi
Complete ABC Sprint 12
Completed=5 iş
Open=2 iş
Move open work items to*=Backlog
> Cancel, Complete sprint
:::

## Kapanınca ne olur?
| | Sonuç |
| Biten işler | Sprint’te kalır, panodan kalkar |
| Açık işler | Seçtiğin yere gider; eski sprint bilgisi Sprint alanında saklanır |
| Raporlar | Sprint Report ve ekip hızı grafiği (Velocity Chart) güncellenir |

“Done” sayılan, **panonun en sağ kolonuna** eşlenmiş statüdür; adının Done olması gerekmez.

!dikkat Alt görevi açık olan üst iş bitmiş sayılmaz; Jira kapatırken uyarır. Alt görevleri tamamla ya da ayır.

!not Yanlış kapatılan sprint **Reopen** ile yeniden açılabilir: Sprint Report sayfası → **… → Reopen sprint**. Aktif başka sprint olmamalıdır.
`, ['Sprint kapatılırken yarım kalan işe ne yapılmalı?', 'İş listesine veya sonraki sprinte taşınmalı', 'Puanı kaybolmasın diye Done yapılmalı', 'Silinmeli', 'Sprint uzatılmalı', 'Yarım işi bitmiş saymak ekip hızını yapay yükseltir.']);

t('sprint-tasima', 'İşleri sprintler arasında taşıma', 4, `
Bir işi başka sprinte almak gündelik bir işlemdir; önemli olan **ne zaman** yapıldığıdır. Sprint başlamadan önce yapılan taşıma planlama, sonra yapılan kapsam değişikliğidir.

## Taşıma yolları
1. **İş listesinde (Backlog) sürükle:** Kartı bir sprint kutusundan diğerine bırak.
2. **Kart menüsü:** **…** → **Move to** → sprint seç.
3. **İş kaydı (Issue) içinden:** Details → **Sprint** alanını değiştir.
4. **Toplu:** İş listesinde çoklu seç ve sürükle ya da Bulk change → Edit → Sprint.

## Sprint’i başka sıraya koymak
Gelecek sprintlerin sırasını değiştirmek için sprint başlığındaki **…** → **Move sprint up / down** kullanılır. Aktif sprint her zaman en üsttedir.

## Sprintten sprinte sürüklenen işler
Aynı iş üç sprinttir taşınıyorsa sorun zaman değil, işin kendisidir.

| Belirti | Olası neden | Yapılacak |
| Her sprint “%80” | İş çok büyük | Kullanıcı adımına göre böl |
| Hep başlanmadan kalıyor | Öncelik gerçek değil | İş listesinde aşağı al |
| Dış ekip bekleniyor | Bağımlılık çözülmemiş | Çözülmeden sprinte alma |

Birden çok sprint görmüş işleri bulmak için kapanan sprintlerde olup hâlâ açık olanlara bak:

:::text
project = ABC AND sprint in closedSprints() AND sprint in openSprints() AND statusCategory != Done
:::

## Puanı ne yapmalı?
Yarım iş taşınırken puanı **değiştirme** yaygın ve en basit yaklaşımdır: iş bittiği sprintte tam puan yazılır. Uzun dönemde ortalama dengelenir. Puanı her taşımada kırpmak, ekip hızını (velocity) muhasebe işine çevirir.
`, ['Üç sprinttir “%80” kalan iş için en doğru adım hangisidir?', 'Daha küçük parçalara bölmek', 'Dördüncü sprinte aynen taşımak', 'Done yapmak', 'Puanını sıfırlamak', 'Sürekli yarım kalması işin fazla büyük olduğunu gösterir.']);

t('sprint-hedefi', 'Sprint hedefi (Sprint Goal)', 4, `
Sprint hedefi, sprintin **neden** değerli olduğunu anlatan tek cümledir. İş listesi değişebilir, hedef sabit kalır. Zor anda “Hangisini bırakalım?” sorusunu hedef cevaplar.

## İyi ve kötü hedef
| Hedef | Değerlendirme |
| ABC-11, 16, 18 ve 12’yi bitirmek | İş listesi; neden yok |
| Ödeme iyileştirmeleri | Bitip bitmediği anlaşılmaz |
| Kullanıcı kayıtlı kartıyla güvenle ödeyebilsin | Kime, ne sağladığı belli, doğrulanabilir |
| Ödeme terk oranını ölçebilir hâle gelelim | Öğrenme hedefi; geçerli |

Sına: Hedefi paydaşa okuduğunda “Peki bitti mi?” sorusuna **evet/hayır** cevabı verebiliyor musun?

## Jira’da hedef
1. Sprint başlatırken veya **Edit sprint** ile **Sprint hedefi** (Sprint goal) alanına yaz.
2. Hedef iş listesinde (Backlog) sprint başlığının altında ve panonun (Board) üstünde görünür.
3. Kapanışta Sprint Report’ta da yer alır.

## Birden çok hedef varsa
Ekip aynı anda üç üründe çalışıyorsa tek hedef zorlanır. Dürüst çözüm, **en önemli** olanı hedef yapıp diğerlerini “ayrıca” diye anmaktır. Üç eşit hedef, hedefsizliktir.

!ornek Sekizinci gün iki iş açık: ödeme geçmişi ekranı ve 3D Secure hatası. Hedef “kayıtlı kartıyla **güvenle** ödeyebilsin” dediği için karar iki dakikada çıkar: herkes 3D Secure hatasına yüklenir, geçmiş ekranı kalabilir. Hedef tutulmuş, sprint başarılı sayılmıştır.

!ipucu Günlük toplantıda (Daily Scrum) panoya bakmadan önce hedefi sesli oku. On saniye sürer, yan işlere kaymayı azaltır.
`, ['En iyi sprint hedefi hangisidir?', 'Kullanıcı kayıtlı kartıyla güvenle ödeyebilsin', 'Beş işi bitirmek', 'Backend işleri', 'Daha çok çalışmak', 'Değeri anlatır ve ulaşılıp ulaşılmadığı doğrulanabilir.']);

t('story-point-hesaplama', 'Hikâye puanı hesaplama (Story Points)', 7, `
Hikâye puanı (Story Point) “hesaplanmaz”, **karşılaştırılır**. Yöntem: bir referans iş seç, diğerlerini ona göre konumlandır.

## Üç boyut
| Boyut | Sorulacak soru |
| Emek (Effort) | Ne kadar iş var? |
| Karmaşıklık (Complexity) | Ne kadar zor, kaç parça birbirine bağlı? |
| Belirsizlik (Uncertainty) | Neyi bilmiyoruz? |

Çok emek isteyen ama basit iş ile az emekli ama belirsiz iş aynı puanı alabilir.

## Neden 1, 2, 3, 5, 8, 13?
Büyük işlerde tahmin hatası da büyür. Dizideki aralıkların açılması, “21 mi 22 mi?” gibi sahte hassasiyeti engeller. 13’ün üstü “böl” demektir.

## ABC ekibinin cetveli
| Puan | Referans iş | Özelliği |
| 1 | Bildirim metnini değiştir | Bilinen, tek yer |
| 2 | Bildirim metinlerini üç dilde hazırla | Az emek, risk yok |
| 3 | 3D Secure dönüş hatası | Nedeni araştırılacak |
| 5 | Kayıtlı kartla ödeme | Birkaç katman, test ister |
| 8 | Taksit seçenekleri | Banka entegrasyonu bilinmiyor |
| 13 | Yeni ödeme sağlayıcısı | Bölünmeli |

Cetveli ekibin duvarına ya da proje sayfasına as; altı ayda bir güncelle.

## Uygulama: taksit seçenekleri
1. Referansa bak: “Kayıtlı kartla ödeme” 5 puandı.
2. Emek benzer, ama üç bankanın kuralı farklı: karmaşıklık yüksek.
3. Banka dokümanı henüz gelmedi: belirsizlik yüksek.
4. Karar: **8**. Ekip ayrıca 2 puanlık bir araştırma işi (spike) açıp belirsizliği azaltmayı seçebilir.

## Puanlar nerede tutulur?
Puanlar üst işe (hikâye, görev, hata) girilir, alt göreve girilmez. Alanın görünmesi için ekip yönetimli projede (team-managed) **Tahminleme** (Estimation) özelliği açık olmalıdır.

!dikkat “5 puan kaç gün eder?” sorusuna sabit çevrim tablosuyla cevap verme. Doğru cevap: “Sprint başına yaklaşık 16 puan bitiriyoruz; bu büyük iş (Epic) 48 puan, yani yaklaşık üç sprint.”
`, ['Bir iş 21 puan gibi görünüyorsa ne yapılmalı?', 'Daha küçük işlere bölünmeli', 'En iyi geliştiriciye verilmeli', '13’e yuvarlanmalı', 'Puansız bırakılmalı', 'Büyük tahmin, işin yeterince anlaşılmadığını gösterir.'],
['Hangi üçlü hikâye puanını belirler?', 'Emek, karmaşıklık, belirsizlik', 'Saat, maliyet, kâr', 'Öncelik, etiket, sürüm', 'Kıdem, maaş, deneyim', 'Kişiden bağımsız, işe ait üç boyuttur.']);

t('estimation', 'Tahminleme (Estimation)', 5, `
Tahminin amacı geleceği bilmek değil, **ekipte ortak anlayış** oluşturmaktır. İki kişinin aynı işe 2 ve 8 demesi, en değerli bilgidir: biri diğerinin görmediği bir şeyi görmüştür.

## Planning Poker
1. Ürün sahibi (Product Owner) işi okur, sorular sorulur.
2. Herkes aynı anda gizli puan seçer, birlikte açar.
3. En düşük ve en yüksek veren **nedenini** anlatır.
4. Yeniden oylanır. İki turda uzlaşma yoksa yüksek olan alınır ya da iş bölünür.

!ornek “Ödeme geçmişi ekranı” için Elif 3, Zeynep 8 verir. Zeynep, iade edilen ödemelerin farklı gösterilmesi gerektiğini hatırlatır. Kimsenin aklında yoktu. Puan 5 olur, kabul kriterine bir madde eklenir.

## Yöntem karşılaştırması
| Yöntem | Ne zaman? | Hız |
| Planning Poker | Sprint öncesi 5–10 iş | Yavaş, derin |
| Affinity / duvar | 30+ işi kabaca dizmek | Hızlı |
| Tişört bedeni (S, M, L) | Büyük iş (Epic) düzeyinde | Çok hızlı |
| Saat (Original estimate) | Zaman takibi yapılan ekipler | Orta |
| Sayarak (#NoEstimates) | İşler zaten benzer küçüklükteyse | Anlık |

## Jira’da tahmin ayarı
- **Ekip yönetimli proje** (Team-managed): Space settings → Features → **Estimation**; hikâye puanı (Story points) veya zaman.
- **Şirket yönetimli proje** (Company-managed): Board settings → **Estimation** → Estimation statistic: Hikâye puanı, Original time estimate, Issue count.

Zamanla tahmin yapılacaksa **Time tracking** alanları kullanılır: ^2d 4h^ biçiminde yazılır; harcanan süre **Log work** ile girilir.

!dikkat Tahmini sonradan gerçekleşene uydurma. 3 dediğin iş 8 çıktıysa 3 bırak; farkı retrospektifte konuş. Düzeltilen tahmin, öğrenmeyi siler.
`, ['Planning Poker’da herkesin aynı anda açmasının nedeni nedir?', 'İlk söyleyenin diğerlerini etkilemesini önlemek', 'Oyunu hızlandırmak', 'Jira’nın kuralı olması', 'Puanları gizlemek', 'Çapa etkisi önlenir, gerçek görüş ayrılıkları görünür olur.']);

t('velocity', 'Ekip hızı (Velocity)', 5, `
Ekip hızı (Velocity), ekibin bir sprintte **tamamladığı** puanların toplamıdır. Yarım işin puanı sayılmaz. Tek sprint bir şey söylemez; son 3–5 sprintin ortalaması söyler.

:::chart velocity Taahhüt ile tamamlanan zamanla birbirine yaklaşıyor
:::

## Grafiği okuma
- **İki çubuk yakınlaşıyorsa** ekip kendini daha iyi tanıyor demektir. Yukarıdaki örnekte Sprint 8’de 34’e 26 olan fark, Sprint 12’de kapanmış.
- **Taahhüt hep yüksekse** kapasite aşılıyor; planlamada daha az iş alın.
- **Tamamlanan çok dalgalıysa** işler büyük ya da sprint sık bölünüyor.

## Tahmin yapma
:::text
Epic’te kalan: 48 puan
Son üç sprint: 35, 36, 38  → ortalama ≈ 36
Kötü durum (en düşük): 35  → 48 / 35 = 1,4 sprint
Sonuç: 2 sprint söyle, 1,5 deme
:::

Aralık vermek tek tarih vermekten dürüsttür: “İki sprintte biter; büyük bir sürpriz olursa üç.”

## Grafiği açma
1. Projede **Reports** sekmesine git.
2. **Velocity chart** (ekip yönetimli projede “Velocity report”) seç.
3. Dönemi belirle. Gösterge paneline (Dashboard) **Sprint Velocity** bilgi kutusu (gadget) olarak da eklenebilir.

## Ekip hızının kötüye kullanımı
| Yapılan | Sonuç |
| “Hızınızı %20 artırın” demek | Puanlar şişer, iş artmaz |
| Ekipleri hızla kıyaslamak | Farklı cetveller; anlamsız |
| Kişi bazında hız ölçmek | Yardımlaşma biter |
| Ekip hızını hedef yapmak | Ölçü bozulur |

!dikkat Ekipten biri ayrıldığında ya da sprint süresi değiştiğinde eski ortalama geçersizdir. Üç sprint yeniden ölç.
`, ['Ekip hızı hesabına hangi işler girer?', 'Sprint içinde tamamen biten işler', 'Başlanan bütün işler', 'İş listesindeki (Backlog) işler', '%50’den fazlası bitenler', 'Yalnızca Done olan işlerin puanı sayılır.'],
['Yönetici iki ekibi ekip hızı ile kıyaslamak istiyor. Neden yanlış?', 'Her ekibin puan cetveli farklıdır', 'Ekip hızı gizlidir', 'Jira bunu engeller', 'Ekip hızı yalnızca Kanban’da vardır', 'Puan göreli bir birimdir; ekipler arası anlam taşımaz.']);

/* ------------------------------------------------------------------ */
module({ id: 'kanban', key: 'KAN', level: 2, title: 'Kanban Yönetimi', desc: 'Sprint olmadan akışı yönetmek: doğru kolonlar, WIP limitleri, kulvarlar (swimlane) ve tıkanıklığı gösteren grafikler.' });

t('kanban-nedir', 'Kanban nedir?', 6, `
Kanban, işi **görünür kılıp aynı anda yapılan iş sayısını sınırlayarak** akışı hızlandıran yöntemdir. Adı Japoncada “görsel kart/tabela” demektir; Toyota’nın üretim sisteminden gelir. Sprint, zorunlu rol ya da tahmin yoktur.

## Dört temel uygulama
1. **Görselleştir:** İşi kolonlara ve kartlara dök.
2. **WIP’i sınırla:** Aynı anda başlanan işi azalt.
3. **Akışı yönet:** Kartların nerede beklediğine bak.
4. **Kuralları açık et:** “Done ne demek?” herkes için aynı olsun.

:::board Destek ekibinin Kanban panosu
# TO DO
XYZ-7 bug - - | Form gönderilmiyor
XYZ-9 task - - | Çerez tercihleri
# IN PROGRESS | 2
XYZ-5 story - Elif | Yeni ana sayfa
XYZ-6 task - Deniz | Blog içeriklerini taşı
# IN REVIEW | 2
XYZ-11 task - Can | Form doğrulama metinleri
# DONE
XYZ-10 bug - Elif | Mobil menü kapanmıyor
:::

## Scrum ile farkı
| | Scrum | Kanban |
| Ritim | Sabit sprint | Sürekli akış |
| İş alma | Planlamada toplu | Yer açıldıkça tek tek |
| Değişiklik | Sprint içinde sınırlı | Her an |
| Ana ölçü | Ekip hızı (Velocity) | Çalışma süresi (Cycle time), iş bitirme hızı (throughput) |
| Sınır | Sprint kapasitesi | WIP limiti |
| Pano | Sprint sonunda sıfırlanır | Sürekli yaşar |

## İki süreyi ayır
- **Toplam süre** (Lead time): İstek açıldığı andan bitene kadar. Müşterinin hissettiği süre.
- **Çalışma süresi** (Cycle time): Çalışmaya başlanan andan bitene kadar. Ekibin süresi.

!ornek Bir istek 12 gün önce açıldı, 3 gün önce başlandı, bugün bitti. Toplam süre 12, çalışma süresi 3 gündür. Ekibi hızlandırmak 3’ü düşürür; asıl 9 günlük bekleme önceliklendirme sorunudur.

## Kanban ne zaman doğru?
- İş düzensiz geliyorsa: destek, operasyon, içerik
- Öncelikler her gün değişiyorsa
- Ekip Scrum toplantılarını yük olarak görüyorsa (önce nedenini konuşmak kaydıyla)
`, ['Toplam süre neyi ölçer?', 'İsteğin açılmasından bitmesine kadar geçen süreyi', 'Yalnızca kodlama süresini', 'Sprint süresini', 'Toplantı süresini', 'Müşterinin beklediği toplam süredir.'],
['Kanban’da yeni iş ne zaman alınır?', 'Kolonda yer açıldığında', 'Her pazartesi', 'Sprint başında', 'Yönetici istediğinde', 'Çekme (pull) sistemi: kapasite boşalınca sıradaki çekilir.']);

t('kanban-board-olusturma', 'Kanban panosu oluşturma (Kanban Board)', 5, `
## Yeni projeyle birlikte
1. **Create space** → **Kanban** şablonu → **Use template**.
2. Yönetim biçimini seç, ad ve key ver.
3. Pano hazır gelir: To Do, In Progress, Done (ve şirket yönetimli projede Selected for Development).

## Var olan projeye pano ekleme (company-managed)
1. Arama çubuğundan ya da yan menüden **Boards → View all boards** sayfasını aç.
2. **Create board** → **Kanban** seç.
3. Kaynağı belirle:
  - **Board from an existing space:** bir veya birden çok proje
  - **Board from an existing saved filter:** hazır bir JQL filtresi
4. Ad ver, konumunu (hangi projede görünecek) seç, oluştur.

!not Ekip yönetimli (Team-managed) projelerde ana pano projeyle birlikte gelir; ek panolar ihtiyaca göre proje içinden eklenir ve kapsamı o projeyle sınırlıdır. Birden çok projeyi tek panoda görmek istiyorsan şirket yönetimli pano (board) ve filtre kullan.

## Panonun kalbi: pano filtresi (board filter)
Şirket yönetimli pano bir JQL filtresidir. Filtre ne getirirse o görünür.

:::jql
project in (ABC, XYZ) AND issuetype = Bug ORDER BY priority DESC
:::

!dikkat Filtre, panoyu kullanacak herkesle **paylaşılmış** olmalı. Paylaşılmamış filtreye dayanan pano başkalarında boş ya da hatalı açılır.

## Panonu ilk gün test et
1. Bir kart aç: doğru kolona düştü mü?
2. Sona kadar sürükle: her geçiş çalışıyor mu?
3. Başka bir kullanıcıyla aç: kartları görüyor mu?
4. Done’daki kartların ne zaman kaybolacağını ayarla: şirket yönetimli Kanban’da biten işler iki hafta sonra panodan gizlenir (**Hide completed work items older than** ayarı).
`, ['Şirket yönetimli bir panoda hangi kartların görüneceğini ne belirler?', 'Panonun JQL filtresi', 'Kart rengi', 'Oluşturanın unvanı', 'Sprint hedefi', 'Pano, kayıtlı bir filtrenin görsel hâlidir.']);

t('kolon-olusturma', 'Kolon oluşturma (Columns)', 5, `
Kolon, işin **bir aşamasını** gösterir. Kolonlar ekibin gerçek adımlarını yansıttığında tıkanma görünür olur.

## Şirket yönetimli proje (Company-managed)
1. Panoda **…** → **Board settings** → **Columns**.
2. **Add column** ile ad ve kategori gir.
3. Statüleri kolonların altına **sürükle**. Bir kolonda birden çok statü olabilir; bir statü yalnızca tek kolonda.
4. Kolonları sürükleyerek sırala.
5. Sağdaki **Unmapped statuses** alanında kalan var mı bak; oradaki statülerin kartları **panoda görünmez**.

## Ekip yönetimli proje (Team-managed)
1. Panoda en sağdaki **+** düğmesine tıkla.
2. Kolona ad ver. Jira aynı adda bir statü de oluşturur.
3. Adı değiştirmek için başlığa tıkla, silmek için **…** → **Delete**; kartların gideceği kolon sorulur.

## Kaç kolon?
| Çok az | Dengeli | Çok fazla |
| To Do, Done | To Do, In Progress, In Review, Testing, Done | 12 kolon, yatay kaydırma |
| Tıkanıklık gizli | Her kolon farklı bir iş | Kimse panoyu okumaz |

Yeni kolon eklemeden önce sor: “Kart burada beklerse farklı birinin harekete geçmesi gerekir mi?” Cevap hayırsa kolon gereksizdir.

## Bekleme kolonları
“In Review” kolonunda kart **bekliyor mu** yoksa **inceleniyor mu** belli olmaz. Olgun ekipler bunu ayırır:

:::flow Bekleme ve çalışma ayrı
TO DO, IN PROGRESS, READY FOR REVIEW, IN REVIEW, DONE
4>2 Değişiklik iste
:::

!ornek ABC ekibi ayrımı yaptığında kartların ortalama 2,5 gün “Ready for Review”da beklediğini, incelemenin ise yalnızca 1 saat sürdüğünü görür. Sorun hız değil, sıradır.
`, ['“Unmapped statuses” alanında kalan bir statünün kartları ne olur?', 'Panoda görünmez', 'Silinir', 'Done sayılır', 'En sola düşer', 'Kolona eşlenmemiş statüler panoda yer almaz.']);

t('kolon-workflow', 'İş akışı bağlantısı (Workflow mapping)', 4, `
Pano ile iş akışı (workflow) ayrı şeylerdir: **iş akışı kuralı koyar, pano gösterir.** Kartı bir kolona bıraktığında aslında arka planda bir geçiş (Transition) çalıştırırsın.

:::tree Üç katman
Kolon: Testing (panodaki görünüm)
  Statü: TESTING ve READY FOR TEST (kolona eşlenmiş)
    Geçiş: “Teste gönder” (IN REVIEW → READY FOR TEST)
:::

## Eşleme sonuçları
| Durum | Ne olur? |
| Kolona tek statü eşli | Bırakınca o statüye geçer |
| Kolona iki statü eşli | Bırakırken hangi statü olduğu sorulur (iki hedef alan) |
| İş akışında geçiş yok | Kolon pasif kalır, kart geri döner |
| Statü kolona eşli değil | Kart panodan kaybolur |
| Geçişte zorunlu ekran var | Kart bırakılınca form açılır |

## “Kart Done’a gitmiyor” sorununu çözme
1. İş kaydını (Issue) aç, durum düğmesine bak: **Done** seçeneği listede var mı?
2. Yoksa iş akışında bu statüden Done’a geçiş tanımlı değildir ya da kısıtlama seni kapsamıyordur.
3. Varsa panoda eşlemeyi kontrol et: Board settings → Columns.
4. Uyarı mesajı çıkıyorsa doğrulama kuralı vardır; mesajda eksik alan yazar.

## Simplified workflow
Şirket yönetimli (Company-managed) projede pano “Simplified workflow” kullanıyorsa kolon eklemek statüyü de oluşturur ve her statüden her statüye geçiş serbesttir. Hız kazandırır ama kural koymaya izin vermez. Kural gerekiyorsa normal iş akışına geçilir.

!ipucu Bir iş akışına yeni statü eklediğinde ikinci adımı unutma: **panoda kolona eşle**. “Kartlarım kayboldu” şikâyetlerinin çoğu bu adımın atlanmasındandır.

Denemek için: [Workflow Lab](#workflow-lab).
`, ['İş akışına yeni statü ekledin; kartlar panodan kayboldu. Neden?', 'Statü bir kolona eşlenmedi', 'Lisans bitti', 'Kartlar silindi', 'Filtre paylaşıldı', 'Yeni statüyü Board settings → Columns altında bir kolona sürüklemek gerekir.']);

t('wip-limit', 'Devam eden iş sınırı (WIP Limit)', 6, `
**WIP (Work in Progress) limiti**, bir kolonda aynı anda bulunabilecek iş sayısının üst sınırıdır. Kanban’ın motorudur: sınır yoksa pano yalnızca renkli bir listedir.

## Neden az iş daha hızlı biter?
İki işi sırayla yapmak ile aynı anda yapmak:

| | 1. iş biter | 2. iş biter | Ortalama |
| Sırayla (her biri 5 gün) | 5. gün | 10. gün | 7,5 gün |
| Aynı anda, yarı yarıya | 9. gün | 10. gün | 9,5 gün |

Toplam emek aynı, ilk iş dört gün erken teslim edilir. Gerçekte iş değiştirmenin zihinsel maliyeti farkı daha da büyütür.

Little yasası bunu formüle döker: **Ortalama cycle time = WIP ÷ günlük biten iş**. Günde 2 iş bitiren ekipte 12 açık iş varsa ortalama süre 6 gündür; 6 açık işle 3 güne iner.

:::board Limit aşıldığında kolon uyarı rengine döner
# TO DO
XYZ-9 task - - | Çerez tercihleri
# IN PROGRESS | 3
XYZ-5 story - Elif | Yeni ana sayfa
XYZ-6 task - Deniz | Blog içeriklerini taşı
# IN REVIEW | 2
XYZ-11 task - Can | Form metinleri
XYZ-12 bug - Mert | Arama boş dönüyor
XYZ-13 task - Elif | Site haritası
# DONE
XYZ-10 bug - Elif | Mobil menü
:::

## Limit koyma
1. **Şirket yönetimli proje** (Company-managed): Board settings → **Columns** → Column constraint: Issue count → kolon başlığında **Max** gir.
2. **Ekip yönetimli proje** (Team-managed): Kolon başlığı **…** → **Set column limit**.

Jira limiti **zorlamaz**, yalnızca kolonu renklendirir. Kurala uymak ekip kararıdır.

## Sayıyı nasıl seçersin?
1. Başlangıç: o aşamada çalışan kişi sayısı + 1.
2. İki hafta uygula.
3. Kolon hep doluysa önce nedeni bul, limiti hemen yükseltme.
4. Hiç dolmuyorsa bir düşür.

## Limit dolunca ne yapılır?
Yeni iş başlatılmaz; **sağdaki kolona yardım edilir**. Yukarıdaki panoda “In Review” dolu: Elif yeni kart almak yerine bir inceleme yapar. Limitin amacı budur: tıkanmayı ekibin ortak sorunu hâline getirmek.
`, ['“In Review” kolonu limitini aştı. Boşta kalan geliştirici ne yapmalı?', 'Bekleyen incelemelere yardım etmeli', 'Yeni bir iş başlatmalı', 'Limiti yükseltmeli', 'Kartları geri taşımalı', 'Amaç yeni iş açmak değil, tıkanmayı gidermektir.'],
['Günde 2 iş bitiren ekipte 10 açık iş varsa ortalama çalışma süresi (cycle time) kaçtır?', '5 gün', '2 gün', '10 gün', '20 gün', 'Little yasası: 10 ÷ 2 = 5.']);

t('swimlanes', 'Kulvarlar (Swimlanes)', 4, `
Kulvar (Swimlane), panoyu **yatay satırlara** böler. Kolon “hangi aşamada”, kulvar “hangi gruba ait” sorusunu cevaplar.

## Seçenekler
| Kulvar türü | Ne zaman? |
| Queries (JQL) | “Acil”, “Müşteri”, “Diğer” gibi özel gruplar |
| Büyük işler (Epics) | Aynı anda birkaç büyük hedef yürürken |
| Stories | Alt görevleri üst işin satırında toplamak için |
| Atanan kişiler (Assignees) | Kişi bazında yükü görmek için |
| Spaces | Pano birden çok projeyi kapsıyorsa |
| No swimlanes | Az kart varsa, en sade hâl |

## Ayarlama
- **Şirket yönetimli proje** (Company-managed): Board settings → **Swimlanes** → **Base swimlanes on**.
- **Ekip yönetimli proje** (Team-managed): Panonun üstündeki **Group** menüsü: Atanan kişi, alt görev (Subtask), büyük iş. Görünüm seçimi olduğu için sık değiştirilebilir.

## Acil kulvarı (Expedite) kurma
1. Board settings → Swimlanes → **Queries** seç.
2. İlk satıra ad: “Acil”, JQL: ^priority = Highest^.
3. Onu en üste sürükle. Alttaki “Everything else” geri kalanı alır.
4. Ekip kuralı koy: bu kulvarda aynı anda **en çok bir** iş olur.

!ornek Canlıda ödeme durduğunda kart Highest yapılır, kendiliğinden en üst kulvara çıkar. Herkes elindekini bırakır. Kulvar boş olduğunda ekip planlı işine döner; kimse “Hangisi acildi?” diye sormaz.

!dikkat Kulvarlar sırayla değerlendirilir: bir kart **ilk eşleştiği** kulvara düşer. Geniş bir sorguyu üste koyarsan alttaki kulvarlar boş kalır.
`, ['Bir kart iki kulvarın sorgusuna da uyuyorsa nerede görünür?', 'Üstteki ilk eşleşen kulvarda', 'İkisinde birden', 'Hiçbirinde', 'Everything else kulvarında', 'Sorgular yukarıdan aşağıya değerlendirilir.']);

t('quick-filters', 'Hızlı filtreler (Quick Filters)', 4, `
Hızlı filtre (Quick filter), panonun üstünde duran ve tıklayınca kartları **geçici olarak süzen** düğmedir. Panoyu değiştirmez, yalnızca o an gördüğünü daraltır. Yalnızca seni etkiler.

## Hazır süzgeçler
Cloud panosunda avatarlar (kişiye göre), **Büyük iş** (Epic), **Type**, **Etiket** (Label) gibi süzgeçler kutudan çıkar. Ekip yönetimli (Team-managed) panolarda **Filter** menüsü çoğu ihtiyacı karşılar.

## Kendi filtreni ekleme (company-managed)
1. Board settings → **Quick filters**.
2. **Name** ve **JQL** gir, açıklama yaz.
3. **Add**. Düğme panonun üstünde belirir.

## İşe yarayan altı filtre
| Ad | JQL |
| Benim işlerim | ^assignee = currentUser()^ |
| Sahipsiz | ^assignee is EMPTY^ |
| Son 24 saat | ^updated >= -1d^ |
| Takılan | ^Flagged is not EMPTY^ |
| Yalnızca hatalar | ^issuetype = Bug^ |
| 5 gündür kıpırdamayan | ^status CHANGED BEFORE -5d AND NOT status CHANGED AFTER -5d^ |

Birden çok filtreye tıklarsan **AND** ile birleşir: “Benim işlerim” + “Yalnızca hatalar” = bana atanmış hatalar.

!ornek Günlük toplantıda (Daily Scrum) Can sırayla avatarlara tıklamak yerine “Takılan” ve “5 gündür kıpırdamayan” filtrelerini açar. Yirmi kart yerine konuşulması gereken üç kart kalır.

!dikkat “Kartlarım yok oldu” mesajının sık nedeni, açık unutulmuş bir hızlı filtredir. Önce **Clear filters** dene.

## Hızlı filtre mı, ayrı pano mu?
Aynı ekip, geçici bakış: hızlı filtre. Farklı ekip, farklı kolonlar: ayrı pano.
`, ['İki hızlı filtre birlikte seçilirse nasıl birleşir?', 'AND ile', 'OR ile', 'Yalnızca sonuncusu geçerli olur', 'Birbirini iptal eder', 'Her filtre listeyi biraz daha daraltır.']);

t('card-layout', 'Kart düzeni (Card Layout)', 4, `
Kart, iş kaydının (issue) vitrinidir. Doğru iki-üç bilgi, karta tıklama ihtiyacını azaltır; fazlası panoyu okunmaz yapar.

## Kartta varsayılan olarak
Özet, iş tipi simgesi, anahtar, öncelik, tahmin ve atanan kişi (Assignee) avatarı.

## Alan ekleme
- **Şirket yönetimli proje** (Company-managed): Board settings → **Card layout** → iş listesi (backlog) ve aktif pano için ayrı ayrı **en çok üç** ek alan.
- **Ekip yönetimli proje** (Team-managed): Panodaki **View settings** menüsünden gösterilecek alanlar açılıp kapatılır.

## Hangi alan kime?
| Ekip | Yararlı ek alan |
| Yazılım | Düzeltme sürümü (Fix version), büyük iş (Epic), Development |
| Destek | Due date, Müşteri |
| Pazarlama | Yayın tarihi, Kanal |
| Herkes | Days in column (kolonda geçen gün noktaları) |

## Days in column
Şirket yönetimli projede açılan bu seçenek, kartın altına bulunduğu kolonda geçirdiği gün kadar **nokta** koyar. Ölçüm yapmadan önce bile hangi kartın yaşlandığını gösterir.

## Kart renkleri
Board settings → **Card colors** ile renkler iş tipine, önceliğe, kişiye ya da JQL’e göre verilir.

| Renk | JQL |
| Kırmızı | ^due < startOfDay()^ |
| Turuncu | ^due <= 3d^ |
| Gri | ^Flagged is not EMPTY^ |

!dikkat Rengi **tek bir anlam** için kullan. Tip, öncelik ve ekip aynı anda renklenirse kimse ne demek olduğunu hatırlamaz. Rengi göremeyenler için aynı bilgi kartta yazı olarak da bulunmalı.
`, ['Şirket yönetimli panoda karta en çok kaç ek alan eklenebilir?', '3', '1', '10', 'Sınırsız', 'Kartın okunur kalması için sınır üçtür; iş listesi ve pano ayrı ayarlanır.']);

t('board-ayarlari', 'Pano ayarları (Board settings)', 5, `
**Board settings**, şirket yönetimli (company-managed) panonun kontrol odasıdır: panoda **…** → **Board settings**. Değiştirmek için pano yöneticisi olmak gerekir.

## Bölümler
| Bölüm | Ne işe yarar? |
| General | Ad, yöneticiler, **board filter**, alt filtre (sub-filter) |
| Columns | Kolonlar, statü eşleme, WIP limiti |
| Kulvarlar (Swimlanes) | Yatay gruplar |
| Hızlı filtreler (Quick filters) | Tek tık süzgeçler |
| Card colors / layout | Kartın görünümü |
| Tahminleme (Estimation) | Scrum’da tahmin ölçütü |
| Working days | Çalışma günleri, tatiller, saat dilimi |
| Detail view | İş kaydı (Issue) panelindeki alanlar |
| Zaman çizelgesi (Timeline) | Zaman çizelgesi ayarı |

Ekip yönetimli projede (Team-managed) karşılığı Space settings → **Board** ve panodaki **View settings**’tir; filtre ve kolon eşleme sadeleştirilmiştir.

## İlk kurulumda bakılacaklar
1. **General → Administrators:** En az iki kişi.
2. **Board filter:** Sonunda ^ORDER BY Rank ASC^ var mı? Yoksa kartlar sürüklenerek sıralanamaz.
3. **Working days:** Resmî tatilleri ekle. Kalan iş grafiğindeki (Burndown) düz çizgilerin bir kısmı tatildir.
4. **Kanban sub-filter:** Yayınlanan işleri gizlemek için varsayılan: ^fixVersion in unreleasedVersions() OR fixVersion is EMPTY^.

## Pano kopyalama ve silme
- **Copy board:** Ayarları yeni ekip için çoğaltır, filtre ortak kalır; yeni filtre bağlamayı unutma.
- **Delete board:** Yalnızca pano silinir, **iş kayıtları silinmez**.

!dikkat Pano filtresini değiştirmek panoyu kullanan herkesi etkiler ve Scrum panosunda geçmiş raporları da değiştirebilir. Kişisel bakış için hızlı filtre kullan.

!ornek Mert panoda kartları sürükleyip sıralayamaz. General bölümünde filtrenin ^ORDER BY priority DESC^ ile bittiği görülür. ^ORDER BY Rank ASC^ yapılınca düzelir.
`, ['Panoda kartlar sürüklenerek sıralanamıyorsa neye bakılır?', 'Pano filtresinin ORDER BY Rank ile bitmesine', 'Kart rengine', 'Atanan kişiye (Assignee)', 'Büyük iş (Epic) adına', 'Sıra Rank alanında tutulur; başka sıralama varsa sürükleme çalışmaz.'],
['Pano silinirse iş kayıtlarına ne olur?', 'Hiçbir şey olmaz', 'Silinirler', 'Arşivlenirler', 'Unassigned olurlar', 'Pano yalnızca bir görünümdür.']);

t('kanban-raporlari', 'Kanban raporları (Reports)', 5, `
Kanban’da soru “Kaç puan bitirdik?” değil, “**İş ne kadar sürede akıyor ve nerede bekliyor?**”dur.

## Üç temel ölçü
| Ölçü | Cevapladığı soru | İyi yönü |
| Çalışma süresi (Cycle time) | Başladıktan sonra kaç günde bitiyor? | Azalan ve az dağılan |
| İş bitirme hızı (Throughput) | Haftada kaç iş bitiyor? | Sabit |
| WIP | Aynı anda kaç iş açık? | Sınırlı |

## Jira’daki raporlar
- **Control Chart** (company-managed): Her nokta bir iş, yüksekliği çalışma süresi. [Ayrıntı](#control-chart)
- **Kümülatif akış diyagramı** (Cumulative Flow Diagram): Kolonlardaki birikim. [Ayrıntı](#cfd)
- **Cycle time report** (ekip yönetimli proje ve Insights)
- **Created vs Resolved** bilgi kutusu (gadget): Gelen ile biten yarışı

:::chart control 13 Mart’taki 12 günlük iş, konuşulması gereken istisnadır
:::

## Haftalık 10 dakikalık okuma
1. Kontrol grafiğinde (Control chart) **aykırı noktaya** tıkla: bu iş neden 12 gün sürdü?
2. CFD’de genişleyen şeridi bul: iş nerede birikiyor?
3. İş bitirme hızı gelenden az mı? Created vs Resolved’a bak.
4. Tek bir deney seç: “Bu hafta inceleme limiti 2.”

## Söz verme: yüzdelik kullan
Ortalama 4 gün diyorsan işlerin yarıya yakını bunu aşar. Bunun yerine: “İşlerin **%85’i 6 günde** bitiyor.” Bu cümle hem dürüst hem planlanabilirdir. Son 20 işin sürelerini küçükten büyüğe diz, 17’ncisi senin %85 değerindir.

!dikkat Kartlar geç güncelleniyorsa bütün bu raporlar yanlıştır. Ölçüme başlamadan önce iki hafta yalnızca kart disiplinine odaklan.
`, ['“İşlerin %85’i 6 günde biter” demek neden ortalamadan iyidir?', 'Aşma riskini de anlattığı için daha güvenilir söz verir', 'Daha küçük sayı olduğu için', 'Jira böyle istediği için', 'Ortalama hesaplanamadığı için', 'Ortalama, işlerin büyük kısmının onu aşabileceğini gizler.']);

t('cfd', 'Kümülatif Akış Diyagramı (Cumulative Flow Diagram)', 6, `
Kümülatif akış diyagramı (CFD), her günün sonunda **hangi statüde kaç iş olduğunu** üst üste şeritler hâlinde gösterir. Tıkanıklığı en erken haber veren grafiktir.

:::chart cfd Ortadaki In Progress şeridi 13 Mart’a kadar genişliyor, sonra daralıyor
:::

## Nasıl okunur?
- **Yatay mesafe** (bir işin girişinden çıkışına): yaklaşık çalışma süresi (cycle time).
- **Dikey kalınlık:** o gün o aşamadaki iş sayısı (WIP).
- **En üst çizginin eğimi:** iş geliş hızı. **Done şeridinin eğimi:** bitirme hızı.

## Şekiller ve anlamları
| Gördüğün | Anlamı | Yapılacak |
| Şeritler paralel | Dengeli akış | Devam |
| Orta şerit genişliyor | Başlanan, bitenden fazla | WIP limitini uygula |
| Done düz | Hiçbir şey bitmiyor | Engeli hemen bul |
| Üst çizgi dikleşiyor | İş akını | Önceliklendir, hayır de |
| Basamak basamak Done | İşler toplu kapatılıyor | Kartları günlük güncelle |

Örnek grafikte 13 Mart’ta In Progress 12’ye çıkmış. Ekip yeni iş almayı durdurunca 22 Mart’ta 6’ya inmiş ve bitenler 11’den 24’e çıkmış.

## Açma
1. **Reports** → **Cumulative flow diagram**.
2. Tarih aralığını seç. Çok uzun aralık son haftaları ezer; 4–6 hafta idealdir.
3. İstemediğin kolonları (ör. İş listesi) lejanttan kapat.
4. Gösterge panelinde (Dashboard) görmek için aynı adlı bilgi kutusunu (gadget) ekle.

!dikkat Kolon ya da statü eşlemesini değiştirirsen grafiğin geçmişi de yeniden çizilir. Ani sıçramayı yorumlamadan önce pano ayarı değişmiş mi diye bak.
`, ['CFD’de In Progress şeridinin sürekli genişlemesi ne anlatır?', 'Başlanan iş bitenden fazla', 'Ekip hızlanıyor', 'İşler siliniyor', 'Sprint bitti', 'WIP birikiyor; yeni işe başlamadan süreni bitirmek gerekir.'],
['CFD’de yatay mesafe yaklaşık olarak neyi verir?', 'Çalışma süresi (Cycle time)', 'Hikâye puanı (Story Points)', 'Ekip sayısı', 'Bütçe', 'Bir işin sisteme girişi ile çıkışı arasındaki süredir.']);
})();
