import Link from "next/link";
import { adminText } from "@/components/admin-text";
import { one, PageHeader, Pagination, Select, StatusBadge, withParams } from "@/components/ui";
import { KINDS } from "@/content/schema";
import type { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, KIND_NAMES, STATUS_NAMES } from "@/lib/i18n";
import type { PageProps } from "@/lib/page";

const SIZE = 50;
export default async function AdminList({ params, searchParams }: PageProps) {
  const { locale } = await params, s = await searchParams;
  await requireAdmin(locale);
  const a = adminText(locale), base = `/${locale}/admin`, q = one(s.q)?.trim().slice(0, 100), kind = KINDS.find((k) => k === one(s.kind));
  const status = (["DRAFT", "SOURCE_PENDING", "VERIFIED"] as const).find((x) => x === one(s.status)), state = (["PUBLISHED", "DRAFT"] as const).find((x) => x === one(s.state));
  const like = { contains: q, mode: "insensitive" as const };
  const where: Prisma.KnowledgeItemWhereInput = { kind, verification: status, publishState: state, ...(q && { OR: [{ nameEn: like }, { nameTr: like }, { slug: like }, { abbreviation: like }] }) };
  const total = await db.knowledgeItem.count({ where }), pages = Math.max(1, Math.ceil(total / SIZE)), page = Math.min(pages, Math.max(1, Math.floor(Number(one(s.page))) || 1));
  const rows = await db.knowledgeItem.findMany({ where, orderBy: [{ updatedAt: "desc" }, { nameEn: "asc" }], skip: (page - 1) * SIZE, take: SIZE });
  return (
    <>
      <PageHeader locale={locale} crumbs={[[a("title")]]} title={a("content")} intro={`${total} ${a("entries")}`} />
      <p className="mb-4 flex flex-wrap items-center gap-2"><span className="text-sm text-soft">{a("addNew")}:</span>{KINDS.map((k) => <Link key={k} className="btn" href={`${base}/items/new?kind=${k}`}>{KIND_NAMES[k][locale]}</Link>)}</p>
      <form className="card mb-4 flex flex-wrap items-end gap-3 p-4"><label className="flex-1 basis-48"><span className="label">{a("name")}</span><input name="q" className="field" defaultValue={q} /></label>
        <Select name="kind" label={a("kind")} value={kind} all={a("all")} options={KINDS.map((k) => [k, KIND_NAMES[k][locale]])} /><Select name="status" label={a("status")} value={status} all={a("all")} options={Object.entries(STATUS_NAMES).map(([k, n]) => [k, n[locale]])} />
        <Select name="state" label={a("publication")} value={state} all={a("all")} options={[["PUBLISHED", a("published")], ["DRAFT", a("unpublished")]]} /><button className="btn btn-main">{a("filter")}</button></form>
      <div className="card overflow-x-auto"><table className="w-full min-w-[44rem] text-left text-sm"><thead><tr className="border-b bg-sunken">{(["name", "kind", "status", "publication", "updated"] as const).map((h) => <th key={h} className="px-4 py-2.5 font-medium">{a(h)}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id} className="border-b last:border-0"><td className="px-4 py-2"><Link className="link" href={`${base}/items/${r.slug}`}>{r.nameEn}</Link><span className="block text-soft">{r.nameTr}</span></td><td className="px-4 py-2">{KIND_NAMES[r.kind][locale]}</td><td className="px-4 py-2"><StatusBadge status={r.verification} locale={locale} /></td><td className="px-4 py-2">{a(r.publishState === "PUBLISHED" ? "published" : "unpublished")}</td><td className="px-4 py-2 text-soft">{formatDate(locale, r.updatedAt)}</td></tr>)}</tbody></table></div>
      <Pagination page={page} pages={pages} locale={locale} link={(p) => withParams(base, { q, kind, status, state, page: p })} />
    </>
  );
}
