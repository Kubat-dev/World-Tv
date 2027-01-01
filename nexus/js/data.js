/* NEXUS demo data: a deterministic seed, dated relative to today so the workspace always looks mid-sprint. */
(() => {
  const D = NX.date;
  const USERS = [
    ['deniz', 'Deniz Aydın', 'Program Manager', 'PMO', 18], ['mert', 'Mert Yılmaz', 'Supply Chain Manager', 'Supply Chain', 12],
    ['elif', 'Elif Kaya', 'Master Data Lead', 'Data & Analytics', 13], ['can', 'Can Demir', 'Senior Backend Developer', 'IT', 16],
    ['zeynep', 'Zeynep Şahin', 'Store Operations Manager', 'Store Operations', 11], ['burak', 'Burak Çelik', 'Warehouse Automation Lead', 'Logistics', 13],
    ['selin', 'Selin Arslan', 'Frontend Developer', 'IT', 16], ['emre', 'Emre Koç', 'Data Engineer', 'Data & Analytics', 15],
    ['ayse', 'Ayşe Öztürk', 'QA Lead', 'Quality', 14], ['kerem', 'Kerem Doğan', 'Demand Planner', 'Supply Chain', 11],
    ['naz', 'Naz Güneş', 'Product Designer', 'Digital', 12], ['onur', 'Onur Polat', 'Integration Engineer', 'IT', 15]
  ];
  const UC = ['#6366F1', '#0D9488', '#DB2777', '#0284C7', '#B45309', '#7C3AED', '#E11D48', '#0F766E', '#9333EA', '#4D7C0F', '#C2410C', '#1D4ED8'];

  /* Each title line: title | type | component index | points | labels */
  const PROJECTS = [
    { id: 'sct', code: 'SCT', name: 'Supply Chain Transformation', lead: 'mert', team: ['mert', 'kerem', 'can', 'onur', 'deniz'], span: [-112, 26],
      desc: 'Sipariş, talep planlama ve tedarikçi süreçlerini tek bir veriye dayalı akışta birleştirir.',
      comps: ['Sipariş Yönetimi', 'Talep Planlama', 'Tedarikçi Portalı', 'Nakliye'],
      epics: ['Uçtan uca otomatik ikmal', 'Tedarikçi iş birliği platformu'],
      miles: [['Pilot kategori canlıya geçiş', 11], ['Tüm kategorilerde otomatik sipariş', 24]],
      t: `Otomatik sipariş sisteminin iyileştirilmesi|improvement|0|8|otomasyon,SAP
Talep tahmin modeline promosyon etkisinin eklenmesi|story|1|8|performans,KPI
Tedarikçi portalında ASN giriş ekranı|story|2|5|entegrasyon
Emniyet stoğu parametrelerinin SKU bazında hesaplanması|task|1|5|otomasyon
Sipariş onay akışında çift kayıt hatası|bug|0|3|SAP
Tedarikçi teslimat performans karnesi|story|2|5|raporlama,KPI
Minimum sipariş miktarı kurallarının revizyonu|improvement|0|3|otomasyon
Rota optimizasyonu servisinin SAP TM ile entegrasyonu|task|3|8|entegrasyon,SAP
Yurt dışı tedarik süreleri için gecikme uyarısı|story|2|3|otomasyon
Acil sipariş oranının haftalık takibi|task|0|3|raporlama,KPI
EDI mesajlarında birim dönüşüm hatası|bug|2|5|entegrasyon,veri-kalitesi
Tedarikçi sözleşme koşullarının sisteme aktarılması|task|2|5|SAP
Satın alma siparişi iptal nedenlerinin sınıflandırılması|task|0|2|raporlama
Navlun maliyet dağıtım raporu|story|3|5|raporlama
Sezonluk ürünlerde sipariş takvimi kurgusu|story|1|8|otomasyon
Tedarikçi portalı oturum zaman aşımı sorunu|bug|2|2|güvenlik
Kategori bazında talep sapma raporu|story|1|5|raporlama,KPI
Depo ikmal parametrelerinin sadeleştirilmesi|improvement|0|8|otomasyon
Tedarikçi kalite şikâyetleri için kayıt ekranı|story|2|5|veri-kalitesi
Nakliye tekliflerinin karşılaştırma ekranı|story|3|8|entegrasyon
Sipariş kapanış süresinin ölçülmesi|task|0|3|KPI
Promosyon ürünlerinde mükerrer sipariş hatası|bug|0|5|SAP
Talep planlama toplantısı için özet görünüm|story|1|5|raporlama
Tedarikçi teslimat penceresi tanımları|task|2|5|entegrasyon
İthalat evrak takibinin dijitalleştirilmesi|story|3|8|otomasyon
Yeni ürünler için başlangıç tahmini yöntemi|story|1|8|performans
Konteyner doluluk oranı takibi|task|3|5|KPI
Tedarikçi risk puanlaması|story|2|8|raporlama` },
    { id: 'soe', code: 'SOE', name: 'Store Operations Excellence', lead: 'zeynep', team: ['zeynep', 'selin', 'naz', 'ayse', 'emre'], span: [-98, 46],
      desc: 'Mağaza stok doğruluğunu, görev takibini ve saha denetimlerini standart hale getirir.',
      comps: ['Stok Doğruluğu', 'Görev Yönetimi', 'Saha Denetimi', 'Raf Yönetimi'],
      epics: ['Mağaza stok doğruluğu %98 hedefi', 'Dijital saha denetimi'],
      miles: [['50 mağazada mobil sayım', 6], ['Bölge müdürleri eğitimi', 32]],
      t: `Stok doğruluğu raporlaması|story|0|5|raporlama,KPI
Mobil sayım uygulamasında barkod okuma hızı|improvement|0|5|mobil,performans
Mağaza açılış kontrol listesinin dijitalleştirilmesi|story|1|5|mobil,saha
Negatif stok kayıtları için günlük uyarı|task|0|3|otomasyon,veri-kalitesi
Raf boşluğu bildirim ekranı|story|3|5|mobil,saha
Denetim formunda fotoğraf yükleme hatası|bug|2|3|mobil
Bölge müdürü ziyaret takvimi|story|2|3|saha
Fire ve imha kayıtlarının onay akışı|task|0|5|otomasyon
Mağaza görev tamamlama oranı panosu|story|1|5|raporlama,KPI
Etiket değişim görevlerinin otomatik atanması|task|1|5|otomasyon
Sayım farkı eşik değerlerinin kategori bazında tanımı|task|0|3|veri-kalitesi
Çevrimdışı modda denetim kaydının kaybolması|bug|2|5|mobil
Personel vardiya planı ile görev eşleştirme|story|1|8|entegrasyon
Planogram uyum skorunun hesaplanması|story|3|5|KPI
Müşteri iade noktası süreç analizi|task|1|3|saha
Mağaza bazlı stok devir hızı karşılaştırması|story|0|3|raporlama
Mağaza temizlik denetimi şablonu|task|2|3|saha
El terminalinde raf etiketi basımı|story|3|8|mobil
Sayım takviminin bölge bazında planlanması|story|0|5|saha
Görev bildirimlerinin gecikmesi|bug|1|5|mobil,performans
Mağaza içi transferlerde stok güncelleme|story|0|8|SAP
Kasa arkası fire takibi|task|0|5|raporlama
Denetim puanlarının bölge karşılaştırması|story|2|5|KPI
Açılış hazırlık süresinin ölçümü|task|1|3|KPI
Reyon sorumlusu ana ekranı|story|1|8|mobil
Son kullanma tarihi kontrol görevleri|story|0|5|otomasyon
Mağaza yerleşim planı arşivi|task|3|3|raporlama
Görev fotoğraflarında otomatik doğrulama|story|1|8|mobil` },
    { id: 'wha', code: 'WHA', name: 'Warehouse Automation', lead: 'burak', team: ['burak', 'can', 'onur', 'ayse', 'kerem'], span: [-126, 12],
      desc: 'Toplama, sevkiyat ve mal kabul hatlarını otomasyon ekipmanı ve WMS kurallarıyla hızlandırır.',
      comps: ['Mal Kabul', 'Toplama', 'Sevkiyat', 'Konveyör ve PLC'],
      epics: ['Toplama verimliliği programı', 'Otomatik ayrıştırma hattı'],
      miles: [['Ayrıştırma hattı kabul testi', 4], ['Gebze deposu tam kapasite', 12]],
      t: `Depo operasyonlarının optimizasyonu|improvement|1|8|performans,saha
Dalga toplama algoritmasının devreye alınması|story|1|8|otomasyon,performans
El terminali ekranlarının sadeleştirilmesi|improvement|1|5|mobil
Konveyör sensör arızalarının izlenmesi|task|3|5|otomasyon
Mal kabul randevu sistemi|story|0|8|entegrasyon
WMS lokasyon kapasite verilerinin düzeltilmesi|task|0|3|veri-kalitesi
Sevkiyat etiketi yazdırma gecikmesi|bug|2|3|performans
Palet yükseklik kontrol kuralları|task|0|2|saha
Çapraz sevkiyat akışının tanımlanması|story|2|5|otomasyon
PLC ile WMS arasında mesaj kaybı|bug|3|8|entegrasyon
Toplama doğruluğu için ağırlık kontrolü|story|1|5|otomasyon,KPI
Vardiya bazlı toplama performans panosu|story|1|5|raporlama,KPI
Forklift trafik alanlarının yeniden planlanması|task|0|3|saha
Otomatik ayrıştırma hattı kapasite testi|task|3|8|performans
İade ürün kabul istasyonu|story|0|5|saha
Soğuk depo sıcaklık alarmı entegrasyonu|story|3|5|entegrasyon
Raf adresleme standardının uygulanması|task|1|5|saha
Sevkiyat kapısı atama kuralları|story|2|8|otomasyon
Ters lojistik alanının ayrılması|task|0|3|saha
Toplama arabası takip etiketleri|story|1|5|entegrasyon
Konveyör bakım planı modülü|story|3|8|otomasyon
WMS kullanıcı yetkilerinin gözden geçirilmesi|task|0|3|güvenlik
Mal kabulde fotoğraflı hasar kaydı|story|0|5|mobil
Vardiya devrinde açık iş listesi|story|1|5|saha
Palet etiketinde hatalı lot bilgisi|bug|2|5|veri-kalitesi
İkinci ayrıştırma hattı fizibilitesi|task|3|8|performans
Enerji tüketimi izleme ekranı|story|3|8|KPI
Araç yükleme sırasının optimizasyonu|improvement|2|8|performans` },
    { id: 'mdm', code: 'MDM', name: 'Master Data Management', lead: 'elif', team: ['elif', 'emre', 'onur', 'kerem', 'deniz'], span: [-90, 82],
      desc: 'Ürün, tedarikçi ve lokasyon ana verisi için sahiplik, kalite kuralları ve ölçüm kurar.',
      comps: ['Ürün Verisi', 'Tedarikçi Verisi', 'Veri Kalitesi', 'Yönetişim'],
      epics: ['Veri kalitesi ölçüm çerçevesi', 'Ürün ana verisi temizliği'],
      miles: [['Kalite skoru v1 yayını', 9], ['Tedarikçi verisi devir teslim', 60]],
      t: `Master Data ölçüm sürecinin geliştirilmesi|story|2|8|veri-kalitesi,KPI
Ürün boyut ve ağırlık verilerinin doğrulanması|task|0|5|veri-kalitesi
Mükerrer tedarikçi kayıtlarının birleştirilmesi|task|1|5|veri-kalitesi,SAP
Yeni ürün açılış formunda zorunlu alan kontrolü|story|0|3|otomasyon
Veri sahipliği matrisinin yayınlanması|task|3|3|saha
Birim çevrim katsayılarında yuvarlama hatası|bug|0|3|veri-kalitesi
Kalite skorunun haftalık e-posta özeti|story|2|3|raporlama,otomasyon
Lokasyon ana verisi için API servisi|story|3|8|entegrasyon
Kategori hiyerarşisinin sadeleştirilmesi|improvement|0|5|veri-kalitesi
Barkod tekillik kontrolü|task|0|3|veri-kalitesi
Tedarikçi vergi bilgisi doğrulama servisi|story|1|5|entegrasyon
Toplu veri yüklemede karakter kodlama hatası|bug|2|3|SAP
Değişiklik talepleri için onay akışı|story|3|5|otomasyon
Ürün görsellerinin eksiklik raporu|task|0|2|raporlama
Veri sözlüğü portalı|story|3|8|raporlama
Pasif ürünlerin arşivlenmesi|task|0|3|performans
Marka ve üretici listesinin tekilleştirilmesi|task|0|5|veri-kalitesi
Ürün açılış süresinin ölçülmesi|task|2|3|KPI
Depo lokasyon kodlarının standartlaştırılması|task|3|5|veri-kalitesi
Tedarikçi iletişim bilgilerinin güncellenmesi|task|1|3|veri-kalitesi
Ana veri değişikliklerinin SAP ile eşitlenmesi|story|3|8|SAP,entegrasyon
Eksik alan uyarılarının panoya eklenmesi|story|2|5|raporlama
Alerjen bilgilerinin doğrulanması|task|0|8|veri-kalitesi
Fiyat birimi uyuşmazlığı hatası|bug|0|5|SAP
Veri sorumluları için eğitim seti|task|3|3|saha
Ürün hiyerarşisinde sürüm takibi|story|3|8|entegrasyon
Tedarikçi portalından veri güncelleme talebi|story|1|8|otomasyon
Lojistik birim verisinde aykırı değer kontrolü|task|2|5|veri-kalitesi` },
    { id: 'dgt', code: 'DGT', name: 'Digital Transformation', lead: 'deniz', team: ['deniz', 'selin', 'naz', 'emre', 'can'], span: [-105, 95],
      desc: 'Operasyon ekiplerine ortak KPI panoları, dijital onaylar ve modern iç araçlar kazandırır.',
      comps: ['KPI Panosu', 'Mobil Uygulama', 'Kimlik ve Erişim', 'Doküman Akışı'],
      epics: ['Operasyonel KPI platformu', 'Kâğıtsız operasyon'],
      miles: [['Yönetim panosu lansmanı', 15], ['Dijital onay tüm şirkette', 74]],
      t: `Operasyonel KPI dashboard hazırlanması|story|0|8|KPI,raporlama
Tek oturum açma altyapısına geçiş|task|2|8|güvenlik,entegrasyon
KPI tanım kütüphanesinin oluşturulması|task|0|5|KPI
Mobil uygulama bildirim tercihleri|story|1|3|mobil
Dijital imza ile irsaliye onayı|story|3|8|otomasyon
Pano yükleme süresinin 2 saniyenin altına indirilmesi|improvement|0|5|performans
Rol bazlı erişim matrisinin güncellenmesi|task|2|5|güvenlik
Doküman arama sonuçlarında yetki hatası|bug|3|5|güvenlik
Yönetici özeti ekranı tasarımı|story|0|5|raporlama
Android 15 cihazlarda oturum kapanma sorunu|bug|1|3|mobil
Gerçek zamanlı sipariş durumu bileşeni|story|0|5|entegrasyon,KPI
Form şablonlarının dijital arşive taşınması|task|3|3|otomasyon
Kullanıcı eğitim videolarının yayınlanması|task|1|2|saha
KPI eşik aşımında otomatik bildirim|story|0|5|otomasyon,KPI
Masraf onay sürecinin dijitalleştirilmesi|story|3|5|otomasyon
Erişilebilirlik iyileştirmeleri|improvement|1|5|mobil
Bölge bazlı satış görünümünün eklenmesi|story|0|5|KPI
Uygulama içi destek talebi formu|story|1|5|mobil
Parola politikası güncellemesi|task|2|3|güvenlik
Fatura onayında vekâlet tanımı|story|3|5|otomasyon
Pano filtrelerinin kişiye özel saklanması|story|0|5|KPI
Doküman sürüm geçmişi|story|3|8|güvenlik
Mobil uygulamada karanlık tema|improvement|1|5|mobil
Kullanıcı açma kapama otomasyonu|task|2|8|otomasyon,güvenlik
Pano tarih filtresinde saat dilimi hatası|bug|0|5|KPI
Toplantı odası rezervasyon entegrasyonu|task|3|3|entegrasyon
Yönetici panosu için sesli özet|story|0|8|KPI
Saha ekipleri için çevrimdışı form|story|1|8|mobil` }
  ];

  const DESC = {
    1: 'Mevcut sistem sabit yeniden sipariş noktalarıyla çalışıyor ve promosyon dönemlerinde stok dışı kalma oranı yükseliyor.\n\nKapsam\n- Yeniden sipariş noktasının son 8 haftalık satışa göre güncellenmesi\n- Tedarik süresi sapmalarının hesaba katılması\n- Planlamacının öneriyi tek adımda onaylaması\n\nKabul kriterleri\n- Pilot kategoride stok dışı oranı %4’ün altına iner\n- Manuel müdahale edilen sipariş oranı %15’i geçmez',
    2: 'Mağaza müdürleri stok doğruluğunu ay sonunda öğreniyor; sapmanın kaynağı o zamana kadar kayboluyor.\n\nKapsam\n- Günlük sayım sonuçlarının mağaza ve kategori kırılımında gösterilmesi\n- Eşik altı mağazaların bölge müdürüne listelenmesi\n\nKabul kriterleri\n- Rapor her sabah 07:00’de hazır olur\n- Sayım farkı ürün seviyesine kadar izlenebilir',
    3: 'Gebze deposunda toplama rotaları ürün hızına göre güncellenmiyor. Operatörlerin yürüme mesafesi vardiya başına ortalama 11 km.\n\nKapsam\n- Hızlı dönen ürünlerin ön lokasyonlara alınması\n- Dalga planının sevkiyat saatine göre kurulması\n- El terminali rota sırasının yenilenmesi\n\nKabul kriterleri\n- Saatlik toplama satırı %18 artar\n- Toplama hatası %0,3’ün altında kalır',
    4: 'Ana veri kalitesi bugün farklı ekiplerde farklı yöntemlerle ölçülüyor.\n\nKapsam\n- Tamlık, doğruluk, tekillik ve güncellik boyutlarının tanımı\n- Haftalık otomatik skor hesaplaması\n- Veri sahibine düzeltme görevi açılması\n\nKabul kriterleri\n- Tüm aktif ürünler için skor üretilir\n- Skoru 80 altındaki kayıtlar sahibine atanır',
    5: 'Operasyon yönetimi beş ayrı raporu birleştirerek karar veriyor. Tek ekranda günlük görünüm gerekiyor.\n\nKapsam\n- OTIF, stok doğruluğu, toplama verimliliği ve fire göstergeleri\n- Bölge ve depo kırılımı\n- Hedef ve geçen yıl karşılaştırması\n\nKabul kriterleri\n- Veriler en fazla 30 dakika gecikmeli gelir\n- Mobilde okunabilir'
  };
  const WHY = {
    story: t => `Operasyon ekibinin talebi üzerine açıldı: ${t}.\n\nBeklenen sonuç, sahadaki manuel takibi azaltmak ve kararı aynı ekranda verebilmek.\n\nKabul kriterleri\n- Süreç sahibi pilot kullanımda onay verir\n- Yetkisi olmayan kullanıcı ekrana erişemez\n- Hata durumunda kullanıcıya açıklayıcı mesaj gösterilir`,
    task: t => `${t} çalışmasının tamamlanması.\n\nAdımlar\n- Mevcut durumun çıkarılması\n- İş birimiyle kuralların netleştirilmesi\n- Uygulama ve kontrol\n\nÇıktı proje klasöründe paylaşılacak.`,
    bug: t => `Sahadan bildirilen sorun: ${t}.\n\nEtki\n- Kullanıcılar işlemi tekrar etmek zorunda kalıyor\n- Gün sonu mutabakatında fark oluşuyor\n\nBeklenen davranış\n- İşlem ilk denemede tamamlanır ve kayıt tekilleşir`,
    improvement: t => `${t} için iyileştirme önerisi.\n\nMevcut akış çalışıyor ancak hacim arttığında yavaşlıyor.\n\nKabul kriterleri\n- Ölçüm değişiklik öncesi ve sonrası karşılaştırılır\n- Mevcut kullanıcı akışı bozulmaz`
  };
  const SUBS = {
    story: ['Akış tasarımının onaylanması', 'Servis geliştirmesi', 'Ekran geliştirmesi', 'Kullanıcı kabul testi'],
    task: ['Mevcut durum analizi', 'Kural setinin onayı', 'Canlı ortama alma'],
    bug: ['Hatanın yeniden üretilmesi', 'Düzeltme', 'Regresyon testi'],
    improvement: ['Başlangıç ölçümü', 'Geliştirme', 'Sonuç karşılaştırması', 'Saha geri bildirimi']
  };
  const COMMENTS = ['Pilot mağazalardan gelen ilk sonuçlar olumlu, detayları ekliyorum.', 'SAP tarafındaki alan eşleşmesini netleştirmemiz gerekiyor.', 'Test ortamına aldım, kontrol edebilirsiniz.', 'Kabul kriterlerine göre iki senaryo eksik kalmış, tamamlayıp tekrar göndereceğim.', 'Tedarikçi tarafı cuma gününe kadar yanıt verecek.', 'Saha ekibiyle görüştüm, mevcut akış vardiya değişiminde aksıyor.', 'Performans ölçümünü ekledim, yanıt süresi 3,8 saniyeden 1,4 saniyeye indi.', 'Bu iş bitmeden raporlama tarafına geçemiyoruz.', 'Tasarım güncellendi, son hali dosyalarda.', 'Canlıya geçişi salı sabahı planlayalım, yoğunluk düşük.'];
  const FILES = [
    ['stok-sayim-ozeti.csv', 'Mağaza;Sayılan SKU;Farklı SKU;Doğruluk\nKadıköy;4210;63;98,5%\nNilüfer;3985;151;96,2%\nÇankaya;4432;88;98,0%\n'],
    ['toplanti-notu.txt', 'Toplantı notu\n- Pilot kapsamı iki depo ile sınırlı kalacak\n- Kabul testi için saha ekibinden üç kişi ayrılacak\n- Sonraki kontrol noktası: sprint değerlendirmesi\n'],
    ['alan-eslesmesi.csv', 'Kaynak alan;Hedef alan;Kural\nMATNR;product_id;Baştaki sıfırlar silinir\nMEINS;unit;ISO birim koduna çevrilir\nWERKS;location_id;Birebir\n'],
    ['test-senaryolari.txt', 'Test senaryoları\n1. Geçerli kayıt tek seferde oluşur\n2. Eksik alan uyarı verir\n3. Bağlantı kesilirse kayıt kuyruğa alınır\n']
  ];
  const FLOW = ['backlog', 'todo', 'progress', 'review', 'testing', 'done'];

  NX.seed = () => {
    let s = 20260;
    const R = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[ri(0, a.length - 1)];
    const today = D.today(), now = Date.now(), wd = (D.parse(today).getDay() + 6) % 7;
    /* Active sprint always sits 2 to 8 days in, whatever weekday the demo is opened */
    const S0 = D.add(D.monday(today), wd <= 1 ? -7 : 0);
    const workday = iso => { const k = D.parse(iso).getDay(); return k === 0 ? D.add(iso, -2) : k === 6 ? D.add(iso, -1) : iso; };
    const at = (iso) => Math.min(now - ri(5, 50) * 6e4, D.parse(workday(iso)).getTime() + ri(8 * 60, 18 * 60) * 6e4);

    const users = USERS.map(([id, name, role, dept, capacity], i) => ({ id, name, role, dept, capacity, color: UC[i], email: `${id}@nexus.example`, joined: D.add(today, -400 - i * 61) }));
    const GOALS = ['Talep planlama veri akışını canlıya almak', 'Mobil sayım uygulamasını pilotta doğrulamak', 'Toplama verimliliğinde ilk %8 kazanımı görmek', 'Tedarikçi verisini tekilleştirmek', 'KPI tanımlarında ortak dil kurmak', 'Sevkiyat ve mal kabul hatalarını kapatmak', 'Otomatik siparişi pilot kategoride çalışır hale getirmek', 'Yönetim panosunu kullanıcı testine açmak', ''];
    const sprints = GOALS.map((goal, i) => {
      const start = D.add(S0, (i - 6) * 14), end = D.add(start, 13);
      return { id: 's' + (19 + i), name: `Sprint ${19 + i}`, goal, start, end, state: i < 6 ? 'done' : i === 6 ? 'active' : 'planned', carried: [], committed: 0, completed: 0, startedAt: i <= 6 ? at(start) : null, completedAt: i < 6 ? at(D.add(end, -1)) : null };
    });
    const ACT2 = [['progress', 'done', 'todo', 'done'], ['review', 'done', 'progress', 'done'], ['testing', 'progress', 'todo', 'done'], ['progress', 'testing', 'done', 'review'], ['progress', 'done', 'review', 'done']];
    const issues = [], projects = [];
    let hid = 0;
    const ev = (t, by, field, from, to) => ({ id: 'h' + hid++, at: t, by, field, from, to });

    PROJECTS.forEach((p, pi) => {
      projects.push({ id: p.id, code: p.code, name: p.name, desc: p.desc, lead: p.lead, team: p.team, color: NX.CAT[pi], start: D.add(today, p.span[0]), end: D.add(today, p.span[1]), components: p.comps, created: at(D.add(today, p.span[0])), milestones: p.miles.map(([name, k], i) => ({ id: `${p.id}-m${i}`, name, date: workday(D.add(today, k)) })) });
      const P = projects[pi];
      const epics = p.epics.map((title, i) => {
        const t = at(D.add(P.start, 1 + i));
        const e = { id: `${p.id}-e${i}`, order: 0, title, type: 'epic', status: 'progress', priority: 'high', project: p.id, assignee: p.lead, reporter: 'deniz', sprint: null, points: 0, start: D.add(P.start, i * 12), due: D.add(P.end, i ? 0 : -14), labels: [], components: [p.comps[i * 2]], parent: null, desc: `${title} kapsamındaki işleri tek başlık altında toplar. İlerleme, bağlı işlerin tamamlanma oranından izlenir.`, subtasks: [], comments: [], files: [], links: [], watchers: [p.lead], created: t, resolved: null, history: [ev(t, 'deniz', 'created', null, null), ev(t + 36e5, p.lead, 'status', 'backlog', 'progress')] };
        issues.push(e); return e;
      });
      p.t.split('\n').forEach((line, i) => {
        const [title, type, c, pts, labels] = line.split('|');
        const named = i === 0, zone = named || (i >= 9 && i <= 11) ? 'active' : i < 9 || (i >= 16 && i <= 24) ? 'past' : i <= 13 ? 'next' : 'backlog';
        const as = named ? p.lead : ['mdm-9', 'mdm-11', 'dgt-11', 'sct-12'].includes(`${p.id}-${i}`) ? 'deniz' : p.team[(i * 2 + pi) % p.team.length], rep = p.team[(i + 1 + pi) % p.team.length];
        const si = zone === 'past' ? (i > 15 ? (i + pi) % 6 : Math.min(5, Math.floor((i - 1) * 0.75 + (pi % 3) * 0.3))) : zone === 'active' ? 6 : zone === 'next' ? 7 : -1;
        const sp = sprints[si], path = [], hist = [];
        let status, created, start = null, due = null;
        if (zone === 'past') {
          status = 'done';
          const doneDay = D.add(sp.start, Math.min(12, 3 + Math.floor(Math.sqrt(R()) * 10)));
          created = at(D.add(sp.start, type === 'bug' ? -ri(1, 6) : -ri(5, 24)));
          start = workday(D.add(sp.start, ri(1, 2)));
          const end = at(doneDay), a = Math.max(created + 36e5, D.parse(start).getTime() + 9 * 36e5);
          path.push(Math.max(created + 18e5, at(D.add(sp.start, -1))));
          [0.02, 0.45, 0.75].forEach(f => path.push(a + (end - a) * (f + R() * 0.15)));
          path.push(Math.max(end, a + 4 * 36e5));
          due = workday(D.add(doneDay, pick([-2, -1, 0, 0, 1, 1, 2, 2, 3])));
          if (due < start) due = start;
        } else if (zone === 'active') {
          status = ACT2[pi][named ? 0 : i - 8];
          /* Past the halfway point, work in the late stages has landed */
          if (wd <= 1 && !named && ['review', 'testing'].includes(status)) status = 'done';
          created = at(D.add(S0, named ? -46 - pi * 5 : -ri(4, 20)));
          const k = FLOW.indexOf(status), T0 = D.parse(S0).getTime() + 9 * 36e5;
          path.push(at(D.add(S0, -1)));
          const marks = Array.from({ length: k - 1 }, () => R()).sort((x, y) => x - y);
          marks.forEach((f, m) => path.push(T0 + (now - 4 * 36e5 - T0) * ((m + f) / (k - 1))));
          start = workday(D.add(S0, ri(0, 3)));
          due = status === 'done' ? workday(D.add(D.iso(path[path.length - 1]), i % 4)) : workday(D.add(today, [3, -1, 5, -2, 1, 4, 0][(pi * 2 + i) % 7]));
          if (named) { start = D.add(S0, 0); due = workday(D.add(today, [3, 4, -1, 6, 8][pi])); }
          if (due < start) start = D.add(due, -2);
        } else {
          created = at(D.add(today, -ri(3, 30)));
          status = zone === 'next' ? 'todo' : 'backlog';
          if (zone === 'next') { path.push(Math.max(created + 36e5, at(D.add(today, -2)))); start = workday(D.add(sp.start, (i - 12) * 5)); due = workday(D.add(start, ri(4, 6))); if (due < start) due = start; }
          else if (i === 14) { start = workday(D.add(S0, 30 + pi)); due = workday(D.add(start, ri(5, 11))); }
        }
        hist.push(ev(created, rep, 'created', null, null), ev(created + 9e5, rep, 'assignee', null, as));
        path.forEach((t, m) => { path[m] = t = Math.max(t, (path[m - 1] || created) + 6e5); hist.push(ev(Math.min(t, now - 6e4), m === 0 ? p.lead : m === 4 && i % 3 ? 'ayse' : as, 'status', FLOW[m], FLOW[m + 1])); });
        if (sp) hist.push(ev(Math.min(path[0] + 6e4, now - 6e4), p.lead, 'sprint', null, sp.id));
        const resolved = status === 'done' ? hist.filter(h => h.field === 'status').pop().at : null;
        const priority = named ? ['critical', 'high', 'high', 'high', 'critical'][pi] : type === 'bug' ? pick(['critical', 'high', 'high']) : pick(['high', 'medium', 'medium', 'medium', 'low']);
        const subs = zone === 'backlog' ? [] : SUBS[type], doneTo = status === 'done' ? 9 : { todo: 0, progress: 1, review: 2, testing: subs.length - 1 }[status];
        const iss = { id: `${p.id}-${i}`, order: 0, title, type, status, priority, project: p.id, assignee: as, reporter: rep, sprint: sp ? sp.id : null, points: +pts, start, due, labels: labels.split(','), components: [p.comps[+c]], parent: epics[i % 2].id, desc: named ? DESC[pi + 1] : WHY[type](title), subtasks: subs.map((x, m) => ({ id: `t${pi}-${i}-${m}`, title: x, done: m < doneTo })), comments: [], files: [], links: [], watchers: [...new Set([rep, as])], created, resolved, history: hist, seedRank: named ? pi : null };
        const nc = named ? 3 : zone === 'backlog' ? 0 : ri(0, 3), span = (resolved || now) - created;
        for (let k = 0; k < nc; k++) iss.comments.push({ id: `c${pi}-${i}-${k}`, by: p.team[(k + i) % p.team.length], at: Math.round(created + span * ((k + 0.6 + R() * 0.3) / (nc + 0.2)) ), text: COMMENTS[(pi * 3 + i * 2 + k) % COMMENTS.length] });
        iss.comments.forEach(x => { x.at = Math.min(x.at, now - 12e5); });
        if (named || R() < 0.3) { const f = FILES[(pi + i) % 4]; iss.files.push({ id: `f${pi}-${i}`, name: f[0], size: new Blob([f[1]]).size, by: as, at: Math.round(created + span * 0.5), text: f[1] }); }
        /* Roughly one in six finished items slipped from the sprint before */
        if (zone === 'past' && si > 0 && i % 6 === 2) { const prev = sprints[si - 1]; prev.carried.push(iss.id); hist.push(ev(Math.max(created + 2e6, prev.completedAt), p.lead, 'sprint', prev.id, sp.id)); }
        hist.sort((x, y) => x.at - y.at);
        issues.push(iss);
      });
      /* Finish-to-start chain through the open work, so timeline dependencies and critical path are real */
      const open = issues.filter(x => x.project === p.id && x.type !== 'epic' && x.start && x.status !== 'done').sort((a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : a.due < b.due ? -1 : 1);
      let prev = open[0];
      open.slice(1).forEach(x => { if (x.start > prev.due) { prev.links.push({ type: 'blocks', to: x.id }); prev = x; } });
      const a = issues.find(x => x.id === `${p.id}-0`), b = issues.find(x => x.id === `${p.id}-5`);
      a.links.push({ type: 'relates', to: b.id });
    });
    /* One deliberate scheduling conflict for the timeline to flag */
    const c1 = issues.find(x => x.id === 'wha-0'), c2 = issues.find(x => x.id === 'wha-11');
    if (!c1.links.some(l => l.to === c2.id) && !c2.links.some(l => l.to === c1.id)) c1.links.push({ type: 'blocks', to: c2.id });

    let n = 106;
    issues.sort((a, b) => (a.seedRank ?? 99) - (b.seedRank ?? 99) || a.created - b.created);
    issues.forEach((i, k) => { i.key = 'OPS-' + (i.seedRank != null ? 101 + i.seedRank : n++); i.order = k; delete i.seedRank; });

    const log = [];
    const L = (t, by, text, project) => log.push({ id: 'l' + log.length, at: t, by, text, project: project || null });
    sprints.forEach(sp => {
      const mine = issues.filter(i => i.sprint === sp.id);
      sp.completed = NX.sum(mine.filter(i => i.status === 'done'), i => i.points);
      sp.committed = NX.sum(mine, i => i.points) + NX.sum(issues.filter(i => sp.carried.includes(i.id)), i => i.points);
      if (sp.startedAt) L(sp.startedAt, 'deniz', `started ${sp.name}`);
      if (sp.completedAt) L(sp.completedAt, 'deniz', `completed ${sp.name}`);
    });
    projects.forEach(p => L(p.created, 'deniz', `created project ${p.name}`, p.id));

    const rule = (id, name, trigger, conditions, actions, enabled, runs, last) => ({ id, name, trigger, conditions, actions, enabled, runs, lastRun: last ? now - last * 36e5 : null, log: [], created: now - 40 * D.DAY });
    const rules = [
      rule('r1', 'Notify project manager on high-priority status change', { type: 'status', to: '' }, [{ field: 'priority', op: 'is', value: 'high' }], [{ type: 'notify', value: 'lead' }], true, 0, 0),
      rule('r2', 'Escalate critical bugs to the active sprint', { type: 'created' }, [{ field: 'type', op: 'is', value: 'bug' }, { field: 'priority', op: 'is', value: 'critical' }], [{ type: 'sprint', value: 'active' }, { type: 'notify', value: 'lead' }], true, 0, 0),
      rule('r3', 'Hand testing work to QA', { type: 'status', to: 'testing' }, [], [{ type: 'assign', value: 'ayse' }, { type: 'comment', value: 'Test aşamasına geçti, kontrol listesi üzerinden ilerleyelim.' }], false, 0, 0),
      rule('r4', 'Raise priority when a due date passes', { type: 'overdue' }, [{ field: 'priority', op: 'is', value: 'medium' }], [{ type: 'priority', value: 'high' }], false, 0, 0),
      rule('r5', 'Label data quality bugs', { type: 'created' }, [{ field: 'project', op: 'is', value: 'mdm' }, { field: 'type', op: 'is', value: 'bug' }], [{ type: 'label', value: 'veri-kalitesi' }], true, 0, 0)
    ];

    /* Notifications for every member come from comments and assignments already in the data */
    const notifs = [];
    issues.filter(i => i.type !== 'epic').forEach(i => {
      const w = new Set([i.assignee, projects.find(p => p.id === i.project).lead]);
      i.comments.forEach(c => w.forEach(u => u !== c.by && c.at > now - 12 * D.DAY && notifs.push({ id: 'n' + c.id + u, user: u, type: 'comment', issue: i.id, by: c.by, text: 'commented', at: c.at, read: c.at < now - 3 * D.DAY })));
      i.history.forEach(h => h.field === 'assignee' && h.to !== h.by && h.at > now - 14 * D.DAY && notifs.push({ id: 'n' + h.id, user: h.to, type: 'assigned', issue: i.id, by: h.by, text: 'assigned this to you', at: h.at, read: h.at < now - 4 * D.DAY }));
    });
    notifs.sort((a, b) => b.at - a.at);

    return {
      version: 1, me: 'deniz', seq: n, users, projects, sprints, issues, rules, notifs, log,
      labels: ['otomasyon', 'raporlama', 'entegrasyon', 'veri-kalitesi', 'mobil', 'performans', 'SAP', 'KPI', 'saha', 'güvenlik'],
      settings: { workspace: 'Operasyon Merkezi', theme: 'light', density: 'comfortable', wip: { progress: 6, review: 4, testing: 4 }, sprintDays: 14, notify: { assigned: true, comment: true, status: true, automation: true } }
    };
  };
})();
