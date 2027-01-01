import { db } from "@/lib/db";

/** Counts one page visit. Sent by the browser once per session and entry. */
export async function POST(request: Request) {
  const slug = (await request.text()).slice(0, 120);
  await db.knowledgeItem.updateMany({ where: { slug, publishState: "PUBLISHED" }, data: { views: { increment: 1 } } });
  return new Response(null, { status: 204 });
}
