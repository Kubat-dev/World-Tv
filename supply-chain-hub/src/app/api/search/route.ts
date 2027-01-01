import { KINDS } from "@/content/schema";
import { popularSearches } from "@/lib/items";
import { abbreviationSenses, search } from "@/lib/search";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = (params.get("q") ?? "").slice(0, 100);
  if (!q.trim()) return Response.json({ hits: [], senses: [], popular: await popularSearches() });
  const kind = KINDS.find((k) => k === params.get("kind"));
  const [{ hits }, senses] = await Promise.all([search(q, { kind, limit: 7 }), abbreviationSenses(q)]);
  return Response.json({ hits, senses, popular: [] });
}
