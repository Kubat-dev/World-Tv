/* BEGINNER · Jira’ya başlangıç ve temel kavramlar */
(() => {
const { module, topic: t, concept: k } = JA;

module({ id: 'basics', key: 'BAS', level: 1, title: 'Jira’ya Başlangıç', desc: 'Jira’nın ne olduğunu, hangi ürünün kime göre olduğunu ve ekranda neyin nerede durduğunu öğren. Modülün sonunda ilk projeni oluşturmuş olacaksın.' });

t('jira-nedir', 'Jira nedir?', 6, `
Jira, Atlassian’ın geliştirdiği bir **iş takip ve proje yönetimi** uygulamasıdır. 2002’de yazılım hatalarını kaydetmek için çıktı; bugün bir yazılım ekibinin sprintini de, insan kaynaklarının işe alım sürecini de, bir destek masasının taleplerini de yönetebilir.

## Temel fikir: her iş bir kayıttır
Jira’da yapılacak her iş bir **iş kaydı** (issue) olarak kaydedilir. Bu kayıt dört soruya cevap verir:

- **Ne yapılacak?** Özet (Summary) ve açıklama (Description)
- **Kim yapacak?** Atanan kişi (Assignee)
- **Hangi aşamada?** Statü (Status)
- **Ne kadar acil?** Öncelik (Priority) ve bitiş tarihi (Due date)

İş kayıtları bir **proje** içinde toplanır, bir **iş akışı** (Workflow) boyunca ilerler ve bir **pano** (Board) üzerinde görünür. Jira’nın geri kalan bütün özellikleri bu dört parçanın üzerine kuruludur.

:::tree Jira’nın yapı taşları
Jira sitesi: **sirketiniz.atlassian.net**
  Proje (Space): ABC Mobil
    epic ABC-10 Mobil ödeme deneyimi
      story ABC-11 Kayıtlı kartla ödeme
        subtask ABC-15 Ödeme butonu
      bug ABC-16 3D Secure dönüşü hatalı
:::

## Excel listesi ya da mesaj grubundan farkı
| İhtiyaç | Tablo / mesajlaşma | Jira |
| Kimin üzerinde? | Elle güncellenir, eskir | Atanan kişi alanı, değişince bildirim gider |
| Ne zaman değişti? | Bilinmez | Her değişiklik History’de kişi ve saatiyle durur |
| Süreç kuralları | İnsanlara güvenilir | İş akışı izin vermediği geçişi yaptırmaz |
| Rapor | Elle hazırlanır | Kalan iş grafiği (Burndown), ekip hızı (velocity), gösterge paneli (dashboard) hazır gelir |
| Arama | Ctrl + F | JQL ile çok koşullu sorgu |

!ornek Bir mobil uygulama ekibinde test uzmanı Zeynep, ödeme ekranında hata bulur. Jira’da bir hata (Bug) açar; geliştirici Mert’e atanır, Mert düzeltince kart “In Review”a geçer, Zeynep doğrulayıp “Done” yapar. Üç ay sonra aynı hata görülürse nasıl çözüldüğü kayıtta hazırdır.

## Jira ne değildir?
- **Belge deposu değildir.** Uzun dokümanlar için Confluence gibi bir araç gerekir; Jira’dan bağlantı verilir.
- **Sohbet aracı değildir.** Yorumlar işle ilgili kararları kaydetmek içindir.
- **Süreci kendi başına düzeltmez.** Ekip kartlarını güncellemezse en iyi kurulum bile yanlış bilgi gösterir.

!degisti Atlassian 2025’te Jira Cloud’da “issue” yerine “work item”, “project” yerine **space** demeye başladı. Kavram aynıdır; JQL ve API’de eski adlar sürer. Bu kılavuzda yerleşik terimler kullanılır.
`, ['Jira’da takip edilen her iş kaydına genel olarak ne denir?', 'İş kaydı (Issue)', 'Pano (Board)', 'Gösterge paneli (Dashboard)', 'İş akışı (Workflow)', 'Pano ve gösterge paneli işleri gösteren ekranlardır, iş akışı ise işin izlediği yoldur. Kaydın kendisi iş kaydıdır.'],
['Bir işin geçen ay kimin tarafından kapatıldığını nereden görürsün?', 'İş kaydının History (geçmiş) bölümünden', 'Profil ayarlarından', 'Proje adından', 'Bu bilgi saklanmaz', 'Jira her alan değişikliğini kişi ve zamanıyla kaydeder.']);

t('jira-kullanim-amaclari', 'Jira hangi amaçlarla kullanılır?', 6, `
Jira’nın gücü, aynı yapı taşlarının çok farklı işlere uydurulabilmesidir. Değişen yalnızca iş tipleri, alanlar ve iş akışıdır.

## Ekiplere göre kullanım
| Ekip | İş kaydı (Issue) neyi temsil eder? | Tipik iş akışı |
| Yazılım geliştirme | Özellik, hata, teknik borç | To Do → In Progress → In Review → Testing → Done |
| Pazarlama | Kampanya, içerik, görsel | Fikir → Hazırlık → Onay → Yayında |
| İnsan kaynakları | Aday, işe başlama adımı | Başvuru → Görüşme → Teklif → İşe başladı |
| Hukuk | Sözleşme incelemesi | Geldi → İnceleniyor → İmzada → Tamamlandı |
| BT destek | Talep, arıza | Açık → İşlemde → Müşteri bekleniyor → Çözüldü |
| Satın alma | Satın alma talebi | Talep → Yönetici onayı → Sipariş → Teslim |

## Altı temel kullanım amacı
- **Planlama:** İşleri iş listesinde (backlog) topla, sıraya koy, sprint veya tarihlere böl.
- **İzleme:** Pano üzerinde neyin nerede tıkandığını gör.
- **Hata yönetimi:** Hatayı adımları, ortamı ve ekran görüntüsüyle kaydet; düzeltildiği sürüme bağla.
- **Sürüm takibi:** 2.4.0’a hangi işlerin girdiğini tek listede gör.
- **Denetlenebilirlik:** Kim, neyi, ne zaman değiştirdi sorusuna kanıtla cevap ver.
- **Otomasyon:** Tekrarlayan atama, hatırlatma ve güncellemeleri kurala bağla.

!ornek Bir pazarlama ekibi kampanyayı **Büyük iş** (Epic), her içeriği **Görev** (Task), tasarım ve metin adımlarını **Alt görev** (Sub-task) olarak açar. Takvim görünümünde (Calendar) yayın günlerini, panoda onay bekleyenleri izler. Hiç kod yazmadan yazılım ekibiyle aynı aracı kullanmış olur.

## Jira ne zaman fazla gelir?
Tek kişilik kısa bir yapılacaklar listesi için Jira ağır kalır. Şu sorulardan en az ikisine “evet” diyorsan Jira karşılığını verir:

1. İş birden fazla kişinin elinden geçiyor mu?
2. Kimin neyi ne zaman yaptığını sonradan göstermen gerekiyor mu?
3. İşler aynı aşamalardan tekrar tekrar geçiyor mu?
4. Yönetime düzenli ilerleme raporu veriyor musun?
`, ['Pazarlama ekibi Jira’yı kullanmak isterse ne yapmalıdır?', 'İş tiplerini ve iş akışını kendi sürecine göre kurgulamalıdır', 'Önce yazılım öğrenmelidir', 'Ayrı bir program satın almalıdır', 'Yalnızca hata (Bug) tipini kullanmalıdır', 'Yapı taşları aynıdır; iş tipi, alan ve iş akışı (workflow) sürece göre değişir.']);

t('jira-software', 'Jira Software nedir?', 6, `
Jira Software, yazılım ekipleri için tasarlanan Jira sürümüydü: **Scrum ve Kanban panoları, iş listesi (backlog), sprint, sürüm ve geliştirme araçları bağlantıları** bu ürünle geldi. 2024’te Atlassian, Jira Software ile Jira Work Management’ı birleştirdi; Cloud’da ürünün adı artık yalnızca **Jira**.

!degisti İş ilanlarında, eğitimlerde ve Data Center’da “Jira Software” adını hâlâ göreceksin. Cloud’daki Jira, eski Jira Software’in bütün özelliklerini içerir.

## Öne çıkan özellikler
| Özellik | Ne sağlar? | İlgili konu |
| İş listesi (Backlog) | Yapılacak işlerin öncelik sıralı listesi | [İş listesi](#backlog) |
| Scrum panosu (Scrum board) | Aktif sprintin günlük görünümü | [Sprint](#sprint) |
| Kanban panosu (Kanban board) | Sürekli akış ve WIP limiti | [Kanban nedir?](#kanban-nedir) |
| Zaman çizelgesi (Timeline) | Büyük işleri (Epic) tarih çizelgesinde gösterir | [Plans](#plans) |
| Releases | Sürüm içeriği ve ilerlemesi | [Releases](#releases) |
| Development paneli | İş kaydına (Issue) bağlı dal (branch), commit, pull request | [Entegrasyonlar](#integrations) |
| Raporlar | Kalan iş grafiği (Burndown), ekip hızı (velocity), kontrol grafiği (control chart) | [Gösterge paneli (Dashboard) ve raporlama](#dashboard-olusturma) |

## Kod ile işin bağlanması
Jira’ya GitHub, GitLab veya Bitbucket bağlandığında, dal adına ya da commit mesajına iş anahtarını yazmak yeterlidir:

:::bash
git checkout -b ABC-11-kayitli-kart
git commit -m "ABC-11 kart listesi servisini ekle"
:::

Böylece ABC-11 ekranındaki **Development** panelinde dal, commit, pull request ve dağıtım durumu görünür. Test uzmanı geliştiriciye sormadan kodun canlıya çıkıp çıkmadığını anlar.

## Kimler için uygun?
- Scrum veya Kanban uygulayan yazılım ekipleri
- Sürüm çıkaran ürün ekipleri
- Kod deposu ile iş takibini eşleştirmek isteyenler

!dikkat Yazılım özelliklerini yalnızca “var” diye açma. Sürüm çıkarmayan bir ekibin düzeltme sürümü (Fix version) alanı, tahmin yapmayan bir ekibin hikâye puanı (Story Points) alanı sadece kalabalık yaratır.
`, ['Cloud’da “Jira Software” bugün hangi adla sunuluyor?', 'Jira', 'Confluence', 'Jira Align', 'Trello', '2024’te Jira Software ve Jira Work Management tek bir “Jira” ürününde birleşti.'],
['Bir commit’in iş kaydı ekranında görünmesi için ne gerekir?', 'Commit mesajında iş anahtarının geçmesi ve depo bağlantısının kurulu olması', 'Commit’in cuma günü yapılması', 'İş kaydının Done olması', 'Yöneticinin onaylaması', 'Anahtar (ör. ABC-11) commit ile iş kaydını eşleştirir.']);

t('jira-service-management', 'Jira Service Management nedir?', 7, `
Jira Service Management (JSM), **talep alan** ekipler içindir: BT destek, İK, tesis yönetimi, müşteri hizmetleri. Jira’da işi ekip kendisi açar; JSM’de ise işi çoğu zaman **Jira kullanmayan biri** bir form veya e-postayla başlatır.

## İki taraflı yapı
| | Talep sahibi (Customer) | Temsilci (Agent) |
| Ne görür? | Sade bir destek portalı | Kuyruklar, iç notlar, tüm alanlar |
| Ne yapar? | Form doldurur, yanıt yazar | Talebi atar, çözer, kapatır |
| Lisans | Ücretsiz | Ücretli kullanıcı |

:::flow Basit bir talep akışı
OPEN, IN PROGRESS, WAITING FOR CUSTOMER, RESOLVED
3>2 Müşteri yanıtladı
2>4 Çözüldü
:::

## Temel kavramlar
- **Portal:** Çalışanın veya müşterinin talep açtığı sayfa.
- **Request type (talep tipi):** “Yeni laptop istiyorum”, “VPN çalışmıyor” gibi anlaşılır form. Arkada bir iş tipine (issue type) bağlıdır.
- **Queue (kuyruk):** Temsilcilerin işlediği, JQL ile tanımlı liste.
- **SLA:** “İlk yanıt 4 saat içinde” gibi süre hedefi. Müşteri beklenirken sayaç durdurulabilir.
- **Knowledge base:** Confluence makaleleriyle talep açılmadan cevap önerme.
- **Incident, Change, Problem:** BT hizmet yönetimi süreçleri için hazır pratikler.

!ornek Can’ın bilgisayarı açılmaz. Telefonundan portala girip “Donanım arızası” formunu doldurur. Talep BT kuyruğuna düşer, SLA sayacı başlar. Temsilci “Seri numarasını yazar mısın?” diye sorunca talep “Waiting for customer”a geçer ve sayaç durur. Can cevap verince tekrar işler.

## Jira mı, JSM mi?
1. İşi ekip kendisi planlıyorsa: **Jira**.
2. İş ekip dışından geliyorsa ve yanıt süresi önemliyse: **JSM**.
3. Destek talebi yazılım değişikliği gerektiriyorsa ikisi birlikte: temsilci talebi geliştirme projesindeki bir hataya (Bug) bağlar.

!dikkat JSM’de yorum yazarken iki seçenek vardır: **Add internal note** (yalnızca ekip) ve **Reply to customer** (talep sahibi de görür). İç değerlendirmeyi yanlış kutuya yazmak en sık yapılan hatadır.
`, ['JSM’de portal üzerinden talep açan kişi için genellikle ne gerekir?', 'Ücretli temsilci lisansı gerekmez', 'Site yöneticisi olmak gerekir', 'Marketplace uygulaması gerekir', 'JQL bilmek gerekir', 'Talep sahipleri (customers) ücretsizdir; lisans talepleri işleyen temsilciler içindir.'],
['Talep sahibinin görmemesi gereken bir not nasıl yazılır?', 'Add internal note ile', 'Reply to customer ile', 'Summary alanına', 'Portal duyurusu olarak', 'İç not yalnızca ekibe görünür.']);

t('jira-work-management', 'Jira Work Management nedir?', 5, `
Jira Work Management (JWM), yazılım dışı ekipler için sadeleştirilmiş Jira’ydı; daha öncesinde adı **Jira Core**’du. 2024’ten beri ayrı bir ürün değildir: özellikleri, **Jira içindeki business (iş) şablonlarına** dönüştü.

!degisti Bugün JWM satın alınmaz. Yeni proje açarken Marketing, HR, Finance, Design, Operations gibi bir şablon seçersen aynı deneyimi alırsın.

## İş projelerinin görünümleri
| Görünüm | Ne işe yarar? | En uygun olduğu iş |
| Summary | Projenin genel durumu | Haftalık bakış |
| List | Satır içi düzenlenen tablo | Excel’den gelen ekipler |
| Pano (Board) | Aşamalara göre kartlar | Onay süreçleri |
| Calendar | Bitiş tarihine göre takvim | İçerik ve etkinlik planı |
| Zaman çizelgesi (Timeline) | Başlangıç–bitiş çubukları | Kampanya planı |
| Forms | Ekip dışından iş toplama | “Tasarım talep et” formu |

## Yazılım projesinden farkı
- İş listesi (Backlog) ve sprint ön planda değildir; işler tarihe göre yönetilir.
- Varsayılan iş tipi **Görevdir** (Task), hikâye (Story) ve hata (Bug) gelmez.
- İş akışı kısadır: To Do → In Progress → Done.

!ornek İnsan kaynaklarından Deniz, “Yeni çalışan karşılama” için bir iş projesi açar. Her yeni çalışan bir görev, “bilgisayar hazırla”, “e-posta hesabı aç”, “oryantasyon planla” ise alt görevdir. Takvim görünümünde kimin hangi gün başladığını görür.

## Aynı sitede birlikte yaşamak
En büyük kazanç, iş ve yazılım ekiplerinin aynı sitede olmasıdır. Pazarlama “Lansman duyurusu” görevini, yazılımın “2.4.0 sürümü” büyük işine (Epic) **is blocked by** bağlantısıyla bağlayabilir; sürüm kayarsa ikisi de bunu aynı ekrandan görür.
`, ['Cloud’da Jira Work Management özelliklerine bugün nasıl ulaşılır?', 'Jira’da bir business şablonuyla proje açarak', 'Ayrı JWM lisansı alarak', 'Yalnızca Data Center kurarak', 'Confluence üzerinden', 'JWM 2024’te Jira ile birleşti; iş şablonları olarak yaşıyor.']);

t('cloud-datacenter', 'Jira Cloud ve Data Center farkları', 8, `
Jira iki biçimde çalışır. **Cloud**’da Atlassian barındırır, sen tarayıcıdan girersin. **Data Center**’da yazılımı kendi sunucularına kurarsın; güncelleme, yedek ve performans senin sorumluluğundadır.

## Yan yana
| Konu | Cloud | Data Center |
| Barındırma | Atlassian | Kendi sunucun veya özel bulutun |
| Güncelleme | Sürekli, otomatik | Sürüm yükseltmeyi sen yaparsın |
| Adres | sirket.atlassian.net | Kendi alan adın |
| Proje türü | Ekip yönetimli proje (Team-managed) ve şirket yönetimli proje (company-managed) | Yalnızca klasik (şirket yönetimli projeye benzer) |
| Terimler | Space, iş kaydı (work item), iş tipi (work type) | Project, iş kaydı (issue), iş tipi (issue type) |
| İş akışı (Workflow) editörü | Yeni editör; koşullar (Conditions) yerine “Restrict transition” | Klasik editör; koşullar, doğrulayıcılar (Validators), geçiş sonrası işlemler (Post Functions) |
| Genişletme | Forge ve Connect uygulamaları, otomasyon | Java eklentileri, ScriptRunner ile tam sunucu erişimi |
| Veritabanına erişim | Yok; API kullanılır | Var (önerilmez ama mümkün) |
| Kullanıcı yönetimi | admin.atlassian.com | Jira içinden veya LDAP/Crowd |
| Lisans | Kullanıcı başına abonelik: Free, Standard, Premium, Enterprise | Yıllık, kullanıcı kademeli |

## Data Center’ın geleceği
Atlassian, Jira Data Center için kullanım sonu takvimi yayımladı:

:::line
30 Mart 2026|Yeni müşterilere satış durdu|Daha önce lisansı olmayan kurumlar artık Data Center alamıyor.
30 Mart 2028|Mevcut müşterilere satış duruyor|Yeni abonelik ve kullanıcı artırımı yapılamayacak.
28 Mart 2029|Kullanım sonu (End of life)|Abonelikler sona erer, ürünler salt okunur hâle gelir.
:::

!not Tarihler Atlassian’ın [Data Center End of Life](https://www.atlassian.com/licensing/data-center-end-of-life) sayfasından alınmıştır. Geçiş planlıyorsan güncel hâlini oradan doğrula.

## Cloud planları kabaca
| Plan | Kime göre? | Ayırt eden |
| Free | En çok 10 kullanıcı | 2 GB depolama; izin şemaları özelleştirilemez, denetim kaydı (audit log) yok |
| Standard | Büyüyen ekip | 250 GB, roller ve gelişmiş izinler, denetim kaydı |
| Premium | Birden fazla ekibin ortak planı | Plans, deneme ortamı (sandbox), arşivleme, sınırsız depolama, %99,9 SLA |
| Enterprise | Büyük kurum | Çoklu site, gelişmiş kimlik ve analitik |

## Hangisini kullandığını nasıl anlarsın?
1. Adres çubuğuna bak: ^.atlassian.net^ ile bitiyorsa Cloud’dasın. (Cloud’da özel alan adı da tanımlanabilir.)
2. Data Center’da sayfanın altında ^Jira v10.x^ gibi bir sürüm numarası yazar.
3. Cloud’da solda menü çubuğu, Data Center’ın eski sürümlerinde üstte menü çubuğu bulunur.

!dikkat İnternette bulduğun bir anlatım ekranına uymuyorsa ilk ihtimal, diğer sürüm için yazılmış olmasıdır. Aramana “Jira Cloud” veya “Jira Data Center” ekle.
`, ['Adresin sirket.atlassian.net ise hangi sürümü kullanıyorsun?', 'Jira Cloud', 'Jira Data Center', 'Jira Server', 'Jira Align', 'atlassian.net alan adı Cloud sitelerine aittir.'],
['Ekip yönetimli projeler nerede bulunur?', 'Yalnızca Cloud’da', 'Yalnızca Data Center’da', 'Her ikisinde', 'Hiçbirinde', 'Ekip yönetimli proje türü Cloud’a özgüdür.']);

t('arayuz', 'Jira arayüzünü tanıma', 7, `
Jira ilk açıldığında kalabalık görünür ama ekranın mantığı basittir: **üstte her yerden erişilen araçlar, solda nereye gideceğin, ortada üzerinde çalıştığın şey.**

:::ui Numaralar aşağıdaki açıklamalarla eşleşir
:::

## Ekranın sekiz bölgesi
1. **Uygulama geçişi (App switcher):** Confluence gibi diğer Atlassian ürünlerine geçiş.
2. **Arama (Search):** Anahtar (ABC-11), başlık veya proje adıyla arar. Gelişmiş arama ve JQL’e buradan geçilir.
3. **Create:** Nerede olursan ol yeni iş kaydı (issue) açar. Kısayolu ^c^ tuşudur.
4. **Bildirimler, yardım, ayarlar ve profil:** Dişli simgesi yönetim ayarlarıdır; yetkine göre içeriği değişir.
5. **Yan menü (Sidebar):** Son açtıkların, projeler, filtreler, panolar.
6. **Yol izi (Breadcrumb):** Hangi projede olduğunu gösterir, üst sayfaya götürür.
7. **Proje sekmeleri:** Summary, iş listesi (Backlog), pano (Board), zaman çizelgesi (Timeline), Reports gibi görünümler. Projeye göre değişir.
8. **Çalışma alanı:** Pano, liste ya da iş kaydı ekranı.

## İş kaydı ekranının düzeni
Bir karta tıkladığında iş kaydı ayrıntısı açılır. Sol tarafta **içerik** (açıklama, alt görevler, bağlantılar, yorumlar), sağ tarafta **alanlar** (atanan kişi, öncelik, Sprint…) bulunur. Durum, sağ sütunun en üstündeki düğmeden değiştirilir.

:::issue status|Status düğmesi issue’nun iş akışındaki yerini değiştirir
:::

## Zaman kazandıran kısayollar
| Tuş | Ne yapar? |
| ^c^ | Yeni iş kaydı oluşturur |
| ^/^ | Aramaya gider |
| ^m^ | Açık iş kaydına yorum yazar |
| ^i^ | İş kaydını kendine atar |
| ^.^ | Komut penceresini (action dialog) açar |
| ^?^ | Bütün kısayolları listeler |

!ipucu Kısayollar çalışmıyorsa profil menüsündeki kişisel ayarlardan kapatılmış olabilir. Atlassian bazı tuşları değiştirebildiği için güncel listeyi ^?^ ile görmek en güvenilir yoldur.

!dc Data Center’ın yaygın sürümlerinde gösterge panelleri (Dashboards), Projects, iş kayıtları, panolar menüleri üst çubuktadır ve iş kaydı alanları Cloud’daki gibi tıklayıp yerinde değiştirilebilir, ancak düzen farklıdır. Yeni Data Center sürümleri de yan menüye geçmiştir.
`, ['Hangi projede olduğunu ve üst sayfayı gösteren bölge hangisidir?', 'Breadcrumb (yol izi)', 'App switcher', 'Create düğmesi', 'Bildirim zili', 'Yol izi “Spaces / ABC Mobil / ABC-11” biçiminde konumunu gösterir.'],
['Nerede olursan ol yeni iş kaydı açmanın en hızlı yolu nedir?', '^c^ tuşuna basmak', 'Profil menüsünü açmak', 'Sayfayı yenilemek', 'Gösterge paneli oluşturmak', 'c (create) kısayolu her ekrandan Create penceresini açar.']);

t('ana-sayfa', 'Ana sayfa kullanımı', 5, `
Jira’ya girince ilk gördüğün **For you** sayfası, sana özel bir başlangıç noktasıdır. Ekibin değil, **senin** işini gösterir.

## Sayfada neler var?
| Bölüm | Gösterdiği | Ne zaman kullan? |
| Recommended / Recent spaces | Son girdiğin projeler | Günün başında projeye atlamak için |
| Worked on | Son değiştirdiğin iş kayıtları (issue) | “Dün neredeydim?” sorusu için |
| Viewed | Yalnızca baktıkların | Kaybettiğin kaydı bulmak için |
| Assigned to me | Sana atanmış açık işler | Gün planını yapmak için |
| Starred | Yıldızladıkların | Sürekli döndüğün kayıtlar için |

!not Bölüm adları ve sırası Atlassian tarafından zaman zaman değiştirilir; mantık aynı kalır: son işlerin, sana atananlar ve yıldızladıkların.

## Sabah rutini (3 dakika)
1. **Assigned to me** sekmesini aç. Durumu “In Progress” olup bitmiş iş varsa ilerlet.
2. Bildirim ziline bak; adının geçtiği (mention) yorumları yanıtla.
3. Projenin **Pano** (Board) sekmesine geç ve bugün yapacağın kartı “In Progress”e taşı.

!ornek Mert pazartesi sabahı cuma günü yarım bıraktığı işin anahtarını hatırlamıyor. Arama yapmak yerine **Worked on** sekmesini açar; ABC-16 listenin başındadır.

## Ana sayfayı değiştirmek
Doğrudan projene ya da bir gösterge paneline (dashboard) düşmek istersen yan menüde ilgili öğeyi yıldızla; **Starred** altında her zaman elinin altında olur. Tarayıcı yer imi de iş görür: proje panosunun adresi sabittir.

!dc Data Center’da giriş sayfası genellikle **System Dashboard**’dur. Profil menüsünden “My Jira Home” ile gösterge paneli, panolar veya Issue Navigator seçilebilir.
`, ['Geçen hafta düzenlediğin ama anahtarını unuttuğun bir kaydı nerede ararsın?', 'For you sayfasındaki Worked on bölümünde', 'Denetim kaydında (Audit log)', 'İzin şemasında (Permission scheme)', 'Profil fotoğrafında', 'Worked on son değiştirdiğin kayıtları listeler.']);

t('dashboard-mantigi', 'Gösterge paneli mantığı (Dashboard)', 6, `
**Gösterge paneli (Dashboard)**, farklı projelerden gelen bilgileri küçük kutular hâlinde tek ekranda toplayan sayfadır. Her kutuya **bilgi kutusu** (gadget) denir.

## Pano (Board) ile gösterge paneli karıştırılmamalı
| | Pano (Board) | Gösterge paneli (Dashboard) |
| Amaç | İşi yürütmek | Durumu izlemek |
| İçerik | Taşınabilir kartlar | Grafik, sayı ve listeler |
| Kapsam | Genelde tek ekip | Birden çok proje olabilir |
| Kullanan | Ekip üyeleri, her gün | Yönetici, takım lideri, haftalık |

## Nasıl çalışır?
Gösterge panelinin kendi verisi yoktur. Zincir şöyledir:

:::flow Veri iş kaydından (issue) bilgi kutusuna akar
Issues, JQL filtresi, Gadget, Dashboard
:::

- **İş kayıtları** günlük işle değişir.
- **Filtre**, hangi iş kayıtlarının sayılacağını belirler.
- **Bilgi kutusu** (Gadget), filtre sonucunu grafik veya tablo olarak çizer.
- **Gösterge paneli** (Dashboard), bilgi kutularını yan yana dizer.

Bu yüzden yanlış görünen bir grafiğin nedeni çoğu zaman bilgi kutusu değil, arkasındaki filtredir.

:::dash Takım lideri için örnek gösterge paneli
Aktif sprint burndown|Sprint hedefe yetişiyor mu?
Statüye göre dağılım|Pasta grafik: To Do, In Progress, Done
Sahipsiz acil hatalar|Filter Results: atanmamış, yüksek öncelikli hatalar
Oluşan ve çözülen hatalar|Created vs Resolved, son 30 gün|w
:::

## İyi bir gösterge panelinin üç kuralı
1. **Tek soruya cevap versin.** “Sürüm çıkmaya hazır mı?” iyi bir sorudur; “her şey” değildir.
2. **İlk ekrana sığsın.** Kaydırma gerektiren bilgi kutusuna bakılmaz.
3. **Her bilgi kutusu bir eyleme bağlansın.** Sayı kötüleştiğinde kimin ne yapacağı belli değilse bilgi kutusunu kaldır.

!dikkat Gösterge paneli paylaşmak, filtreyi paylaşmak demek değildir. Filtre özelse başkaları bilgi kutusu yerine hata görür. Ayrıntısı [Gösterge paneli paylaşma](#dashboard-paylasma) konusunda.
`, ['Bilgi kutusunda yanlış sayı görüyorsan önce neyi kontrol etmelisin?', 'Bilgi kutusunun kullandığı filtreyi (JQL)', 'Monitör ayarlarını', 'Profil fotoğrafını', 'İş akışı (Workflow) adını', 'Bilgi kutusu yalnızca filtrenin getirdiği iş kayıtlarını çizer.'],
['Kartları sürükleyip işi yürüttüğün ekran hangisidir?', 'Pano (Board)', 'Gösterge paneli (Dashboard)', 'Denetim kaydı (Audit log)', 'Filtre (Filter)', 'Gösterge paneli izleme, pano yürütme ekranıdır.']);

t('navigasyon-menusu', 'Navigasyon menüsü', 6, `
Jira Cloud’da ana gezinme soldaki **yan menüdedir (sidebar)**. 2025’te yenilenen bu menüde üst çubuk yalnızca arama, oluşturma ve kişisel araçlara ayrıldı.

## Menü öğeleri
| Öğe | Götürdüğü yer |
| For you | Sana özel başlangıç sayfası |
| Recent | Son açtığın proje, pano, filtre ve kayıtlar |
| Starred | Yıldızladıkların |
| Plans | Ekipler arası yol haritaları (Premium ve üzeri) |
| Spaces | Projelerin; altında proje içi görünümler |
| Filters | Kayıtlı JQL aramaları ve tüm kayıtları arama |
| Gösterge panelleri (Dashboards) | Gösterge panelleri |
| Teams, Goals, Assets | Kurumun kullandığı ek Atlassian özellikleri |
| Apps | Kurulu Marketplace uygulamaları |

## Menüyü kendine göre düzenleme
1. Yan menüde **More** (Diğer) seçeneğine tıkla.
2. **Customize sidebar**’ı seç.
3. Kullanmadığın öğelerin işaretini kaldır, sık kullandıklarını yukarı sürükle.
4. Kaydet. Değişiklik yalnızca senin ekranını etkiler.

## Proje içindeki sekmeler
Projeye girdiğinde üstte görünümler sıralanır. Ekibin ihtiyacı olmayanlar gizlenebilir, yenileri **+** ile eklenebilir.

- **Summary:** Son 7 günün özeti, statü dağılımı
- **İş listesi** (Backlog): Sıradaki işler ve sprint planı
- **Pano** (Board): Üzerinde çalışılan işler
- **List:** Tablo görünümü, satır içi düzenleme
- **Zaman çizelgesi** (Timeline): büyük işlerin (Epic) tarih çizelgesi
- **Reports, Releases, Code:** Yazılım projelerinde

!ipucu Aradığın sekme yoksa önce **More** menüsüne bak. Orada da yoksa o özellik projede kapalıdır; proje yöneticisi Space settings → Features bölümünden açabilir (team-managed).

!ornek Zeynep her gün aynı üç ekrana giriyor: ABC panosu, “Test bekleyenler” filtresi ve sürüm gösterge paneli. Üçünü de yıldızlar, Starred’ı menünün başına taşır. Artık her birine tek tıkla ulaşır.
`, ['Customize sidebar ile yaptığın değişiklik kimi etkiler?', 'Yalnızca seni', 'Bütün siteyi', 'Projedeki herkesi', 'Yalnızca yöneticileri', 'Yan menü düzeni kişiseldir.'],
['Kayıtlı JQL aramalarına hangi menüden ulaşılır?', 'Filters', 'Plans', 'Apps', 'For you', 'Filters, kayıtlı aramaları ve gelişmiş arama ekranını barındırır.']);

t('profil-ayarlari', 'Profil ayarları', 5, `
Sağ üstteki avatarına tıklayınca iki farklı ayar yeri görürsün. Karıştırmak kolaydır:

| Ayar yeri | Neyi yönetir? |
| **Account settings** (id.atlassian.com) | Ad, fotoğraf, e-posta, parola, iki adımlı doğrulama, dil, saat dilimi, API token |
| **Personal settings** (Jira içinde) | Jira bildirimleri, kısayollar, izlemeye alma davranışı |

## İlk gün yapılacaklar
1. Avatar → **Account settings** → **Profile and visibility**: Adını ve fotoğrafını ekle. Panoda kartlar fotoğrafla tanınır.
2. **Account preferences**: Dili ve **saat dilimini** seç. Türkiye için Europe/Istanbul.
3. **Security**: İki adımlı doğrulamayı (two-step verification) aç. Kurumun tek oturum açma (SSO) kullanıyorsa bu ekran kurum tarafından yönetilir.
4. Jira’ya dönüp avatar → **Personal settings**: Bildirim tercihlerini düzenle.

!dikkat Saat dilimi yalnızca görüntü değildir. ^startOfDay()^ gibi JQL fonksiyonları kullanıcının saat dilimine göre hesaplanır. Yanlış dilim, “bugün” filtresinin dünkü işleri getirmesine yol açar.

## Arayüz dili: Türkçe mi, İngilizce mi?
Jira’yı Türkçe kullanabilirsin. Ancak JQL’de alan adları İngilizce yazılır, eğitimlerin çoğu İngilizce ekranı anlatır ve aynı ekipte iki farklı dil kullanılınca “Hangi düğme?” sorusu çoğalır. Ekipçe tek bir dilde anlaşın.

## Kişisel erişim anahtarı (API token)
Jira’ya bir betikle bağlanacaksan parola değil **API token** kullanılır: Account settings → Security → Create and manage API tokens. Token’a süre ver, kimseyle paylaşma, işin bitince iptal et. Kullanımı [Programla erişim (REST API)](#rest-api) konusunda.

!dc Data Center’da profil tamamen Jira içindedir (Profile). API için **Personal Access Token** aynı profil sayfasından üretilir.
`, ['Saat dilimi yanlışsa hangi sorun çıkar?', 'startOfDay() gibi sorgular beklenmeyen günün kayıtlarını getirebilir', 'İş kaydı (Issue) oluşturulamaz', 'Proje silinir', 'Kartların rengi değişir', 'Tarih fonksiyonları kullanıcının saat dilimiyle hesaplanır.']);

t('bildirimler', 'Bildirimler', 6, `
Jira üç kanaldan haber verir: **uygulama içi zil**, **e-posta** ve mobil/Slack/Teams gibi bağlantılar. Yeni kullanıcıların en sık şikâyeti fazla e-postadır; çözümü bildirimleri kapatmak değil, ayıklamaktır.

## Ne zaman bildirim gelir?
Bir olay gerçekleştiğinde Jira önce projenin **Bildirim şemasına** (Notification Scheme), sonra senin kişisel tercihine bakar. Genelde şu durumlarda haber alırsın:

- İş kaydı (Issue) sana atandı
- Raporladığın veya izlediğin (watch) iş kaydı değişti
- Bir yorumda **@adın** geçti
- İzlediğin bir iş kaydının durumu değişti

:::flow Bir bildirimin yolu
Olay, Proje şeması, Kişisel tercih, E-posta veya zil
:::

## Kişisel tercihleri düzenleme
1. Avatar → **Personal settings** sayfasını aç.
2. E-posta bildirimlerinde yalnızca şu üçünü açık bırakmayı dene: bana atandığında, benden söz edildiğinde, raporladığım iş değiştiğinde.
3. **My changes** (kendi değişikliklerim) bildirimini kapat; ne yaptığını zaten biliyorsun.
4. **Autowatch** ayarını gözden geçir: açıkken yorum yazdığın ya da düzenlediğin her iş kaydını otomatik izlersin.

## Tek bir işten gelen bildirimleri durdurma
1. İş kaydını aç.
2. Sağ üstteki göz simgesine (**Watch**) tıkla.
3. **Stop watching** seç.

!ornek Can, üç haftadır konuşulan bir tasarım kararına bir kez yorum yazdığı için her yeni yorumda e-posta alıyor. Profil ayarlarını kurcalamasına gerek yok: iş kaydını izlemeyi bırakması yeterli.

!dikkat Ekipte kimseye bildirim gitmiyorsa sorun kişisel ayar değildir. Yönetici projenin [Bildirim Şemaları (Notification Schemes)](#notification-schemes) ayarına bakmalıdır. Ekip yönetimli (Team-managed) projelerde bu ayar Space settings → Notifications altındadır.
`, ['Artık ilgilenmediğin tek bir iş kaydının e-postalarını nasıl durdurursun?', 'O iş kaydında Stop watching seçerek', 'Hesabını kapatarak', 'İş kaydını silerek', 'Bütün bildirimleri kapatarak', 'Watch ayarı iş kaydı bazındadır; diğer bildirimlerin etkilenmez.'],
['Projenin genel bildirim kurallarını ne belirler?', 'Bildirim şeması (Notification Scheme)', 'İş akışı (Workflow)', 'Bileşen (Component)', 'Hikâye puanı (Story Points)', 'Şema hangi olayda kime haber verileceğini tanımlar; kişisel tercih bunun üstüne uygulanır.']);

t('ilk-proje', 'Proje oluşturma: ilk adım', 7, `
Bu konu ilk projeni on dakikada açmanı sağlar. Ayarların tamamı [Proje Yönetimi](#proje-olusturma) modülünde işlenir.

## Başlamadan önce üç karar
| Karar | Seçenekler | Emin değilsen |
| Çalışma biçimi | Scrum (sprintli) / Kanban (sürekli akış) / iş şablonu | Kanban; sonradan sprint açılabilir |
| Yönetim biçimi | Ekip yönetimli proje (Team-managed) / şirket yönetimli proje (Company-managed) | Tek ekipsen ekip yönetimli proje |
| Proje anahtarı (Key) | 2–10 harf, ör. ABC | Kısa ve söylenebilir olsun |

## Adım adım
1. Yan menüde **Spaces** satırının üzerine gel ve **Create space** (veya **+**) seçeneğine tıkla.
2. Şablon kitaplığından birini seç. Yazılım için **Kanban** ya da **Scrum**, diğer işler için **Project management** gibi bir iş şablonu.
3. **Use template** ile devam et.
4. Yönetim biçimini seç: **Ekip yönetimli proje** (Team-managed) veya **Şirket yönetimli proje** (Company-managed).
5. Ad ver, otomatik önerilen **Key**’i kontrol et, erişim düzeyini belirle.
6. Oluştur. İstersen sonraki adımda ekip arkadaşlarının e-postalarını gir.

:::dialog Örnek proje oluşturma formu
Add space details
Name*=ABC Mobil Uygulama
Key*=ABC
Access*=Private: yalnızca eklenen kişiler
Template=Scrum
Type=Team-managed
> Cancel, Create space
:::

!dikkat Key, bütün iş kaydı (issue) numaralarının ön ekidir (ABC-1, ABC-2…). Sonradan değiştirilebilir ve eski bağlantılar yönlendirilir, ama commit mesajlarında ve belgelerde eski hâliyle kalır. Baştan iyi seç.

## İlk beş dakikada yapılacaklar
1. **Create** ile üç gerçek iş aç. Deneme verisiyle başlama; gerçek iş ekibi panoya çeker.
2. Her birine bir **Atanan kişi** (Assignee) ver.
3. Birini **In Progress** kolonuna sürükle.
4. Ekip arkadaşını davet et ve ondan kendi işini açmasını iste.

## “Create space” seçeneğini göremiyorum
Şirket yönetimli proje açmak **Administer Jira** yetkisi ister. Ekip yönetimli proje açma izni yönetici tarafından kapatılmış olabilir ([Genel İzinler (Global Permissions)](#global-permissions)). Yöneticinden projeyi açmasını ve seni proje yöneticisi yapmasını iste.
`, ['Proje anahtarı (Key) nerede kullanılır?', 'İş kaydı numaralarının ön eki olarak', 'Parola olarak', 'Yalnızca raporlarda', 'Kullanıcı adı olarak', 'ABC anahtarlı projede kayıtlar ABC-1, ABC-2 diye numaralanır.'],
['Tek bir ekip, yöneticiye bağımlı olmadan kendi ayarlarını yapmak istiyorsa hangi tür uygundur?', 'Ekip yönetimli proje (Team-managed)', 'Şirket yönetimli proje (Company-managed)', 'Data Center', 'Service desk', 'Ekip yönetimli projede ayarları proje yöneticisi kendisi değiştirir.']);

/* ------------------------------------------------------------------ */
module({ id: 'concepts', key: 'KAV', level: 1, title: 'Jira Temel Kavramları', desc: 'Jira’nın sözlüğü. Yirmi altı kavramın her biri ayrı sayfada: tanımı, kullanımı, şeması, örneği ve sık yapılan hatalarıyla.' });

k('project', 'Proje (Project)', {
tanim: 'Proje, ortak bir amacı olan iş kayıtlarının (issue) toplandığı kaptır. Her projenin bir adı, bir **anahtarı (Key)**, üyeleri, izinleri, iş tipleri ve iş akışları vardır. Cloud arayüzünde 2025 sonundan beri **Space** adıyla görünür.',
ise: '- İşleri birbirinden ayırır: mobil ekibin kartları İK’nın listesine karışmaz.\n- Yetki sınırı çizer: kim görebilir, kim düzenleyebilir?\n- Her ekibe kendi sürecini kurma imkânı verir.',
nerede: 'Yan menüdeki **Spaces** altında; JQL’de ^project = ABC^ olarak; iş anahtarının ön ekinde (ABC-11); gösterge paneli (dashboard) ve otomasyon kurallarının kapsamında.',
nasil: '1. Yan menüde **Spaces** → **Create space** seç.\n2. Şablonu ve yönetim biçimini belirle.\n3. Ad ve anahtar ver, oluştur.\n\nTam anlatım: [Proje oluşturma](#proje-olusturma).',
gorsel: ':::tree Bir sitede birden çok proje\nsirket.atlassian.net\n  ABC Mobil Uygulama\n    story ABC-11 Kayıtlı kartla ödeme\n    bug ABC-16 3D Secure dönüşü hatalı\n  XYZ Web Sitesi\n    task XYZ-6 Blog içeriklerini taşı\n  IK İnsan Kaynakları\n    task IK-1 Yeni çalışan karşılama listesi\n:::',
ornek: 'Bir e-ticaret şirketi “Mobil”, “Web” ve “Depo Operasyonu” için üç ayrı proje açar. Ekipleri, süreçleri ve izinleri farklıdır. Ortak lansman, projeler arası bağlantı ve tek bir gösterge paneli ile izlenir.',
hata: '- **Her küçük iş için proje açmak.** İki haftalık bir kampanya çoğu zaman proje değil büyük iştir (Epic).\n- **Kişi adıyla proje açmak.** Kişi ayrılınca proje sahipsiz kalır; ekip veya ürün adı kullan.\n- **Bütün şirketi tek projeye koymak.** Panolar okunmaz, izinler yönetilemez olur.' },
['Aşağıdakilerden hangisi yeni proje açmak için en iyi gerekçedir?', 'Ekip, süreç ve erişim ihtiyacının farklı olması', 'Bir kişinin iki işinin olması', 'Yeni bir sprint başlaması', 'Bir hatanın bulunması', 'Proje bir ekip/süreç/yetki sınırıdır. Büyük bir iş kümesi için büyük iş yeterlidir.']);

k('space', 'Alan (Space)', {
tanim: '**Space**, Atlassian’ın Jira Cloud’da “project” için kullanmaya başladığı yeni addır. Değişiklik Eylül 2025’te başladı, yıl sonunda bütün planlara yayıldı. **Yalnızca ad ve simge değişti**; verin, ayarların ve adreslerin aynıdır.',
ise: 'Atlassian değişikliği iki gerekçeyle açıkladı: bitiş tarihi olmayan sürekli ekip çalışmalarına “proje” demek yanıltıcıydı ve ad, Confluence’taki “space” ile uyumlu hâle geldi.\n\n| Ürün | Space neyi tutar? |\n| Jira | İş kayıtlarını (work item) |\n| Confluence | Sayfaları |\n| Atlassian Projects (ayrı özellik) | Ekipler üstü hedef ve durum güncellemeleri |',
nerede: 'Yan menü, ayarlar ve oluşturma ekranlarında. Şuralarda **project** adı sürer: JQL (^project = ABC^), otomasyon (^{{project.key}}^), REST API uç noktaları ve Data Center.',
nasil: 'Ayrı bir şey oluşturulmaz. **Create space** dediğinde eskiden “Create project” dediğin şeyi yaparsın. Yönetici bu adlandırmayı kapatamaz.',
gorsel: ':::tree Aynı kap, iki ad\nEskiden: **Project** ABC Mobil\n  Project settings → şimdi **Space settings**\n  Issue → şimdi **Work item**\n  Issue type → şimdi **Work type**\n:::',
ornek: 'Şirketteki eğitim belgesi “Projects menüsünden Create project” diyor ama yeni çalışan yalnızca Spaces görüyor. Belgeye tek satırlık bir not eklenir: “Project = Space”. Ekran görüntülerini yenilemek bekleyebilir.',
hata: '- **Space’i Confluence alanıyla karıştırmak.** Jira space’inde sayfa değil iş bulunur.\n- **Filtreleri bozuldu sanmak.** ^project^ koşulu aynen çalışır.\n- **Atlassian Projects ile aynı sanmak.** O, hedef takibi için ayrı bir üst katmandır.' },
['Jira Cloud’da “Space” neyin yeni adıdır?', 'Project', 'Büyük iş (Epic)', 'Gösterge paneli (Dashboard)', 'Sprint', 'Yalnızca terminoloji değişti; JQL’de project kullanımı sürer.']);

k('issue', 'İş Kaydı (Issue / Work item)', {
tanim: 'İş kaydı (Issue), Jira’da takip edilen **tek bir iş birimidir**. Cloud’daki yeni adı “work item”. Bir özellik, hata, görev, talep ya da onay olabilir; ne olduğunu **İş tipi** (Issue Type) söyler.',
ise: 'Bir işle ilgili her şeyi tek adreste toplar: ne yapılacağı, kimin yaptığı, hangi aşamada olduğu, konuşmalar, dosyalar ve geçmiş.',
nerede: 'İş listesinde (Backlog) satır, panoda kart, aramada sonuç, raporda sayı olarak görünür. Her birinin ^ABC-11^ gibi değişmez bir adresi vardır.',
nasil: '1. **Create** düğmesine bas veya ^c^ tuşunu kullan.\n2. Proje ve iş tipini seç.\n3. **Summary** yaz (zorunlu), gerekiyorsa açıklama, öncelik ve atanan kişi ekle.\n4. **Create**.\n\nAyrıntılı: [İş kaydı oluşturma](#issue-olusturma).',
gorsel: ':::issue none|Solda içerik, sağda alanlar. Bir issue ekranının tamamı\n:::',
ornek: 'Zeynep test sırasında tutarın yanlış para biriminde göründüğünü fark eder. Sohbetten yazmak yerine ABC-19’u açar; ekran görüntüsünü ve adımları ekler. Mert işi alır, iki gün sonra düzeltir. Konuşmanın tamamı kayıtta kalır.',
hata: '- **“Ödeme” gibi belirsiz özetler.** İyi özet sonucu söyler: “Kayıtlı kartla ödeme yapılabilsin”.\n- **Bir iş kaydına üç ayrı iş koymak.** Biri bitince kartın durumu belirsizleşir.\n- **İşi önce yapıp iş kaydını sonradan açmak.** Panonun gerçeği göstermediği ilk an budur.' },
['İyi bir iş kaydı özeti hangisidir?', 'Kullanıcı kayıtlı kartıyla ödeme yapabilmeli', 'Ödeme', 'Acil!!!', 'Mert’in işi', 'Özet, açmadan anlaşılacak kadar somut olmalı ve sonucu anlatmalıdır.']);

k('epic', 'Büyük İş (Epic)', {
tanim: 'Büyük iş (Epic), **birden çok iş kaydını (issue) ortak bir hedef altında toplayan büyük iş parçasıdır**. Genellikle birkaç hafta ile birkaç ay sürer ve tek sprintte bitmez.',
ise: '- Küçük işlerin hangi hedefe hizmet ettiğini gösterir.\n- Zaman çizelgesinde (Timeline) çubuk olarak ilerlemeyi anlatır.\n- Yönetime “40 kartın durumu” yerine “ödeme deneyimi %60” demeyi sağlar.',
nerede: 'İş listesindeki (Backlog) Epic panelinde, zaman çizelgesi görünümünde, kartların üzerindeki renkli etikette ve çocuk iş kayıtlarının **Üst iş** (Parent) alanında.',
nasil: '1. **Create** → tip olarak **Büyük iş** (Epic) seç.\n2. Hedefi anlatan bir özet yaz: “Mobil ödeme deneyimi”.\n3. Açıklamaya kapsamı ve kapsam dışını ekle.\n4. Büyük iş ekranında **Child work items** bölümündeki **+** ile işleri ekle ya da var olan bir işin **Üst iş** (Parent) alanını bu büyük iş yap.',
gorsel: ':::tree Büyük iş ve altındaki işler\nepic ABC-10 Mobil ödeme deneyimi\n  story ABC-11 Kayıtlı kartla ödeme\n  story ABC-18 Ödeme geçmişi ekranı\n  task ABC-20 Ödeme API sözleşmesi\n  bug ABC-16 3D Secure dönüşü hatalı\n:::',
ornek: 'Ürün yöneticisi Deniz “Mobil ödeme deneyimi” büyük işini açar. Ekip altına 11 iş ekler ve bunları üç sprinte yayar. Yönetim toplantısında yalnızca büyük işin ilerleme çubuğuna bakılır.',
hata: '- **Bitmeyen büyük iş.** “İyileştirmeler” büyük iş değil, çöp kutusudur. Büyük işin bir bitiş koşulu olmalı.\n- **Büyük işi kategori gibi kullanmak.** “Backend işleri” için [Bileşen (Component)](#component) kullan.\n- **Bütün çocuklar bittiği hâlde büyük işi açık bırakmak.** [Otomasyon](#oto-epic) bunu çözebilir.' },
['Aşağıdakilerden hangisi iyi bir büyük iştir?', 'Mobil ödeme deneyimi', 'Backend', 'Buton rengini değiştir', 'Çeşitli düzeltmeler', 'Büyük işin bir hedefi ve sonu vardır. “Backend” bir bileşen, buton rengi ise küçük bir görevdir.'],
['Bir hikâyeyi (Story) büyük işe bağlamak için hangi alan kullanılır?', 'Üst iş (Parent)', 'Etiketler (Labels)', 'Çözüm (Resolution)', 'Bildiren kişi (Reporter)', 'Cloud’da eski Epic Link alanının yerini üst iş aldı.']);

k('story', 'Kullanıcı Hikâyesi (Story)', {
tanim: 'Hikâye (Story), **kullanıcıya değer katan bir ihtiyacı kullanıcının gözünden** anlatan iş tipidir. Bir sprint içinde bitecek büyüklüktedir.',
ise: 'Ekibi “ne kodlayacağız”dan önce “kimin hangi sorununu çözüyoruz” sorusuna getirir. Test ve kabul ölçütleri doğrudan bu cümleden çıkar.',
nerede: 'Yazılım projelerinde iş listesinin (backlog) ana malzemesidir. Genellikle bir büyük işin (Epic) altında durur ve hikâye puanı (Story Points) ile tahmin edilir.',
nasil: '1. **Create** → **Story**.\n2. Özeti kısa tut, açıklamayı şu kalıpla başlat.\n3. Kabul kriterlerini (Acceptance criteria) maddeler hâlinde yaz.\n4. Büyük işini **Üst iş** (Parent) alanından bağla.\n\n:::text\n[Kullanıcı rolü] olarak\n[bir şey yapmak] istiyorum,\nböylece [fayda] elde ederim.\n\nKabul kriterleri\n- Kayıtlı kartlar son dört hanesiyle listelenir.\n- Süresi dolmuş kart seçilemez.\n- Ödeme başarısızsa kullanıcı nedeni görür.\n:::',
gorsel: ':::issue type|Yeşil yer imi simgesi Story’yi gösterir\n:::',
ornek: '“Kart tablosu oluştur” bir hikâye değildir; kullanıcı tabloyu görmez. “Kayıtlı kartımla ödeme yapabilmek istiyorum” hikâyedir; tablo oluşturmak onun alt görevi olur.',
hata: '- **Teknik işi hikâye kılığına sokmak.** “Geliştirici olarak veritabanını taşımak istiyorum” yerine görev (Task) aç.\n- **Kabul kriteri yazmamak.** “Bitti mi?” tartışması sprint sonuna kalır.\n- **Çok büyük hikâye.** Bir sprinte sığmıyorsa kullanıcı adımlarına göre böl.' },
['Hikâyeyi görevden ayıran nedir?', 'Kullanıcıya sağlanan değeri kullanıcının gözünden anlatması', 'Her zaman daha uzun sürmesi', 'Yalnızca yöneticinin açabilmesi', 'İş akışının (Workflow) olmaması', 'Görev yapılacak işi, hikâye kullanıcı ihtiyacını tanımlar.']);

k('task', 'Görev (Task)', {
tanim: 'Görev (Task), **yapılması gereken herhangi bir iştir**. Kullanıcı ihtiyacı anlatmak zorunda değildir; teknik, idari ya da operasyonel olabilir.',
ise: 'Hikâye (Story) ya da hata (Bug) kalıbına uymayan işleri kayda alır: sözleşme hazırlamak, sunucu güncellemek, toplantı düzenlemek.',
nerede: 'Bütün proje türlerinde bulunur. İş projelerinde varsayılan, çoğu zaman tek tiptir. Hiyerarşide hikâye ve hata ile aynı düzeydedir.',
nasil: '1. **Create** → **Task**.\n2. Özeti fiille bitir: “Ödeme API sözleşmesini hazırla”.\n3. Açıklamada bitti sayılma koşulunu yaz.\n4. Atanan kişi (Assignee) ve gerekiyorsa Due date ekle.',
gorsel: ':::tree Hikâye, görev ve hata aynı düzeydedir\nepic ABC-10 Mobil ödeme deneyimi\n  story ABC-11 Kayıtlı kartla ödeme\n  task ABC-20 Ödeme API sözleşmesini hazırla\n  bug ABC-16 3D Secure dönüşü hatalı\n:::',
ornek: 'Mobil ekip yeni ödeme sağlayıcısına geçecek. “Sağlayıcı ile sözleşmeyi imzala” (görev, Deniz) ve “Eski kütüphaneyi kaldır” (görev, Mert) kullanıcıya doğrudan görünmez ama yapılmazsa hikâyeler ilerleyemez.',
hata: '- **Her şeyi görev açmak.** Hataları görev olarak girersen “kaç hatamız var?” sorusuna cevap veremezsin.\n- **Ucu açık görevler.** “Performansa bak” yerine “Açılış süresini ölç ve raporla”.\n- **Görev altına hikâye koymaya çalışmak.** İkisi aynı düzeydedir; altına yalnızca alt görev (Sub-task) girer.' },
['“Sunucu sertifikasını yenile” işi hangi tipe uygundur?', 'Görev (Task)', 'Hikâye (Story)', 'Büyük iş (Epic)', 'Sprint', 'Kullanıcı ihtiyacı değil, tek parça teknik bir iştir.']);

k('subtask', 'Alt Görev (Sub-task)', {
tanim: 'Alt görev (Sub-task), bir hikâye (Story), görev (Task) veya hatayı (Bug) **yapılabilir parçalara bölen** en alt düzey iş kaydıdır (issue). Her zaman bir üst kayda (Parent) bağlıdır, tek başına var olamaz.',
ise: '- Aynı iş üzerinde birden çok kişinin paralel çalışmasını gösterir.\n- Günlük toplantıda “%80 bitti” yerine “dört adımdan üçü tamam” demeyi sağlar.',
nerede: 'Üst iş kaydının **alt görevler (Subtasks)** bölümünde; panoda kulvar (swimlane) kullanılıyorsa üst işin altında ayrı kart olarak.',
nasil: '1. Üst iş kaydını aç.\n2. Açıklamanın altındaki **+** (Create subtask) düğmesine tıkla.\n3. Kısa bir özet yaz, Enter’a bas; sıradakini yazmaya devam et.\n4. Her birine atanan kişi (Assignee) ver.',
gorsel: ':::issue subtask|Alt görevler üst issue’nun içinde, kendi durumlarıyla listelenir\n:::',
ornek: 'ABC-11 “Kayıtlı kartla ödeme” için üç alt görev: “Kart listesi servisi” (Mert), “Ödeme butonu” (Elif), “Test senaryoları” (Zeynep). Üçü bitince hikâye testten geçer.',
hata: '- **Sprint’e yalnızca alt görevi almak.** Alt görev her zaman üst işin sprintindedir.\n- **Yapılacaklar listesi kadar ufalamak.** 15 dakikalık adımlar için açıklamada kontrol listesi yeter.\n- **Alt göreve hikâye puanı (Story Points) vermek.** Puan üst kayda verilir; alt görevde puan ekip hızına (velocity) katılmaz.' },
['Alt görev hakkında hangisi doğrudur?', 'Mutlaka bir üst iş kaydına bağlıdır', 'Büyük iş (Epic) içerebilir', 'Kendi sprintini seçebilir', 'Atanamaz', 'Alt görev üst kaydın sprintini izler ve tek başına var olamaz.']);

k('bug', 'Hata (Bug)', {
tanim: 'Hata (Bug), **beklenen ile gerçekleşen davranış arasındaki farkı** kaydeden iş tipidir. Özellik isteği değildir: çalışması gereken bir şey çalışmıyordur.',
ise: 'Hataları ayrı tiple tutmak kalite ölçümünü mümkün kılar: bu ay kaç hata açıldı, kaçı kapandı, ortalama kaç günde çözüldü?',
nerede: 'Test ve destek süreçlerinde. [Created vs Resolved](#created-vs-resolved) gibi raporların temel verisidir.',
nasil: '1. **Create** → **Bug**.\n2. Özete yer ve belirti yaz: “Ödeme: 3D Secure dönüşünde boş ekran”.\n3. Açıklamayı aşağıdaki kalıpla doldur.\n4. Ekran görüntüsü veya kayıt ekle.\n5. Biliyorsan **Etkilenen sürüm** (Affects version) ve **Bileşen** (Component) seç.\n\n:::text\nAdımlar\n1. Kayıtlı kart seç, Öde’ye bas\n2. Banka onayını tamamla\nBeklenen: Başarılı ödeme ekranı\nGerçekleşen: Boş beyaz ekran\nOrtam: Android 15, uygulama 2.4.0-beta\nSıklık: 10 denemede 7\n:::',
gorsel: ':::flow Tipik bir hata akışı\nOPEN, IN PROGRESS, IN REVIEW, TESTING, CLOSED\n4>2 Hâlâ tekrarlıyor\n:::',
ornek: 'Zeynep ABC-16’yı yukarıdaki kalıpla açtığında Mert, tek soru sormadan hatayı kendi cihazında üretir. Aynı hata “Ödeme çalışmıyor” diye açılsaydı ilk gün yazışmayla geçerdi.',
hata: '- **Yeniden üretme adımlarını yazmamak.** En çok zamanı bu kaybettirir.\n- **Öncelik (Priority) ile etkiyi karıştırmak.** Nadir görülen ama veri kaybettiren hata, sık görülen yazım hatasından önceliklidir.\n- **Aynı hatayı tekrar açmak.** Önce ara; varsa **duplicates** bağlantısı kur.' },
['Bir hata kaydında en çok zaman kazandıran bilgi hangisidir?', 'Yeniden üretme adımları', 'Raporlayanın unvanı', 'Uzun bir başlık', 'Emoji', 'Geliştirici hatayı üretemezse düzeltemez ve düzelttiğini doğrulayamaz.'],
['“Karanlık tema da olsun” isteği hangi tiptir?', 'Hikâye (Story)', 'Hata (Bug)', 'Alt görev (Sub-task)', 'Sürüm (Version)', 'Bozuk bir davranış yok, yeni bir ihtiyaç var.']);

k('sprint', 'Koşu Dönemi (Sprint)', {
tanim: 'Sprint, ekibin belirli bir iş kümesini bitirmeyi hedeflediği **sabit süreli dönemdir**; genellikle iki hafta. Scrum’ın kalp atışıdır.',
ise: 'Belirsiz uzun planı kısa sözlere böler. Her sprint sonunda çalışan bir sonuç ve gerçek bir hız ölçümü oluşur.',
nerede: 'Scrum projelerinin **İş listesi** (Backlog) görünümünde planlanır, **Panoda** (Board) yürütülür, **Kalan iş grafiği** (Burndown) ile izlenir. JQL’de ^sprint in openSprints()^.',
nasil: '1. Scrum projesinde **İş listesi** (Backlog) sekmesini aç.\n2. **Create sprint** düğmesine bas.\n3. İş listesinden işleri sprint kutusuna sürükle.\n4. **Start sprint** ile süre ve hedefi girerek başlat.\n\nAdım adım: [Sprint oluşturma](#sprint-olusturma), [Sprint başlatma](#sprint-baslatma).',
gorsel: ':::backlog İş listesi görünümünde bir sprint\n# ABC Sprint 12 | 1–12 Mart · 11 puan | Hedef: Kullanıcı kayıtlı kartıyla ödeyebilsin\nABC-11 story 5 Elif | Kayıtlı kartla ödeme\nABC-16 bug 3 Mert | 3D Secure dönüşü hatalı\nABC-23 bug 1 Can | Bildirim iki kez geliyor\nABC-12 task 2 Can | Ödeme bildirimi metinleri\n:::',
ornek: 'Mobil ekip iki haftalık sprintte 11 puanlık iş alır. Üçüncü gün canlıdan acil bir hata gelir: ekip onu içeri alır ama aynı büyüklükte bir işi dışarı çıkarır. Hedef korunur.',
hata: '- **Sprint sürerken sürekli iş eklemek.** Kalan iş grafiği anlamını yitirir.\n- **Süreyi uzatmak.** İş bitmediyse sprint uzamaz, iş iş listesine döner.\n- **Hedefsiz sprint.** Hedef yoksa önceliklendirme tartışması her gün yeniden başlar.' },
['Sprint bitti ama iki iş yarım kaldı. Ne yapılır?', 'Sprint kapatılır, işler iş listesine veya sonraki sprinte taşınır', 'Sprint bir hafta uzatılır', 'İşler Done yapılır', 'İşler silinir', 'Sürenin sabit kalması ekip hızı (velocity) ölçümünü anlamlı kılar.']);

k('backlog', 'İş Listesi (Backlog)', {
tanim: 'İş listesi (Backlog), **henüz başlanmamış işlerin öncelik sırasına dizilmiş listesidir**. Üstteki daha önemli ve daha ayrıntılı, alttaki daha belirsizdir.',
ise: '“Sıradaki iş ne?” sorusunun tek cevabıdır. Yeni istekler kafalarda veya mesajlarda kaybolmaz, sıraya girer.',
nerede: 'Scrum projelerinde her zaman, Kanban projelerinde özellik açıldığında **İş listesi** (Backlog) sekmesinde.',
nasil: '1. **İş listesi** (Backlog) sekmesini aç.\n2. Alttaki **+ Create** satırından hızlıca iş ekle.\n3. Sürükleyerek sırala; sıra **Rank** alanında saklanır.\n4. Haftada bir **netleştirme** (refinement) yap: üstteki işleri netleştir, eskileri kapat.\n\nKanban’da açmak için: Board settings → Columns → **Kanban backlog** kolonu (company-managed) veya Space settings → Features → Backlog (team-managed).',
gorsel: ':::backlog Üstte hazır, altta belirsiz işler\n# Backlog | 4 iş\nABC-13 story 8 - | Taksit seçenekleri\nABC-17 bug - - | Android 15 açılış çökmesi\nABC-21 story 8 - | Biyometrik onay\nABC-22 task - Mert | Eski ödeme kütüphanesini kaldır\n:::',
ornek: 'Satış ekibi bir müşteri için “taksit” istiyor. Deniz işi iş listesine ekler, ekiple büyüklüğünü konuşur ve mevcut sprint hedefinin altına, sıradaki sprint için en üste koyar. İstek kaybolmadı, sprint de bölünmedi.',
hata: '- **Hiç temizlenmeyen iş listesi.** Altı aydır bakılmayan 400 kayıt liste değil, arşivdir. Kapatmaktan çekinme; gerekirse yine açılır.\n- **Her şeye High vermek.** Sıra zaten önceliği söyler.\n- **Üstteki işleri netleştirmeden planlamaya girmek.** Planlama toplantısı analiz toplantısına döner.' },
['İş listesinde işin önemini ne gösterir?', 'Listedeki sırası (Rank)', 'Anahtar numarası', 'Oluşturulma saati', 'Kart rengi', 'Üstteki iş önce ele alınır.']);

k('board', 'Pano (Board)', {
tanim: 'Pano (Board), iş kayıtlarını (issue) **durumlarına göre kolonlara dizilmiş kartlar** hâlinde gösteren ekrandır. İş ilerledikçe kart sağa taşınır.',
ise: 'Ekibin aynı anda neyle meşgul olduğunu ve işin nerede biriktiğini bir bakışta gösterir. Kartı taşımak, iş kaydının durumunu değiştirmenin en hızlı yoludur.',
nerede: 'Projenin **Pano** (Board) sekmesinde. Scrum panosu (Scrum board) yalnızca aktif sprinti, Kanban panosu (Kanban board) sürekli akışı gösterir.',
nasil: '- **Ekip yönetimli proje** (Team-managed): Proje ile birlikte gelir; kolonlar doğrudan panodan eklenir.\n- **Şirket yönetimli proje** (Company-managed): pano, arkadaki bir **filtreye** dayanır. Yeni pano: Panolar menüsü veya arama → **Create board** → Scrum/Kanban → var olan projeden ya da filtreden.',
gorsel: ':::board ABC Sprint 12 panosu\n# TO DO\nABC-12 task 2 Can | Ödeme bildirimi metinleri\nABC-23 bug 1 Can | Bildirim iki kez geliyor\n# IN PROGRESS\nABC-11 story 5 Elif | Kayıtlı kartla ödeme\n# IN REVIEW\nABC-16 bug 3 Mert | 3D Secure dönüşü hatalı\n# DONE\nABC-14 subtask - Mert | Kart listesi servisi\n:::',
ornek: 'Günlük toplantıda ekip panoyu sağdan sola okur: önce bitmeye en yakın işler. “In Review”da üç gündür bekleyen kart görünür görünmez Elif incelemeyi üstlenir.',
hata: '- **Kartı panoda bulamayıp silindi sanmak.** Çoğu zaman pano filtresi veya sprint dışında kalmıştır ya da statüsü hiçbir kolona eşlenmemiştir.\n- **Her kişiye bir kolon açmak.** Kolon aşamadır; kişi için [kulvar (swimlane)](#swimlanes) veya avatar filtresi kullan.\n- **On iki kolon.** Yana kaydırılan pano günlük toplantıda işe yaramaz.' },
['Bir kart panoda görünmüyor ama aramada bulunuyor. En olası neden nedir?', 'Statüsü bir kolona eşlenmemiş veya pano filtresi/sprinti dışında', 'İş kaydı silinmiş', 'Lisans bitmiş', 'Tarayıcı eski', 'Pano yalnızca filtresine giren ve kolonu olan iş kayıtlarını gösterir.']);

k('workflow', 'İş Akışı (Workflow)', {
tanim: 'İş akışı (Workflow), bir iş kaydının (issue) **hangi durumlardan geçebileceğini ve bir durumdan diğerine nasıl geçileceğini** tanımlayan süreçtir. Durumlar (Status) ve geçişlerden (Transition) oluşur.',
ise: '- Süreci herkes için aynı yapar.\n- “İncelemeden geçmeden bitti denemez” gibi kuralları zorunlu kılar.\n- Hangi aşamada ne kadar beklendiğini ölçülebilir hâle getirir.',
nerede: 'İş kaydı ekranındaki durum düğmesinin arkasında, pano kolonlarının temelinde. Yapılandırması proje ayarlarında veya yönetim ekranındadır.',
nasil: '- **Ekip yönetimli proje** (Team-managed): Space settings → **Work types** → tip seç → **Edit workflow**.\n- **Şirket yönetimli proje** (Company-managed): Settings → Work items → **Workflows**; ardından iş akışı şeması (workflow scheme) ile projeye bağlanır.\n\nAyrıntı: [İş akışı oluşturma](#workflow-olusturma).',
gorsel: ':::flow Yazılım ekiplerinde yaygın akış\nTO DO, IN PROGRESS, IN REVIEW, TESTING, DONE\n3>2 Değişiklik iste\n4>2 Hata bulundu\n:::',
ornek: 'Ekip, test edilmeden kapatılan işler yüzünden canlıda hata yaşar. İş akışına “Testing” durumu eklenir ve “Done” geçişi yalnızca test ekibine açılır. Kural artık hatırlatmaya değil sisteme dayanır.',
hata: '- **İlk günden karmaşık akış.** Üç durumla başla, ihtiyaç kanıtlanınca ekle.\n- **Geri dönüş yolu koymamak.** Testten dönen iş gidecek yer bulamaz.\n- **Durumu kişi adıyla kurmak.** “Mert’te” bir durum değildir; atanan kişi (Assignee) bunun içindir.' },
['İş akışı hangi iki öğeden oluşur?', 'Statü ve geçiş', 'Büyük iş (Epic) ve hikâye (Story)', 'Pano (Board) ve Sprint', 'Etiket (Label) ve bileşen (Component)', 'Durumlar ve aralarındaki geçişler akışı oluşturur.']);

k('status', 'Statü (Status)', {
tanim: 'Statü (Status), iş kaydının (issue) iş akışında **şu anda bulunduğu aşamadır**. Bir iş kaydı aynı anda yalnızca tek bir statüdedir.',
ise: 'Ekibin “bu iş ne durumda?” sorusunu sormasına gerek bırakmaz. Her statü ayrıca üç kategoriden birine aittir ve raporlar bu kategoriyi kullanır.\n\n| Kategori | Renk | Örnek statüler |\n| To Do | Gri | To Do, Backlog, Open |\n| In Progress | Mavi | In Progress, In Review, Testing, Blocked |\n| Done | Yeşil | Done, Closed, Cancelled |',
nerede: 'İş kaydının sağ üstündeki düğmede, panonun kolonlarında, JQL’de ^status^ ve ^statusCategory^ alanlarında.',
nasil: '1. İş akışı (Workflow) editörünü aç.\n2. **Statü** (Status) ekle, ad ve kategori seç.\n3. Gelen ve giden geçişleri tanımla.\n4. Yayımla ve panoda bir kolona eşle.',
gorsel: ':::issue status|Issue’nun statüsü: In Progress\n:::',
ornek: 'Gösterge panelinde (Dashboard) “kalan iş” sayısını bulmak isteyen yönetici, her projenin statü adını tek tek yazmak yerine ^statusCategory != Done^ kullanır. ABC’de “Closed”, IK’da “Tamamlandı” yazması fark etmez.',
hata: '- **Yanlış kategori.** “Cancelled” To Do kategorisinde kalırsa iptal edilen işler sonsuza dek açık görünür.\n- **Benzer adlar.** “In Review”, “Review”, “Reviewing” aynı anda varsa filtreler eksik sonuç verir.\n- **Statü ile çözümü (Resolution) aynı sanmak.** Biri nerede olduğunu, öteki nasıl sonuçlandığını söyler.' },
['Farklı projelerdeki bütün bitmemiş işleri tek koşulla bulmak için ne kullanılır?', 'statusCategory != Done', 'status = ALL', 'priority = Low', 'labels is EMPTY', 'Kategori, statü adlarından bağımsızdır.']);

k('resolution', 'Çözüm (Resolution)', {
tanim: 'Çözüm (Resolution), bir iş kaydının (issue) **neden ve nasıl kapandığını** söyler: Done, Won’t Do, Duplicate, Cannot Reproduce gibi. Boşsa ekranda **Unresolved** yazar.',
ise: 'Jira bir işin “çözülmüş” sayılıp sayılmadığına **statüye değil bu alana** bakarak karar verir. Çözülmüş kaydın anahtarı listelerde üstü çizili görünür; Created vs Resolved gibi raporlar bu alanı sayar.',
nerede: 'Şirket yönetimli (Company-managed) projelerde iş kaydının Details bölümünde; JQL’de ^resolution is EMPTY^ veya ^resolution = Unresolved^.',
nasil: 'Alan elle düzenlenmez; **geçiş sırasında** atanır:\n\n1. “Done” geçişine, çözümü ayarlayan bir kural (post function) ekle **veya** geçiş ekranına çözüm alanını koy.\n2. Done’dan geri dönen geçişe çözümü **temizleyen** kural ekle.\n\nEkip yönetimli (Team-managed) projelerde Jira, Done kategorisine geçişte değeri kendisi atar.',
gorsel: ':::dialog Kapatma sırasında açılan geçiş ekranı\nClose work item\nResolution*=Duplicate\nComment=ABC-16 ile aynı hata, orada takip ediliyor.\n> Cancel, Close\n:::',
ornek: 'Destek ekibi ay sonunda kapatılan 120 hatanın 45’inin “Duplicate”, 20’sinin “Cannot Reproduce” olduğunu görür. Asıl sorun hata sayısı değil, kayıt açmadan önce arama yapılmamasıdır.',
hata: '- **Done’da çözüm atamamak.** Biten iş açık raporlarda görünmeye devam eder. En sık rastlanan Jira kurulum hatasıdır.\n- **“Unresolved” adında bir çözüm değeri oluşturmak.** Boşluk ile değer karışır, bütün filtreler yanılır.\n- **Yeniden açarken temizlememek.** Üzerinde çalışılan iş çözülmüş sayılır.' },
['“Done” statüsündeki bir iş neden açık işler raporunda çıkabilir?', 'Çözüm alanı boş kaldığı için', 'Hikâye puanı (Story Points) girilmediği için', 'Etiketi olmadığı için', 'Rapor bozuk olduğu için', 'Jira çözülmüşlüğü çözüm alanından anlar.'],
['Aynı hatanın ikinci kaydı nasıl kapatılmalı?', 'Çözüm: Duplicate ve asıl kayda bağlantı', 'Silinerek', 'Çözüm: Done', 'Açık bırakılarak', 'Hem bilgi korunur hem istatistikler doğru kalır.']);

k('priority', 'Öncelik (Priority)', {
tanim: 'Öncelik (Priority), iş kaydının (issue) **diğerlerine göre ne kadar önce ele alınması gerektiğini** belirtir. Varsayılan değerler: Highest, High, Medium, Low, Lowest.',
ise: 'Aynı anda gelen işler arasında seçim yapmayı kolaylaştırır, otomasyon ve bildirimlere eşik sağlar.',
nerede: 'Kartın üzerindeki ok simgesinde, iş kaydının Details bölümünde, JQL’de ^priority >= High^ gibi karşılaştırmalarda.',
nasil: 'İş kaydında **Öncelik** (Priority) alanına tıklayıp seç. Değerlerin kendisini yönetici Settings → Work items → **Priorities** altında tanımlar; şirket yönetimli (company-managed) projelere **priority scheme** ile farklı listeler verilebilir.',
gorsel: ':::issue priority|Priority alanı Details bölümündedir\n:::',
ornek: 'Ekip öncelikleri yazılı hâle getirir:\n\n| Öncelik | Anlamı | Beklenen tepki |\n| Highest | Canlıda ödeme alınamıyor | Her şey bırakılır |\n| High | Ana işlev bozuk, geçici çözüm yok | Aynı gün |\n| Medium | Rahatsız edici, çevresinden dolaşılabilir | Bu veya sonraki sprint |\n| Low | Görsel kusur, iyileştirme | Sıra gelince |',
hata: '- **Her şeyin High olması.** Hepsi öncelikliyse hiçbiri değildir. Açık işlerin beşte birinden fazlası High ise ölçütleri gözden geçir.\n- **Tanımsız öncelik.** Yazılı ölçüt yoksa öncelik, en yüksek sesle isteyenindir.\n- **Önceliği iş listesi (backlog) sırası yerine koymak.** Sprint sırasını Rank belirler.' },
['Açık işlerin çoğu High ise asıl sorun nedir?', 'Öncelik ölçütleri tanımlı değildir', 'Jira yavaştır', 'Ekip azdır', 'Sprint uzundur', 'Ayrım yapmayan bir alan bilgi taşımaz; yazılı ölçüt gerekir.']);

k('assignee', 'Görev Atanan Kişi (Assignee)', {
tanim: 'Atanan kişi (Assignee), iş kaydından (issue) **şu anda sorumlu olan tek kişidir**. Jira bilerek tek kişiye izin verir.',
ise: '“Bu kimde?” sorusunu kapatır. Atanan kişiye bildirim gider; ana sayfasında ve ^assignee = currentUser()^ sorgusunda iş görünür.',
nerede: 'Kartın sağ altındaki avatarda, iş kaydının Details bölümünde, pano üstündeki avatar filtresinde.',
nasil: '1. İş kaydında **Atanan kişi** (Assignee) alanına tıkla, adı yazıp seç.\n2. Kendine almak için **Assign to me** ya da ^i^ tuşu.\n3. Boşaltmak için **Unassigned** seç.\n\nOtomatik atama: proje varsayılanı, [Bileşen (Component)](#component) sorumlusu veya [otomasyon kuralı](#oto-atama).',
gorsel: ':::issue assignee|Assignee: işin şu anki sorumlusu\n:::',
ornek: 'Kod bittiğinde Elif işi “In Review”a taşır ve atanan kişiyi inceleyecek Mert yapar. Mert’in ana sayfasında iş belirir. İnceleme bitince tekrar Elif’e döner. Kartın avatarı her an topun kimde olduğunu gösterir.',
hata: '- **İki kişiye atamaya çalışmak.** İşi alt görevlere böl veya ikinci kişiyi izleyen (Watcher) yap.\n- **Sprintte atanmamış iş bırakmak.** Herkes başkasının aldığını sanır.\n- **Aranan kişinin listede çıkmaması.** O kişinin projede **Assignable User** izni yoktur; yönetici role eklemelidir.' },
['İki kişi aynı iş üzerinde çalışıyorsa doğru yöntem nedir?', 'İşi alt görevlere bölüp her birine bir kişi atamak', 'Atanan kişi alanına iki isim yazmak', 'Alanı boş bırakmak', 'İş kaydını kopyalamadan iki kez açmak', 'Sorumluluk tek kişide net olmalı; bölüşüm alt görevle yapılır.']);

k('reporter', 'Görev Bildiren Kişi (Reporter)', {
tanim: 'Bildiren kişi (Reporter), iş kaydını (issue) **isteyen ya da bildiren kişidir**. Varsayılan olarak kaydı açan kişi yazılır ama değiştirilebilir. Kaydı fiilen açan kişi ise değişmeyen **Creator** alanında durur.',
ise: 'Soru çıktığında kime sorulacağını ve iş bitince kime haber verileceğini belirler. Varsayılan bildirim şeması bildiren kişiyi olaylardan haberdar eder.',
nerede: 'Details bölümünde, JQL’de ^reporter = currentUser()^ ve izin şemalarında (ör. “Bildiren kişi kapatabilir”).',
nasil: 'Oluşturma ekranında **Bildiren kişi** (Reporter) alanından seçilir ya da sonradan alana tıklanarak değiştirilir. Değiştirmek için projede **Modify Reporter** izni gerekir.',
gorsel: ':::issue reporter|Reporter: isteğin sahibi\n:::',
ornek: 'Destek uzmanı Can, telefonda bildirilen bir sorunu kaydeder ve bildiren kişiyi arayan çalışan Mert yapar. Creator alanında Can kalır. Sorun çözülünce bildirim doğru kişiye gider.',
hata: '- **Başkası adına açıp bildiren kişiyi değiştirmemek.** Sorular sana gelir.\n- **Bildiren kişi ile atanan kişiyi (Assignee) karıştırmak.** Biri isteyen, diğeri yapandır.\n- **İşten ayrılan bildiren kişi.** Açık işlerin bildiren kişisi güncellenmezse doğrulama yapacak kimse kalmaz.' },
['Kaydı açan kişi sonradan değiştirilemeyen hangi alanda görünür?', 'Creator', 'Bildiren kişi (Reporter)', 'Atanan kişi (Assignee)', 'İzleyen (Watcher)', 'Bildiren kişi değiştirilebilir; Creator sabittir.']);

k('component', 'Bileşen (Component)', {
tanim: 'Bileşen (Component), proje içindeki işleri **ürünün parçalarına göre** ayıran tanımlı bir listedir: Ödeme Servisi, Bildirim, Mobil Arayüz. Yalnızca proje yöneticisi ekleyebilir.',
ise: '- “Hatalar en çok nerede çıkıyor?” sorusunu cevaplar.\n- Seçilen bileşenin sorumlusuna **otomatik atama** yapar.',
nerede: 'İş kaydında (Issue) **Bileşenler** (Components) alanında, panoda hızlı filtre (quick filter) olarak, JQL’de ^component = "Ödeme Servisi"^.',
nasil: '1. Projede **Bileşenler** (Components) sayfasını aç (sekme veya Space settings altında).\n2. **Create component** seç.\n3. Ad, açıklama ve **Component lead** gir.\n4. **Default assignee** olarak “Component lead” seçersen yeni işler ona atanır.',
gorsel: ':::tree Bileşenler ve sorumluları\nABC Mobil\n  Ödeme Servisi · lead: Mert\n  Mobil Arayüz · lead: Elif\n  Bildirim · lead: Can\n:::',
ornek: 'Test ekibi hatayı açarken “Ödeme Servisi” seçer, iş doğrudan Mert’e düşer. Üç ay sonra pasta grafik hataların %60’ının bu bileşende olduğunu gösterir; ekip burada iyileştirmeye zaman ayırır.',
hata: '- **Etiket (Label) yerine bileşen, bileşen yerine etiket.** Kalıcı ve yönetilen ayrım bileşen, geçici ve serbest işaret etikettir.\n- **Kırk bileşen.** Seçmek zorlaşır, boş bırakılır. 5–12 arası çoğu projeye yeter.\n- **Ayrılan kişiyi lead bırakmak.** Yeni işler kimseye gitmez ya da oluşturma hatası çıkar.' },
['Bileşeni etiketten ayıran nedir?', 'Proje yöneticisinin tanımladığı ve sorumlusu olabilen sabit liste olması', 'Herkesin serbestçe yazabilmesi', 'Yalnızca büyük işte (Epic) bulunması', 'JQL’de aranamaması', 'Etiket serbest metindir, bileşen yönetilen listedir.']);

k('version', 'Sürüm (Version)', {
tanim: 'Sürüm (Version), ürünün **belirli bir yayınını** temsil eder: 2.4.0, “Mart 2027 sürümü”. İş kayıtları (Issue) sürümlere iki alanla bağlanır: **Düzeltme sürümü** (Fix version) ve **Etkilenen sürüm** (Affects version).',
ise: 'Bir yayına nelerin girdiğini, ne kadarının bittiğini ve hangi sürümde hangi hatanın bulunduğunu gösterir.',
nerede: 'Projenin **Releases** sayfasında ve iş kaydı alanlarında. Cloud’da arayüz çoğunlukla “release”, veri alanı “version” adını kullanır.',
nasil: '1. **Releases** sekmesini aç.\n2. **Create version**.\n3. Ad, başlangıç ve yayın tarihi ile açıklama gir.\n4. İş kayıtlarının düzeltme sürümü alanından bu sürümü seç.',
gorsel: ':::line Bir sürümün yaşamı\nUnreleased|Hazırlanıyor|İşler Fix version ile sürüme bağlanır.\nReleased|Yayınlandı|Yayın tarihi kaydedilir, açık işler sonraki sürüme aktarılır.\nArchived|Arşivlendi|Seçim listelerinden kalkar, geçmişi korunur.\n:::',
ornek: '2.4.0 sayfasında 18 işten 15’inin bittiği görünür. Yayın günü kalan 3 iş 2.5.0’a taşınır ve **Release** düğmesine basılır. Sürüm notu bu listeden üretilir.',
hata: '- **İki alanı karıştırmak.** Affects: hata nerede var? Fix: nerede düzelecek?\n- **Yayınlanan sürümü işaretlememek.** ^unreleasedVersions()^ eski sürümleri de getirir.\n- **Tarihsiz sürüm.** Gecikme uyarısı çalışmaz.' },
['2.3.0’da bulunan ve 2.4.0’da düzeltilecek hata için doğru giriş hangisidir?', 'Etkilenen sürüm: 2.3.0, düzeltme sürümü: 2.4.0', 'Etkilenen sürüm: 2.4.0, düzeltme sürümü: 2.3.0', 'İkisi de 2.4.0', 'Yalnızca etiket (Label): 2.3.0', 'Affects hatanın bulunduğu, Fix düzeltileceği sürümdür.']);

k('fix-version', 'Düzeltme Sürümü (Fix Version)', {
tanim: 'Düzeltme sürümü (Fix version), işin **hangi sürümle kullanıcıya ulaşacağını** (ya da ulaştığını) gösteren alandır. Adında “fix” geçse de yalnızca hatalar için değil, hikâye (Story) ve görev (Task) için de kullanılır.',
ise: 'Releases sayfasındaki ilerleme çubuğunu, sürüm notlarını ve Version Report’u besler. Destek ekibi “Bu düzeltme bende var mı?” sorusunu bu alanla cevaplar.',
nerede: 'İş kaydının (Issue) Details bölümünde **düzeltme sürümleri**; JQL’de ^fixVersion = "2.4.0"^ veya ^fixVersion in unreleasedVersions()^.',
nasil: '1. Sürümün Releases’te tanımlı olduğundan emin ol.\n2. İş kaydında **düzeltme sürümleri** alanından seç.\n3. Çok sayıda iş için iş listesindeki (backlog) sürüm panelini ya da [toplu güncellemeyi](#toplu-guncelleme) kullan.',
gorsel: ':::issue version|Fix versions: 2.4.0\n:::',
ornek: 'Sürüm sabahı Deniz şu sorguyu çalıştırır ve iki engel kalan iş bulur: ^fixVersion = "2.4.0" AND statusCategory != Done^. Biri sonraki sürüme taşınır, diğeri bir saatte biter.',
hata: '- **Planlanan ile gerçekleşeni karıştırmak.** İş yetişmediyse alan güncellenmeli; yoksa sürüm notu yanlış çıkar.\n- **Birden fazla sürüm seçmek.** Yalnızca düzeltme gerçekten iki sürüme de gidiyorsa (ör. 2.3.1 ve 2.4.0) doğrudur.\n- **Her işe zorunlu yapmak.** Analiz işinin sürümü olmaz.' },
['fixVersion = "2.4.0" AND statusCategory != Done sorgusu neyi bulur?', '2.4.0’a girmesi planlanan ama bitmemiş işleri', '2.4.0’da bulunan hataları', 'Yayınlanmış bütün sürümleri', 'Silinmiş işleri', 'Sürüm öncesi kontrol için en yararlı sorgudur.']);

k('labels', 'Etiketler (Labels)', {
tanim: 'Etiket (Label), iş kaydına (issue) eklenen **serbest metinli işarettir**. Önceden tanımlamak gerekmez, boşluk içeremez ve bütün sitede ortaktır.',
ise: 'Alanlarla ifade edilemeyen, projeler arası ya da geçici ayrımlar için hızlı çözümdür: ^müşteri-isteği^, ^teknik-borç^, ^q1-hedef^.',
nerede: 'Details bölümünde **Etiketler** (Labels); JQL’de ^labels = mobil^ veya ^labels in (seo, web)^; hızlı filtre (quick filter) ve gösterge panellerinde (dashboard).',
nasil: '1. İş kaydında **Etiketler** (Labels) alanına tıkla.\n2. Yazmaya başla; önerilen varsa **onu seç**, yoksa yenisini yazıp Enter’a bas.\n3. Birden çok etiket eklenebilir.',
gorsel: ':::issue labels|Bir issue birden çok etiket taşıyabilir\n:::',
ornek: 'Üç ekip, müşteriden gelen işlere ^müşteri-isteği^ etiketi koyar. Ürün yöneticisi tek sorguyla bütün projelerdeki müşteri isteklerini görür; yeni alan ya da süreç gerekmez.',
hata: '- **Yazım çeşitliliği.** ^mobil^, ^Mobil^, ^mobile^ üç ayrı etikettir. Küçük harf ve tire kuralı koyun, listeyi bir yerde yazılı tutun.\n- **Kalıcı alan yerine etiket.** Her işe girilen ve raporlanan bilgi özel alanı hak eder.\n- **labels != mobil sorgusu.** Hiç etiketi olmayan işleri getirmez; ^(labels != mobil OR labels is EMPTY)^ yazılmalıdır.' },
['labels != mobil sorgusu neden eksik sonuç verir?', 'Etiketi hiç olmayan işleri getirmez', 'Etiket aranamaz', 'Büyük harf ister', 'Yalnızca büyük işleri (Epic) arar', 'Jira’da != boş alanları kapsamaz; ayrıca is EMPTY koşulu gerekir.']);

k('story-points', 'Hikâye Puanı (Story Points)', {
tanim: 'Hikâye puanı (Story Points), bir işin **saat olarak süresini değil, diğer işlere göre büyüklüğünü** ifade eden sayıdır. Emek, karmaşıklık ve belirsizlik birlikte düşünülür. Genellikle 1, 2, 3, 5, 8, 13 dizisi kullanılır.',
ise: 'Bir sprinte ne kadar iş sığacağını geçmiş hıza bakarak kestirmeyi sağlar. Kişiden bağımsızdır: kıdemli de yeni başlayan da aynı işe 5 der, yalnızca süreleri farklıdır.',
nerede: 'İş listesi (Backlog) satırlarında, kartlarda, kalan iş grafiği (burndown) ve ekip hızı (velocity) raporlarında. Alan adı şirket yönetimli (company-managed) projelerde **Hikâye puanı** (Story Points), ekip yönetimli (team-managed) projelerde **Story point estimate** olur.',
nasil: '1. İş kaydında (Issue) alanı bul ve sayıyı gir.\n2. Alan yoksa ekip yönetimli projede Space settings → Features → **Estimation**’ı aç; şirket yönetimli projede Board settings → **Estimation** ayarına ve iş kaydı ekranına bak.\n\nNasıl karar verilir: [Hikâye puanı (Story Point) hesaplama](#story-point-hesaplama).',
gorsel: ':::issue points|Story point estimate: 5\n:::',
ornek: 'Ekip “şifre sıfırlama metnini değiştir” işini 1 puan kabul eder. “Kayıtlı kartla ödeme” ondan yaklaşık beş kat büyük ve belirsizdir: 5 puan. “Taksit seçenekleri” banka entegrasyonu bilinmediği için 8 alır.',
hata: '- **1 puan = 1 gün demek.** O zaman saat kullanmak daha dürüsttür; puanın göreli olma avantajı kaybolur.\n- **Ekipleri puanla kıyaslamak.** Her ekibin cetveli farklıdır.\n- **Tek kişinin puan vermesi.** Tahmin, işi yapacak ekibin ortak sözüdür.' },
['Hikâye puanı neyi ölçer?', 'İşin diğer işlere göre büyüklüğünü', 'Kişinin performansını', 'Kaç saat süreceğini', 'İşin önceliğini', 'Göreli büyüklüktür; süreye ekip hızı üzerinden ulaşılır.']);

k('issue-type', 'İş Tipi (Issue Type)', {
tanim: 'İş tipi (Issue type), kaydın **ne tür bir iş olduğunu** belirler. Cloud arayüzündeki yeni adı **İş tipi** (Work type). Simge, alanlar, iş akışı (workflow) ve hiyerarşideki yer bu seçime bağlıdır.',
ise: 'Aynı projede farklı işlere farklı form ve süreç vermeyi sağlar: Hatada (Bug) “Adımlar” alanı zorunlu, hikâyede (Story) hikâye puanı (Story Points) görünür olabilir.\n\n| Düzey | Tipler |\n| 1 | Büyük iş (Epic) |\n| 0 | Hikâye, görev (Task), hata ve özel tipler |\n| -1 | Alt görev (Sub-task) |',
nerede: 'Create ekranında, kart simgesinde, JQL’de ^issuetype = Bug^.',
nasil: '- **Ekip yönetimli proje** (Team-managed): Space settings → **Work types** → **Add work type**.\n- **Şirket yönetimli proje** (Company-managed): Settings → Work items → **Work types** altında oluştur, sonra projenin [İş Tipi Şemaları (Issue Type Schemes)](#issue-type-schemes)’na ekle.',
gorsel: ':::tree Hiyerarşi düzeyleri\nepic Epic · düzey 1\n  story Story · düzey 0\n    subtask Sub-task · düzey -1\n  task Task · düzey 0\n  bug Bug · düzey 0\n:::',
ornek: 'Satın alma ekibi “Satın Alma Talebi” tipini açar: Tutar ve Tedarikçi alanları, onaylı bir iş akışı. Aynı projedeki “Toplantı” görevleri ise üç adımlı basit akışı kullanmaya devam eder.',
hata: '- **Her durum için tip açmak.** “Acil hata” tip değil, önceliktir.\n- **Yirmi tip.** Kullanıcı seçemez ve hep ilkini seçer.\n- **Tipi değiştirince kaybolan alan.** Yeni tipin ekranında olmayan alan gizlenir, veri durur; yine de önce kontrol et.' },
['Yeni bir iş tipi açmanın doğru gerekçesi nedir?', 'Farklı alan veya iş akışı gerektirmesi', 'Daha acil olması', 'Başka kişiye atanacak olması', 'Başka renkte görünmesinin istenmesi', 'Aciliyet için öncelik (Priority), kişi için atanan kişi (Assignee) vardır.']);

k('issue-key', 'İş Anahtarı (Issue Key)', {
tanim: 'İş anahtarı (Issue key), her iş kaydının (issue) **benzersiz kimliğidir**: proje anahtarı + tire + sıra numarası. ^ABC-11^, ABC projesinde açılan 11. kayıttır.',
ise: 'Bir işten söz etmenin en kısa ve kesin yoludur. Toplantıda “şu ödeme işi” yerine “ABC-11” denir; sohbette, commit’te ve e-postada bağlantıya dönüşür.',
nerede: 'Kartta, tarayıcı adresinde (^/browse/ABC-11^), dal (branch) ve commit adlarında, JQL’de ^key = ABC-11^.',
nasil: 'Jira otomatik verir, elle değiştirilemez. Proje anahtarını proje ayarlarından yönetici değiştirebilir; numaralar korunur, eski adresler yenisine yönlenir. İş kaydı başka projeye taşınırsa o projede yeni anahtar alır, eskisi yönlenmeye devam eder.',
gorsel: ':::issue key|Anahtar yol izinin sonunda görünür; tıklayarak bağlantısını kopyalarsın\n:::',
ornek: 'Elif pull request başlığına “ABC-11: kayıtlı kartla ödeme” yazar. Mert incelerken Jira’daki kabul kriterlerine tek tıkla gider; Jira’da da pull request görünür.',
hata: '- **Numaradan büyüklük çıkarmak.** ABC-500’e ulaşmış proje 500 işi bitirmiş demek değildir; numaralar yeniden kullanılmaz.\n- **Uzun proje anahtarı.** MOBILUYGULAMA-11 kimsenin diline yerleşmez.\n- **Commit’te anahtarı yanlış yazmak.** ABC-11 yerine ABC 11 bağlantı kurmaz.' },
['ABC-11 taşınıp XYZ-40 oldu. Eski bağlantı ne olur?', 'Yeni anahtara yönlenir', 'Hata verir', 'Başka bir iş kaydı açar', 'Yeni proje oluşturur', 'Jira taşınan kayıtların eski anahtarını yönlendirir.']);

k('issue-link', 'İş Bağlantısı (Issue Link)', {
tanim: 'İş bağlantısı (Issue link), iki iş kaydı (issue) arasındaki **anlamlı ilişkidir**. Her bağlantı iki yönde okunur: ABC-16 “blocks” ABC-11 ise ABC-11 “is blocked by” ABC-16’dır.',
ise: 'Farklı projelerdeki işleri bile birbirine bağlar; engelleri, tekrarları ve bağımlılıkları görünür kılar.\n\n| Bağlantı | Ne zaman? |\n| blocks / is blocked by | Biri bitmeden diğeri başlayamıyorsa |\n| duplicates / is duplicated by | Aynı iş iki kez açıldıysa |\n| relates to | Bilmekte yarar varsa |\n| clones / is cloned by | Kopyalanarak oluşturulduysa |',
nerede: 'İş kaydında **Linked work items** bölümünde, Plans’ta bağımlılık çizgisi olarak, JQL’de ^issueLinkType = "is blocked by"^.',
nasil: '1. İş kaydını aç, **+** → **Link work item** seç.\n2. İlişki türünü belirle.\n3. Karşı iş kaydının anahtarını veya adını yaz.\n4. **Link**.',
gorsel: ':::issue link|ABC-11, ABC-16 tarafından engelleniyor\n:::',
ornek: 'Mobil ödeme işi, arka uç ekibinin başka projedeki işine bağlıdır. “is blocked by” bağlantısı sayesinde Deniz planlamada bunu fark eder ve işi sprintten çıkarır.',
hata: '- **Yönü ters kurmak.** “Bu iş şunu engelliyor” cümlesini sesli oku.\n- **Her şeyi relates to ile bağlamak.** Bilgi taşımaz.\n- **Hiyerarşi için link kullanmak.** Üst-alt ilişkisi [Üst iş (Parent)](#parent-child) alanıdır.' },
['ABC-11’in başlaması için ABC-16’nın bitmesi gerekiyor. ABC-11 ekranında hangi ilişki görünmelidir?', 'is blocked by ABC-16', 'blocks ABC-16', 'duplicates ABC-16', 'clones ABC-16', 'Engellenen taraf ABC-11’dir.']);

k('parent-child', 'Üst / Alt İlişki (Parent / Child)', {
tanim: 'Üst iş–alt iş ilişkisi (Parent/Child), iş kayıtlarının (issue) **hiyerarşik** bağıdır. Üstteki (Parent) kapsar, alttaki (Child) onun parçasıdır. Her iş kaydının en çok bir üstü olur.',
ise: 'Büyük hedeften günlük işe kadar tek zincir kurar. Üst kaydın ilerlemesi altındakilerden hesaplanır.',
nerede: 'İş kaydında **Üst iş** (Parent) alanı ve yol izi; üst kayıtta **Child work items** listesi; zaman çizelgesinde (Timeline) açılır satırlar; JQL’de ^parent = ABC-10^.',
nasil: '1. Alt iş kaydını aç, **Üst iş** (Parent) alanından üst kaydı seç **veya**\n2. Üst iş kaydında Child work items → **+** ile ekle **veya**\n3. İş listesinde (Backlog) kartı büyük iş (Epic) panelindeki büyük işin üzerine sürükle.\n\nBüyük işin üstüne “Initiative” gibi düzeyler eklemek Premium ve Enterprise planlarda, hiyerarşi ayarından yapılır.',
gorsel: ':::tree Dört düzeyli hiyerarşi\nInitiative: Ödemelerde büyüme (Premium)\n  epic ABC-10 Mobil ödeme deneyimi\n    story ABC-11 Kayıtlı kartla ödeme\n      subtask ABC-15 Ödeme butonu\n:::',
ornek: 'Yönetim kurulu Initiative düzeyine, ürün yöneticisi büyük işe, ekip hikâyeye (Story), geliştirici alt göreve bakar. Hepsi aynı verinin farklı yüksekliğidir.',
hata: '- **Bağlantı (link) ile karıştırmak.** Üst iş “parçasıdır”, link “ilişkilidir” demektir.\n- **Eski Epic Link alanını aramak.** Cloud’da yerini üst iş aldı; yeni sorgularda ^parent^ kullan.\n- **Üstü kapatıp altları açık bırakmak.** Jira bunu kendiliğinden engellemez; iş akışı (workflow) kuralı veya otomasyon gerekir.' },
['Üst iş ile iş bağlantısı (issue link) arasındaki fark nedir?', 'Üst iş kapsama, link ilişki bildirir', 'Link yalnızca büyük işte olur', 'Üst iş birden fazla olabilir', 'Fark yoktur', 'Her iş kaydının en çok bir üstü vardır; bağlantı sayısı sınırsızdır.'],
['Bir büyük işin altındaki bütün işler hangi sorguyla bulunur?', 'parent = ABC-10', 'key = ABC-10', 'project = ABC-10', 'sprint = ABC-10', 'Üst iş alanı Cloud’da hem büyük iş hem alt görev ilişkisini kapsar.']);
})();
