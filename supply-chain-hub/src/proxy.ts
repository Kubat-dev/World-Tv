import { type NextRequest, NextResponse } from "next/server";
import { LOCALES } from "./lib/text";

/** Adds the language to addresses that lack one: saved choice, then browser language, then Turkish. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return NextResponse.next();
  const saved = request.cookies.get("locale")?.value;
  const accepted = request.headers.get("accept-language") ?? "";
  const locale = LOCALES.find((l) => l === saved) ?? (/^en\b/i.test(accepted) ? "en" : "tr");
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}
export const config = { matcher: ["/((?!api/|_next/|.*\\.).*)"] };
