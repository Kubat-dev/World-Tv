import { notFound } from "next/navigation";
import { RecordEditor } from "@/components/admin-editor";
import { adminText } from "@/components/admin-text";
import { CATEGORY_ICONS, PageHeader } from "@/components/ui";
import { CATEGORY_FIELDS } from "@/content/fields";
import { deleteCategoryAction, saveCategoryAction } from "@/lib/admin";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { PageProps } from "@/lib/page";

export default async function EditCategory({ params }: PageProps<{ id: string }>) {
  const { locale, id } = await params;
  await requireAdmin(locale);
  const a = adminText(locale), isNew = id === "new", c = isNew ? null : await db.category.findUnique({ where: { id }, include: { subcategories: { orderBy: { position: "asc" } }, _count: { select: { items: true } } } });
  if (!isNew && !c) notFound();
  const initial = c ? { id: c.id, name: { en: c.nameEn, tr: c.nameTr }, description: { en: c.descriptionEn, tr: c.descriptionTr }, icon: c.icon, subs: c.subcategories.map((s) => ({ id: s.id, name: { en: s.nameEn, tr: s.nameTr } })) } : {};
  const title = c ? (locale === "tr" ? c.nameTr : c.nameEn) : a("addNew");
  return <><PageHeader locale={locale} crumbs={[[a("title"), "admin"], [a("categories"), "admin/categories"], [title]]} title={title} /><RecordEditor fields={CATEGORY_FIELDS} initial={initial} isNew={isNew} locale={locale} choices={{ icon: CATEGORY_ICONS.map((i) => [i, i]) }} save={saveCategoryAction} remove={deleteCategoryAction} back={`/${locale}/admin/categories`} inUse={c?._count.items ?? 0} /></>;
}
