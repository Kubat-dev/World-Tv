import { getCards } from "@/lib/items";

/** Cards for slugs kept in the reader's browser (favorites, recently viewed), in the order asked. */
export async function GET(request: Request) {
  const slugs = (new URL(request.url).searchParams.get("slugs") ?? "").split(",").filter(Boolean).slice(0, 200);
  const cards = await getCards(slugs);
  return Response.json(slugs.flatMap((s) => cards.get(s) ?? []));
}
