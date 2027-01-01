import { notFound } from "next/navigation";
import { ItemEditor, type Version } from "@/components/admin-editor";
import type { Values } from "@/components/admin-form";
import { adminText } from "@/components/admin-text";
import { PageHeader, StatusBadge } from "@/components/ui";
import { same } from "@/content/save";
import { itemChoices } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import type { PageProps } from "@/lib/page";

/** Top-level fields, and for the content one level deeper, that differ from the version before. */
function changes(now: Values, before: Values | undefined): string[] {
  if (!before) return [];
  const diff = (a: Values, b: Values, prefix = "") => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !same(a[k], b[k])).map((k) => prefix + k);
  return diff(now, before).flatMap((k) => (k === "detail" ? diff(now.detail as Values, before.detail as Values, "detail.") : k));
}

export default async function EditItem({ params }: PageProps<{ slug: string }>) {
  const { locale, slug } = await params;
  await requireAdmin(locale);
  const item = await db.knowledgeItem.findUnique({ where: { slug }, include: { versions: { orderBy: { version: "desc" }, take: 51 } } });
  if (!item) notFound();
  const a = adminText(locale), snapshot = (i: number) => item.versions[i]?.snapshot as Values | undefined;
  const versions: Version[] = item.versions.slice(0, 50).map((v, i) => ({ version: v.version, date: v.createdAt.toISOString(), note: v.note, snapshot: v.snapshot as Values, changed: changes(v.snapshot as Values, snapshot(i + 1)) }));
  return <><PageHeader locale={locale} crumbs={[[a("title"), "admin"], [item.nameEn]]} title={item.nameEn} intro={<StatusBadge status={item.verification} locale={locale} />} /><ItemEditor kind={item.kind} locale={locale} initial={snapshot(0)!} version={item.version} versions={versions} {...await itemChoices(locale, item.kind)} /></>;
}
