import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

/** Name lookup for the link pickers. Unlike the public search it also finds drafts. */
export async function GET(request: Request) {
  if (!(await isAdmin())) return Response.json([], { status: 401 });
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 100);
  if (!q) return Response.json([]);
  const like = { contains: q, mode: "insensitive" as const };
  const rows = await db.knowledgeItem.findMany({ where: { OR: [{ nameEn: like }, { nameTr: like }, { slug: like }, { abbreviation: { equals: q, mode: "insensitive" } }] }, select: { slug: true, nameEn: true, kind: true }, orderBy: { nameEn: "asc" }, take: 10 });
  return Response.json(rows);
}
