import { ItemEditor } from "@/components/admin-editor";
import { adminText } from "@/components/admin-text";
import { one, PageHeader } from "@/components/ui";
import { KINDS } from "@/content/schema";
import { itemChoices } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { KIND_NAMES } from "@/lib/i18n";
import type { PageProps } from "@/lib/page";

export default async function NewItem({ params, searchParams }: PageProps) {
  const { locale } = await params;
  await requireAdmin(locale);
  const a = adminText(locale), asked = one((await searchParams).kind), kind = KINDS.find((k) => k === asked) ?? "TERM", title = `${a("addNew")}: ${KIND_NAMES[kind][locale]}`;
  return <><PageHeader locale={locale} crumbs={[[a("title"), "admin"], [title]]} title={title} /><ItemEditor key={kind} kind={kind} locale={locale} initial={{ published: false }} version={null} versions={[]} {...await itemChoices(locale, kind)} /></>;
}
