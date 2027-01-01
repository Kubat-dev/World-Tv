import type { Metadata } from "next";
import Link from "next/link";
import { adminText } from "@/components/admin-text";
import { logout } from "@/lib/admin";
import { isAdmin } from "@/lib/auth";
import type { Locale } from "@/lib/text";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
/** Only the menu. Access is checked by every page, because layouts do not re-run on navigation. */
export default async function AdminLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale, a = adminText(locale), base = `/${locale}/admin`;
  return <>{(await isAdmin()) && <nav aria-label={a("title")} className="mb-5 flex flex-wrap gap-2"><Link className="btn" href={base}>{a("content")}</Link><Link className="btn" href={`${base}/categories`}>{a("categories")}</Link><Link className="btn" href={`${base}/sources`}>{a("sources")}</Link><form action={logout.bind(null, locale)} className="ml-auto"><button className="btn">{a("logout")}</button></form></nav>}{children}</>;
}
