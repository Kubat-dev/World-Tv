/** Interface texts. Content itself lives in the database; these are only labels. */
import type { ItemKind, RelationType, Verification } from "../generated/prisma/enums";
import type { L, Locale } from "./text";

const pairs = {
  slogan: ["Understand the Terms. Master the Processes. Achieve Excellence.", "Tedarik Zincirinin Evrensel Dilini Keşfedin."],
  tagline: ["The Language of Supply Chain Excellence", "The Language of Supply Chain Excellence"],
  home: ["Dashboard", "Ana sayfa"], categories: ["Categories", "Kategoriler"], terms: ["Terms", "Terimler"],
  processes: ["Process Academy", "Süreç Akademisi"], kpis: ["KPIs & Formulas", "KPI ve Formüller"],
  excellence: ["Operational Excellence", "Operasyonel Mükemmellik"], equipment: ["Equipment Library", "Ekipman Kütüphanesi"],
  compare: ["Comparisons", "Karşılaştırmalar"], graph: ["Knowledge Graph", "Bilgi Haritası"], learn: ["Learning Center", "Eğitim Merkezi"],
  daily: ["Daily Knowledge", "Günün Bilgisi"], standards: ["Standards & Sources", "Standartlar ve Kaynaklar"],
  favorites: ["Favorites", "Favoriler"], admin: ["Admin", "Yönetim"], search: ["Search", "Ara"],
  navLearn: ["Learn", "Öğren"], navUnderstand: ["Understand", "Kavra"], navApply: ["Apply", "Uygula"],
  menu: ["Menu", "Menü"], close: ["Close", "Kapat"], theme: ["Change colour theme", "Renk temasını değiştir"],
  skip: ["Skip to content", "İçeriğe geç"], language: ["Türkçe", "English"],
  searchPlaceholder: ["Search a term, abbreviation or description", "Terim, kısaltma ya da açıklama ara"],
  searchExamples: ["Try: RT, warehouse equipment, otif", "Örnek: RT, dar koridor istifleme aracı, otif"],
  recentSearches: ["Recent searches", "Son aramalar"], popularSearches: ["Popular searches", "Popüler aramalar"],
  noResults: ["Nothing found for", "Sonuç bulunamadı:"], noResultsHelp: ["Check the spelling or try a shorter or more general word.", "Yazımı kontrol edin ya da daha kısa, daha genel bir sözcük deneyin."],
  allResults: ["Show all results", "Tüm sonuçları göster"], results: ["results", "sonuç"], clear: ["Clear", "Temizle"],
  relatedSuggestions: ["Related to your first result", "İlk sonuçla ilişkili"],
  abbrMeanings: ["This abbreviation has different meanings", "Bu kısaltmanın farklı anlamları var"],
  direction: ["Good direction", "İstenen yön"], contentType: ["Content type", "İçerik türü"], allKinds: ["Everything", "Tümü"], allCategories: ["All categories", "Tüm kategoriler"], allSubs: ["All subcategories", "Tüm alt kategoriler"],
  allIndustries: ["All industries", "Tüm sektörler"], allStatuses: ["Any status", "Tüm durumlar"], allGroups: ["All groups", "Tüm gruplar"],
  category: ["Category", "Kategori"], subcategory: ["Subcategory", "Alt kategori"], industry: ["Industry", "Sektör"], industries: ["Industries", "Kullanıldığı sektörler"],
  status: ["Content status", "İçerik durumu"], sort: ["Sort", "Sırala"], sortName: ["A to Z", "A'dan Z'ye"], sortNew: ["Newest", "En yeni"], sortViews: ["Most viewed", "En çok görüntülenen"],
  apply: ["Apply", "Uygula"], reset: ["Reset filters", "Filtreleri sıfırla"], previous: ["Previous", "Önceki"], next: ["Next", "Sonraki"], page: ["Page", "Sayfa"],
  nothingHere: ["No entry matches these filters.", "Bu filtrelere uyan kayıt yok."],
  dayTerm: ["Term of the day", "Günün terimi"], dayKpi: ["KPI of the day", "Günün KPI'ı"], dayConcept: ["Operational concept of the day", "Günün operasyon kavramı"],
  dayMethod: ["Improvement method of the day", "Günün iyileştirme yöntemi"], dayEquipment: ["Equipment of the day", "Günün ekipmanı"], daySector: ["Sector of the day", "Günün sektörü"],
  popularTerms: ["Popular terms", "Popüler terimler"], popularNote: ["Ranked by views, then by number of links.", "Görüntülenmeye, eşitlikte bağlantı sayısına göre."],
  newTerms: ["Newly added", "Yeni eklenenler"], recentlyViewed: ["Recently viewed", "Son görüntülenenler"],
  recentEmpty: ["Pages you open will appear here.", "Açtığınız sayfalar burada görünür."],
  featuredProcesses: ["Key processes", "Öne çıkan süreçler"], opexTools: ["Improvement tools", "Operasyonel mükemmellik araçları"], discover: ["Explore by category", "Kategorileri keşfet"],
  seeAll: ["See all", "Tümünü gör"], more: ["more", "tane daha"], open: ["Open", "Aç"], startLearning: ["Start learning", "Öğrenmeye başla"], openGraph: ["Open the map", "Haritayı aç"],
  graphTeaser: ["See how terms, processes, KPIs and equipment connect.", "Terim, süreç, KPI ve ekipmanların nasıl bağlandığını görün."],
  learnTeaser: ["Programmes with lessons, flashcards and explained quizzes.", "Ders, hafıza kartı ve açıklamalı testlerden oluşan eğitim programları."],
  definition: ["Definition", "Detaylı tanım"], operation: ["In daily operations", "Operasyonel açıklama"], principle: ["How it works", "Çalışma prensibi"],
  purpose: ["Purpose and benefit", "Kullanım amacı ve faydası"], usage: ["Where it is used", "Kullanım alanları"], example: ["Real-life example", "Gerçek hayat örneği"],
  pros: ["Advantages", "Avantajlar"], cons: ["Disadvantages", "Dezavantajlar"], sentence: ["Example sentence", "Örnek cümle"], translation: ["Turkish", "Türkçesi"],
  turkishName: ["Turkish equivalent", "Türkçe karşılığı"], abbreviation: ["Abbreviation", "Kısaltma"], noAbbr: ["No common abbreviation", "Yaygın kısaltması yok"],
  synonyms: ["Synonyms", "Eş anlamlılar"], noSynonyms: ["None recorded", "Kayıtlı eş anlamlı yok"],
  confusedWith: ["Often confused with", "Karıştırılan terimler"], noConfused: ["No common mix-up recorded.", "Kayıtlı bir karışıklık yok."],
  relatedTerms: ["Related terms", "İlişkili terimler"], relatedProcesses: ["Related processes", "İlişkili süreçler"], relatedEquipment: ["Related equipment", "İlişkili ekipman"],
  relatedKpis: ["Related KPIs and formulas", "İlişkili KPI ve formüller"], relatedMethods: ["Related methods", "İlişkili yöntemler"], relatedCompare: ["Comparisons", "Karşılaştırmalar"], relatedCourses: ["Learn more in", "Bu eğitimlerde geçer"],
  indirect: ["through linked concepts", "bağlantılı kavramlar üzerinden"], noneYet: ["No link recorded yet.", "Henüz kayıtlı bağlantı yok."],
  sources: ["Sources", "Kaynaklar"], sourcesPending: ["To be compared with this text. Not checked yet.", "Bu metinle karşılaştırılacak. Henüz kontrol edilmedi."],
  sourcesChecked: ["This text was compared with these sources.", "Metin bu kaynaklarla karşılaştırıldı."], noSources: ["No source assigned yet.", "Henüz kaynak atanmadı."],
  updated: ["Last updated", "Son güncelleme"], version: ["Version", "Sürüm"], addFavorite: ["Add to favorites", "Favorilere ekle"], removeFavorite: ["Remove from favorites", "Favorilerden çıkar"],
  favoritesEmpty: ["You have no favorites yet. Use the star on any page to keep it here.", "Henüz favoriniz yok. Herhangi bir sayfadaki yıldızla buraya ekleyebilirsiniz."],
  storedHere: ["Stored only in this browser.", "Yalnızca bu tarayıcıda saklanır."], showInGraph: ["Show in the map", "Haritada göster"],
  quickFacts: ["Quick facts", "Kısa bilgiler"], safety: ["Safety", "Güvenlik"], specs: ["Characteristics", "Özellikler"],
  specsNote: ["General guidance. Real values vary by manufacturer and model, so check the data sheet.", "Genel bilgidir. Gerçek değerler üreticiye ve modele göre değişir; ürün belgesini kontrol edin."],
  schematic: ["Schematic drawing, not to scale", "Şematik çizim, ölçekli değildir"],
  calculator: ["Calculator", "Hesaplayıcı"], formula: ["Formula", "Formül"], result: ["Result", "Sonuç"], target: ["Your target", "Hedefiniz"],
  targetNote: ["The preset target is only an example, not an industry benchmark. Set your own.", "Hazır hedef yalnızca örnektir, sektör ortalaması değildir. Kendi hedefinizi girin."],
  noResult: ["No result. Check for a zero in the divisor or an empty field.", "Sonuç yok. Bölende sıfır ya da boş alan olmadığını kontrol edin."], enterNumber: ["Enter a number.", "Bir sayı girin."], notNegative: ["Use zero or a positive number.", "Sıfır ya da pozitif sayı girin."],
  interpretation: ["Interpretation", "Yorum"], howToRead: ["How to read it", "Nasıl okunur"], howToImprove: ["How to improve it", "Nasıl iyileştirilir"], exampleValues: ["Example values", "Örnek değerlere dön"],
  onTarget: ["On target", "Hedefte"], offTarget: ["Off target", "Hedefin dışında"], noTarget: ["Enter a target to get an assessment.", "Değerlendirme için hedef girin."],
  sensitivity: ["What if one input changes?", "Tek bir girdi değişirse?"], vary: ["Input to vary", "Değişen girdi"], chartTable: ["Chart values as a table", "Grafik değerlerini tablo olarak göster"], current: ["Current", "Şu an"],
  higherBetter: ["Higher is better", "Yüksek olması iyidir"], lowerBetter: ["Lower is better", "Düşük olması iyidir"], targetBetter: ["Close to target is best", "Hedefe yakın olması iyidir"],
  measures: ["What it measures", "Neyi ölçer"], unit: ["Unit", "Birim"], group: ["Group", "Grup"], copied: ["Inputs are kept in the page address.", "Girdiler sayfa adresinde saklanır."],
  owner: ["Process owner", "Süreç sorumlusu"], inputs: ["Inputs", "Girdiler"], outputs: ["Outputs", "Çıktılar"], steps: ["Process flow", "Süreç akışı"], stepHelp: ["Select a step to see what happens there.", "Ayrıntı için bir adım seçin."], step: ["Step", "Adım"],
  systems: ["Systems used", "Kullanılan sistemler"], controls: ["Control points", "Kontrol noktaları"], risks: ["Risks", "Riskler"], opportunities: ["Improvement opportunities", "İyileştirme fırsatları"], scenario: ["Scenario", "Örnek senaryo"], termPage: ["Open term page", "Terim sayfasını aç"],
  history: ["Background", "Tarihçe"], principles: ["Core principles", "Temel prensipler"], howToApply: ["How to apply it", "Nasıl uygulanır"], limits: ["Limits", "Sınırlamalar"], tools: ["Tools", "Kullanılan araçlar"], outcomes: ["Measurable results", "Ölçülebilir sonuçlar"],
  oeeLink: ["Calculate OEE", "OEE hesapla"],
  keyDifference: ["Key difference", "Temel fark"], aspect: ["Aspect", "Ölçüt"], whenToUse: ["When to use which", "Ne zaman hangisi"], freeCompare: ["Compare any two entries", "İstediğiniz iki kaydı karşılaştırın"],
  freeCompareNote: ["Shown side by side from their own pages. Nobody has written a dedicated comparison for this pair yet.", "Kendi sayfalarındaki bilgiler yan yana gösterilir. Bu ikili için henüz özel bir karşılaştırma yazılmadı."],
  readyCompare: ["A written comparison exists for this pair", "Bu ikili için hazır karşılaştırma var"], first: ["First", "Birinci"], second: ["Second", "İkinci"], choose: ["Search and choose", "Arayıp seçin"],
  compareEquipment: ["Compare equipment", "Ekipman karşılaştır"], compareSelected: ["Compare selected", "Seçilenleri karşılaştır"], pickTwo: ["Select two to four items.", "İki ile dört arasında ekipman seçin."], addToCompare: ["Compare", "Karşılaştır"],
  graphHelp: ["Drag to move, scroll or use the buttons to zoom. Select a node to see its links.", "Sürükleyerek gezinin, tekerlekle ya da düğmelerle yakınlaştırın. Bağlantıları görmek için bir düğüm seçin."],
  center: ["Centre on this", "Merkeze al"], zoomIn: ["Zoom in", "Yakınlaştır"], zoomOut: ["Zoom out", "Uzaklaştır"], fit: ["Fit to view", "Ekrana sığdır"], depth: ["Distance", "Uzaklık"], linkType: ["Link type", "Bağlantı türü"], allLinks: ["All links", "Tüm bağlantılar"], links: ["Links", "Bağlantılar"], graphFail: ["The map could not be loaded.", "Harita yüklenemedi."], retry: ["Try again", "Yeniden dene"], loading: ["Loading", "Yükleniyor"], truncated: ["Only the closest entries are shown.", "Yalnızca en yakın kayıtlar gösteriliyor."],
  lessons: ["Lessons", "Dersler"], flashcards: ["Flashcards", "Hafıza kartları"], quiz: ["Quiz", "Test"], minutes: ["min", "dk"], progress: ["Progress", "İlerleme"], completed: ["Completed", "Tamamlandı"], bestScore: ["Best score", "En iyi puan"], attempts: ["Quiz history", "Test geçmişi"],
  markDone: ["Mark as read", "Okundu olarak işaretle"], done: ["Read", "Okundu"], reveal: ["Show the answer", "Cevabı göster"], hide: ["Show the term", "Terimi göster"], know: ["I know it", "Biliyorum"], repeat: ["Repeat later", "Tekrar sor"], cardsDone: ["You know all cards in this set.", "Bu destedeki tüm kartları biliyorsunuz."], again: ["Start again", "Baştan başla"],
  correct: ["Correct", "Doğru"], wrong: ["Not correct", "Yanlış"], check: ["Check answer", "Cevabı kontrol et"], nextQuestion: ["Next question", "Sonraki soru"], finish: ["See result", "Sonucu gör"], question: ["Question", "Soru"], yourResult: ["Your result", "Sonucunuz"], passMark: ["A programme is complete when all lessons are read and the quiz score is at least 80%.", "Tüm dersler okununca ve test puanı en az %80 olunca program tamamlanır."],
  dayNav: ["The selection changes every day and is the same for everyone.", "Seçim her gün değişir ve herkes için aynıdır."], today: ["Today", "Bugün"],
  standardVsPractice: ["Standard definition or company habit?", "Standart tanım mı, şirket kullanımı mı?"],
  standardVsPracticeText: ["Some terms are defined in published standards, for example GTIN by GS1 or quality management by ISO. Others, such as buffer stock or stock accuracy, are used differently from company to company. Where usage differs, the term page says so.", "Bazı terimler yayımlanmış standartlarda tanımlıdır; örneğin GTIN'i GS1, kalite yönetimini ISO tanımlar. Buffer stock ya da stock accuracy gibi diğerleri şirketten şirkete farklı kullanılır. Kullanım farklıysa terim sayfası bunu belirtir."],
  organizations: ["Organizations", "Kuruluşlar"], publisher: ["Publisher", "Yayıncı"], published: ["Published", "Yayın tarihi"], supports: ["Supports", "Desteklediği bilgi"], citedBy: ["Cited by", "Atıf yapan kayıt"], notDated: ["not recorded", "kaydedilmedi"],
  statusTitle: ["Where the content stands", "İçeriğin durumu"], statusText: ["Every text is written in full, but it counts as verified only after someone has compared it with a cited source.", "Metinler eksiksiz yazılmıştır; ancak biri, atıf yapılan kaynakla karşılaştırmadan doğrulanmış sayılmaz."],
  notFound: ["This page does not exist", "Bu sayfa bulunamadı"], notFoundText: ["The entry may have been renamed or is not published.", "Kaydın adı değişmiş ya da yayından kaldırılmış olabilir."], errorTitle: ["Something went wrong", "Bir sorun oluştu"], errorText: ["The page could not be loaded. Try again in a moment.", "Sayfa yüklenemedi. Biraz sonra yeniden deneyin."], backHome: ["Back to the dashboard", "Ana sayfaya dön"],
  entries: ["entries", "kayıt"], remove: ["Remove", "Kaldır"], example2: ["Example", "Örnek"],
} as const satisfies Record<string, readonly [string, string]>;

export type Key = keyof typeof pairs;
export const t = (locale: Locale, key: Key): string => pairs[key][locale === "en" ? 0 : 1];
export const translator = (locale: Locale) => (key: Key) => t(locale, key);
export const pick = (locale: Locale, value: L): string => value[locale];

type Names<K extends string> = Record<K, L>;
const names = <K extends string>(v: Record<K, readonly [string, string]>) =>
  Object.fromEntries(Object.entries<readonly [string, string]>(v).map(([k, [en, tr]]) => [k, { en, tr }])) as Names<K>;

export const KIND_NAMES = names<ItemKind>({
  TERM: ["Term", "Terim"], KPI: ["KPI", "KPI"], PROCESS: ["Process", "Süreç"], METHOD: ["Method", "Yöntem"], COMPARISON: ["Comparison", "Karşılaştırma"], COURSE: ["Programme", "Eğitim"],
});
export const STATUS_NAMES = names<Verification>({ DRAFT: ["Draft", "Taslak"], SOURCE_PENDING: ["Source pending", "Kaynak bekliyor"], VERIFIED: ["Verified", "Doğrulanmış"] });
/** Read from the link's start and from its end. */
export const RELATION_NAMES: Record<RelationType, { out: L; in: L }> = {
  RELATED_TO: { out: { en: "Related to", tr: "İlişkili" }, in: { en: "Related to", tr: "İlişkili" } },
  PART_OF: { out: { en: "Part of", tr: "Parçası olduğu" }, in: { en: "Includes", tr: "Kapsadığı" } },
  USED_IN: { out: { en: "Used in", tr: "Kullanıldığı yer" }, in: { en: "Uses", tr: "İçinde kullanılan" } },
  MEASURED_BY: { out: { en: "Measured by", tr: "Ölçüldüğü KPI" }, in: { en: "Measures", tr: "Ölçtüğü" } },
  DEPENDS_ON: { out: { en: "Depends on", tr: "Bağlı olduğu" }, in: { en: "Needed for", tr: "Buna bağlı olan" } },
  SIMILAR_TO: { out: { en: "Similar to", tr: "Benzeri" }, in: { en: "Similar to", tr: "Benzeri" } },
  OPPOSITE_OF: { out: { en: "Opposite of", tr: "Karşıtı" }, in: { en: "Opposite of", tr: "Karşıtı" } },
  PROCESS_STEP: { out: { en: "Has step", tr: "Adımı" }, in: { en: "Step of", tr: "Adımı olduğu süreç" } },
  EQUIPMENT_USED_IN: { out: { en: "Equipment used in", tr: "Ekipman olarak kullanıldığı" }, in: { en: "Equipment", tr: "Kullanılan ekipman" } },
  CONFUSED_WITH: { out: { en: "Confused with", tr: "Karıştırılan" }, in: { en: "Confused with", tr: "Karıştırılan" } },
};
export const INDUSTRY_NAMES: Record<string, L> = names({
  retail: ["Retail", "Perakende"], grocery: ["Grocery", "Market zinciri"], fmcg: ["FMCG", "Hızlı tüketim"], ecommerce: ["E-commerce", "E-ticaret"], "3pl": ["Logistics providers (3PL)", "Lojistik hizmeti (3PL)"],
  manufacturing: ["Manufacturing", "Üretim"], automotive: ["Automotive", "Otomotiv"], pharma: ["Pharma", "İlaç"], food: ["Food", "Gıda"], "cold-chain": ["Cold chain", "Soğuk zincir"], fashion: ["Fashion", "Moda"],
  chemicals: ["Chemicals", "Kimya"], electronics: ["Electronics", "Elektronik"], construction: ["Construction", "İnşaat"], aviation: ["Aviation", "Havacılık"], maritime: ["Maritime", "Denizcilik"], "cross-industry": ["All industries", "Tüm sektörler"],
});
export const KPI_GROUP_NAMES: Record<string, L> = names({
  warehouse: ["Warehouse", "Depo"], inventory: ["Inventory", "Stok"], transportation: ["Transportation", "Taşıma"], retail: ["Retail", "Perakende"], procurement: ["Procurement", "Satın alma"], "supply-chain": ["Supply chain", "Tedarik zinciri"],
  opex: ["Operational excellence", "Operasyonel mükemmellik"], financial: ["Financial", "Finans"], quality: ["Quality", "Kalite"], workforce: ["Workforce", "İş gücü"],
});
export const EQUIPMENT_GROUP_NAMES: Record<string, L> = names({
  forklift: ["Forklifts", "Forkliftler"], pallet: ["Pallet equipment", "Palet ekipmanları"], picking: ["Order picking", "Sipariş toplama ekipmanları"], storage: ["Storage systems", "Depolama sistemleri"], conveyor: ["Conveyors", "Konveyör sistemleri"],
  automated: ["Automated systems", "Otomatik sistemler"], robotic: ["Robotics", "Robotik sistemler"], dock: ["Dock equipment", "Rampa ekipmanları"], loading: ["Loading equipment", "Yükleme ekipmanları"], technology: ["Warehouse technology", "Depo teknolojileri"],
});
export const SPEC_NAMES: Record<string, L> = names({
  purpose: ["Purpose", "Kullanım amacı"], aisle: ["Aisle width", "Koridor genişliği"], capacity: ["Load capacity", "Taşıma kapasitesi"], height: ["Lift height", "Kaldırma yüksekliği"], maneuver: ["Manoeuvrability", "Manevra kabiliyeti"],
  space: ["Floor area", "Kullanım alanı"], efficiency: ["Operational efficiency", "Operasyonel verimlilik"], cost: ["Cost level", "Maliyet seviyesi"], suits: ["Suitable warehouse", "Uygun depo tipi"],
});
export const LEVEL_NAMES: Record<string, L> = names({ beginner: ["Beginner", "Başlangıç"], intermediate: ["Intermediate", "Orta"], advanced: ["Advanced", "İleri"], expert: ["Expert", "Uzman"] });
export const UNIT_NAMES: Record<string, L> = names({
  "%": ["%", "%"], count: ["units", "adet"], money: ["in your currency", "para birimi"], ratio: ["ratio", "oran"], days: ["days", "gün"], hours: ["hours", "saat"], minutes: ["minutes", "dakika"], seconds: ["seconds", "saniye"], "per-hour": ["per hour", "saatte"], kg: ["kg", "kg"], litres: ["litres", "litre"],
});

export const formatNumber = (locale: Locale, n: number, digits = 2) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(n);
export function formatUnit(locale: Locale, n: number, unit: string): string {
  const value = formatNumber(locale, n, Math.abs(n) < 1 ? 3 : 2);
  if (unit === "%") return locale === "tr" ? `%${value}` : `${value}%`;
  return ["money", "ratio", "count"].includes(unit) ? value : `${value} ${UNIT_NAMES[unit]?.[locale] ?? ""}`.trim();
}
export const formatDate = (locale: Locale, d: Date) => new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "Europe/Istanbul" }).format(d);

export const PATHS: Record<ItemKind, string> = { TERM: "terms", KPI: "kpis", PROCESS: "processes", METHOD: "excellence", COMPARISON: "compare", COURSE: "learn" };
export const href = (locale: Locale, item: { kind: ItemKind; slug: string }) => `/${locale}/${PATHS[item.kind]}/${item.slug}`;
