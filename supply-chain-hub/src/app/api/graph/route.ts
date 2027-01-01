import { graph } from "@/lib/items";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const data = await graph((params.get("focus") ?? "").slice(0, 120), params.get("depth") === "2" ? 2 : 1);
  return data ? Response.json(data) : Response.json({ error: "not found" }, { status: 404 });
}
