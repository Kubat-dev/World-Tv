import "@fontsource-variable/ibm-plex-sans";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/shell";
import { t } from "@/lib/i18n";
import { LOCALES, type Locale } from "@/lib/text";
import "../globals.css";

// Content can change at any time in the admin panel, so pages are rendered per request.
export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#10233b" };
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: { default: "Supply Chain Knowledge Hub", template: "%s | Supply Chain Knowledge Hub" }, description: t(locale === "en" ? "en" : "tr", "slogan") };
}

const THEME = `try{document.documentElement.dataset.theme=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch{}`;
export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!LOCALES.includes(locale as Locale)) notFound();
  return (
    <html lang={locale} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME }} /></head>
      <body><Shell locale={locale as Locale}>{children}</Shell></body>
    </html>
  );
}
