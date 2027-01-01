import Link from "next/link";
import { adminText } from "@/components/admin-text";
import { PageHeader } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { PageProps } from "@/lib/page";

export default async function AdminSources({ params }: PageProps) {
  const { locale } = await params;
  await requireAdmin(locale);
  const a = adminText(locale), rows = await db.source.findMany({ orderBy: { title: "asc" }, include: { _count: { select: { citations: true } } } });
  return <><PageHeader locale={locale} crumbs={[[a("title"), "admin"], [a("sources")]]} title={a("sources")}><Link className="btn btn-main" href={`/${locale}/admin/sources/new`}>{a("addNew")}</Link></PageHeader>
    <ul className="card divide-y">{rows.map((s) => <li key={s.id} className="flex justify-between gap-4 px-4 py-2.5"><span><Link className="link" href={`/${locale}/admin/sources/${s.id}`}>{s.title}</Link><span className="block text-sm text-soft">{s.publisher}</span></span><span className="shrink-0 text-sm text-soft">{s._count.citations} {a("entries")}</span></li>)}</ul></>;
}
