"use client";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { t } from "@/lib/i18n";
import type { Locale } from "@/lib/text";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  const locale: Locale = useParams().locale === "en" ? "en" : "tr";
  useEffect(() => console.error(error), [error]);
  return <div role="alert" className="py-16 text-center"><h1 className="text-2xl font-semibold">{t(locale, "errorTitle")}</h1><p className="mt-2 text-soft">{t(locale, "errorText")}</p><button className="btn btn-main mt-6" onClick={reset}>{t(locale, "retry")}</button></div>;
}
