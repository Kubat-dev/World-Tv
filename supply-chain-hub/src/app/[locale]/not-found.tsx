"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { t } from "@/lib/i18n";
import type { Locale } from "@/lib/text";

export default function NotFound() {
  const locale: Locale = useParams().locale === "en" ? "en" : "tr";
  return <div className="py-16 text-center"><h1 className="text-2xl font-semibold">{t(locale, "notFound")}</h1><p className="mt-2 text-soft">{t(locale, "notFoundText")}</p><Link className="btn btn-main mt-6" href={`/${locale}`}>{t(locale, "backHome")}</Link></div>;
}
