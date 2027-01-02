/** The single-file preview: built by scripts/preview.ts, with its data inside the file. */
import type { Locale } from "@/lib/text";
import { start } from "../app";

async function NoAdmin({ params }: { params: Promise<{ locale: Locale }> }) {
  return (await params).locale === "tr"
    ? <div className="card p-6"><h1 className="text-xl font-semibold">Yönetim paneli ön izlemede yok</h1><p className="mt-2 max-w-2xl text-soft">Kayıt ekleme ve düzenleme için sunucu ve veritabanı gerekir. Panel, sunucuya kurulan sürümde çalışır.</p></div>
    : <div className="card p-6"><h1 className="text-xl font-semibold">The admin panel is not in the preview</h1><p className="mt-2 max-w-2xl text-soft">Adding and editing entries needs a server and a database. The panel works in the version installed on a server.</p></div>;
}
navigator.sendBeacon = () => true;
start({ pages: { admin: { Page: NoAdmin } }, note: { tr: "Ön izleme: içerik ve hesaplayıcılar gerçek, yönetim paneli yok.", en: "Preview: content and calculators are real, without the admin panel." } });
