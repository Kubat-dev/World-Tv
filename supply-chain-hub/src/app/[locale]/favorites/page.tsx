import { FavoriteCards, RecentList } from "@/components/personal";
import { PageHeader, Section } from "@/components/ui";
import { translator } from "@/lib/i18n";
import { type PageProps, titled } from "@/lib/page";

export const generateMetadata = titled("favorites");
export default async function Favorites({ params }: PageProps) {
  const { locale } = await params, tr = translator(locale);
  return <><PageHeader locale={locale} crumbs={[[tr("favorites")]]} title={tr("favorites")} intro={tr("storedHere")} /><FavoriteCards locale={locale} /><div className="mt-8"><Section title={tr("recentlyViewed")}><div className="card p-4"><RecentList locale={locale} /></div></Section></div></>;
}
