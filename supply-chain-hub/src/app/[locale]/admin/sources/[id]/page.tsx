import { notFound } from "next/navigation";
import { RecordEditor } from "@/components/admin-editor";
import { adminText } from "@/components/admin-text";
import { PageHeader } from "@/components/ui";
import { SOURCE_FIELDS } from "@/content/fields";
import { deleteSourceAction, saveSourceAction } from "@/lib/admin";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { PageProps } from "@/lib/page";

export default async function EditSource({ params }: PageProps<{ id: string }>) {
  const { locale, id } = await params;
  await requireAdmin(locale);
  const a = adminText(locale), isNew = id === "new", s = isNew ? null : await db.source.findUnique({ where: { id }, include: { _count: { select: { citations: true } } } });
  if (!isNew && !s) notFound();
  const initial = s ? { id: s.id, title: s.title, publisher: s.publisher, url: s.url, published: s.published ?? "", kind: s.kind, supports: { en: s.supportsEn, tr: s.supportsTr } } : {};
  const title = s?.title ?? a("addNew");
  return <><PageHeader locale={locale} crumbs={[[a("title"), "admin"], [a("sources"), "admin/sources"], [title]]} title={title} /><RecordEditor fields={SOURCE_FIELDS} initial={initial} isNew={isNew} locale={locale} choices={{}} save={saveSourceAction} remove={deleteSourceAction} back={`/${locale}/admin/sources`} inUse={s?._count.citations ?? 0} /></>;
}
