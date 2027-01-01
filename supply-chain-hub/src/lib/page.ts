import type { Metadata } from "next";
import { type Key, t } from "./i18n";
import type { Locale } from "./text";

export interface PageProps<P = object> { params: Promise<{ locale: Locale } & P>; searchParams: Promise<Record<string, string | string[] | undefined>> }
export const titled = (key: Key) => async ({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> => ({ title: t((await params).locale, key) });
