import Link from "next/link";
import { adminText } from "@/components/admin-text";
import { PageHeader } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { PageProps } from "@/lib/page";

export default async function AdminCategories({ params }: PageProps) {
  const { locale } = await params;
  await requireAdmin(locale);
  const a = adminText(locale), rows = await db.category.findMany({ orderBy: { position: "asc" }, include: { _count: { select: { items: true } } } });
  return <><PageHeader locale={locale} crumbs={[[a("title"), "admin"], [a("categories")]]} title={a("categories")}><Link className="btn btn-main" href={`/${locale}/admin/categories/new`}>{a("addNew")}</Link></PageHeader>
    <ul className="card divide-y">{rows.map((c) => <li key={c.id} className="flex justify-between gap-4 px-4 py-2.5"><Link className="link" href={`/${locale}/admin/categories/${c.id}`}>{locale === "tr" ? c.nameTr : c.nameEn}</Link><span className="text-sm text-soft">{c._count.items} {a("entries")}</span></li>)}</ul></>;
}
