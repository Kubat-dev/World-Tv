import type { Locale } from "@/lib/text";

const T = {
  title: ["Admin panel", "Yönetim paneli"], content: ["Content", "İçerik"], categories: ["Categories", "Kategoriler"], sources: ["Sources", "Kaynaklar"], logout: ["Sign out", "Çıkış yap"],
  password: ["Password", "Parola"], login: ["Sign in", "Giriş yap"], closed: ["The panel is closed. Set ADMIN_PASSWORD (8+ characters) and SESSION_SECRET (32+ characters) on the server.", "Panel kapalı. Sunucuda ADMIN_PASSWORD (en az 8 karakter) ve SESSION_SECRET (en az 32 karakter) tanımlayın."],
  wrong: ["The password is wrong.", "Parola yanlış."], wait: ["Too many attempts. Try again in 15 minutes.", "Çok fazla deneme yapıldı. 15 dakika sonra yeniden deneyin."],
  add: ["Add", "Ekle"], addNew: ["New", "Yeni"], edit: ["Edit", "Düzenle"], remove: ["Remove", "Çıkar"], up: ["Move up", "Yukarı taşı"], filter: ["Filter", "Süz"], name: ["Name", "Ad"], kind: ["Type", "Tür"], status: ["Status", "Durum"], publication: ["Publication", "Yayın"], updated: ["Updated", "Güncelleme"],
  published: ["Published", "Yayında"], unpublished: ["Not published", "Yayında değil"], all: ["All", "Tümü"], save: ["Save", "Kaydet"], publish: ["Save and publish", "Kaydet ve yayımla"], saveDraft: ["Save without publishing", "Yayımlamadan kaydet"], unpublish: ["Save and take offline", "Kaydet ve yayından kaldır"],
  note: ["Note about this change", "Değişiklik notu"], saved: ["Saved as version", "Kaydedildi, sürüm"], savedPlain: ["Saved.", "Kaydedildi."], unchanged: ["Nothing changed.", "Değişiklik yok."], view: ["View page", "Sayfayı gör"],
  delete: ["Delete", "Sil"], confirmDelete: ["Delete permanently?", "Kalıcı olarak silinsin mi?"], cancel: ["Cancel", "Vazgeç"], deleteNote: ["Links to it are removed from other entries. Its versions are deleted too.", "Diğer kayıtlardaki bağlantıları kaldırılır. Sürümleri de silinir."],
  versions: ["Versions", "Sürümler"], load: ["Load into the form", "Forma yükle"], loaded: ["Loaded. Nothing changes until you save.", "Yüklendi. Kaydetmeden hiçbir şey değişmez."], current: ["current", "güncel"], changed: ["Changed", "Değişen"], firstVersion: ["First version", "İlk sürüm"],
  fix: ["Fix these fields:", "Şu alanları düzeltin:"], required: ["This field is required.", "Bu alan gerekli."], taken: ["This address is already used.", "Bu adres kullanılıyor."], inUse: ["It is still used by entries. Move or change those first.", "Hâlâ kayıtlar tarafından kullanılıyor. Önce onları değiştirin."],
  stale: ["The text changed after this check. Compare it again and update the date and note, or remove the verification.", "Metin bu kontrolden sonra değişti. Yeniden karşılaştırıp tarih ve notu güncelleyin ya da doğrulamayı kaldırın."],
  conflict: ["Someone saved a newer version. Reload the page before editing.", "Daha yeni bir sürüm kaydedilmiş. Düzenlemeden önce sayfayı yenileyin."], gone: ["This entry no longer exists.", "Bu kayıt artık yok."], session: ["Your session ended. Sign in again in a new tab, then save.", "Oturumunuz kapandı. Yeni sekmede giriş yapıp yeniden kaydedin."], unexpected: ["Saving failed. Try again.", "Kaydedilemedi. Yeniden deneyin."],
  statusRule: ["Draft: parts are missing. Source pending: complete, not checked. Verified: compared with a cited source.", "Taslak: eksik bölüm var. Kaynak bekliyor: tam, kontrol edilmedi. Doğrulanmış: atanan kaynakla karşılaştırıldı."],
  missing: ["Missing parts", "Eksik bölümler"], searchEntry: ["Search entries", "Kayıt ara"], none: ["None", "Yok"], entries: ["entries", "kayıt"], unsaved: ["Unsaved changes", "Kaydedilmemiş değişiklik var"],
} as const satisfies Record<string, readonly [string, string]>;
export type AdminKey = keyof typeof T;
export const adminText = (locale: Locale) => (key: AdminKey) => T[key][locale === "tr" ? 1 : 0];

/** Our own codes get a full sentence, missing values one short one; the rest is the validator's message. */
export function explain(message: string, locale: Locale): string {
  if (message in T) return adminText(locale)(message as AdminKey);
  return /received undefined|>=1 characters|expected "English/.test(message) ? adminText(locale)("required") : message;
}
