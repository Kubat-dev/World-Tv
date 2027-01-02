/** The two queries written in SQL, done over the rows in memory. Everything else is the site's own code. */
import { type GraphData, getCards, getLinks, type Link } from "../../lib/items";
import type { RelationType } from "../../generated/prisma/enums";
import { by, DATA } from "./db";

export * from "../../lib/items";

const item = (id: string) => by("knowledgeItem", "id", id)[0]!;
const around = (id: string): string[] => [...by("relation", "fromId", id).map((r) => r.toId), ...by("relation", "toId", id).map((r) => r.fromId)];
const byCount = (a: [string, number], b: [string, number]) => b[1] - a[1] || (item(a[0]).slug < item(b[0]).slug ? -1 : 1);

export async function getIndirect(id: string, what: "PROCESS" | "KPI" | "EQUIPMENT", limit = 3): Promise<Link[]> {
  const found = new Map<string, number>();
  for (const via of new Set(around(id))) {
    if (item(via).kind === "COURSE") continue;
    for (const far of new Set(around(via))) {
      if (far === id || (what === "EQUIPMENT" ? !by("equipmentDetail", "itemId", far).length : item(far).kind !== what)) continue;
      found.set(far, (found.get(far) ?? 0) + 1);
    }
  }
  return [...found].sort(byCount).slice(0, limit).map(([far]) => {
    const kpi = by("kpiDetail", "itemId", far)[0];
    return { ...(item(far) as Link), type: "RELATED_TO", direction: "out", group: by("equipmentDetail", "itemId", far)[0]?.group ?? null, expression: kpi?.expression ?? null, unit: kpi?.unit ?? null };
  });
}

export async function graph(focus: string, depth: number, max = 90): Promise<GraphData | null> {
  const start = by("knowledgeItem", "slug", focus)[0];
  if (!start) return null;
  const level = new Map<string, number>([[start.id, 0]]), seen = new Map<string, number>();
  let edge: string[] = [start.id];
  for (let d = 1; d <= depth; d++) {
    const next: string[] = [];
    for (const id of edge) {
      if (d > 1 && ["COURSE", "COMPARISON"].includes(item(id).kind)) continue;
      for (const n of around(id)) { seen.set(n, (seen.get(n) ?? 0) + 1); if (!level.has(n)) { level.set(n, d); next.push(n); } }
    }
    edge = next;
  }
  const order = [...level].sort(([a, x], [b, y]) => x - y || byCount([a, seen.get(a) ?? 0], [b, seen.get(b) ?? 0])).map(([id]) => id), ids = new Set(order.slice(0, max));
  const edges = DATA.relation!.filter((r) => ids.has(r.fromId) && ids.has(r.toId)).map((r) => ({ from: item(r.fromId).slug as string, to: item(r.toId).slug as string, type: r.type as RelationType }));
  const degree = new Map<string, number>();
  for (const e of edges) for (const s of [e.from, e.to]) degree.set(s, (degree.get(s) ?? 0) + 1);
  return { nodes: [...ids].map((id) => ({ ...(item(id) as GraphData["nodes"][number]), equipment: !!by("equipmentDetail", "itemId", id).length, degree: degree.get(item(id).slug) ?? 0 })), edges, truncated: order.length > max };
}
export { getCards, getLinks };
