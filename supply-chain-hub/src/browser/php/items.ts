/** src/lib/items.ts with every read answered by php/inc/read.php. */
import type * as real from "../../lib/items";
import { call } from "./rpc";

export { dayIndex, dayKey } from "../../lib/items";
export type * from "../../lib/items";

export const getCategories: typeof real.getCategories = () => call("categories");
export async function totals(): ReturnType<typeof real.totals> {
  const t: { kinds: Record<string, number>; statuses: Record<string, number>; equipment: number } = await call("totals");
  return { kind: (k) => t.kinds[k] ?? 0, status: (v) => t.statuses[v] ?? 0, all: Object.values(t.kinds).reduce((n, x) => n + x, 0), equipment: t.equipment };
}
export const listItems: typeof real.listItems = (o) => call("listItems", o);
export const getItem: typeof real.getItem = (kind, slug) => call("item", kind, slug);
export const getCards: typeof real.getCards = async (slugs) => new Map(slugs.length ? ((await call("cards", slugs)) as real.Card[]).map((c) => [c.slug, c]) : []);
export const getLinks: typeof real.getLinks = (id) => call("links", id);
export const getRelated: typeof real.getRelated = (slug) => call("related", slug);
export const getIndirect: typeof real.getIndirect = (id, what, limit = 3) => call("indirect", id, what, limit);
export const getMeasures = ((slugs: string[]) => call("measures", slugs)) as unknown as typeof real.getMeasures;
export const getEquipment = (() => call("equipment")) as unknown as typeof real.getEquipment;
export const getCourses = (() => call("courses")) as unknown as typeof real.getCourses;
export const getOrganizations = (() => call("organizations")) as unknown as typeof real.getOrganizations;
export const getSources = (() => call("sources")) as unknown as typeof real.getSources;
export const getSide = ((slug: string) => call("side", slug)) as unknown as typeof real.getSide;
export const getComparisonOf = ((a: string, b: string) => call("comparisonOf", a, b)) as unknown as typeof real.getComparisonOf;
export const daily: typeof real.daily = (key, industries) => call("daily", key, industries);
export const popularSearches: typeof real.popularSearches = () => call("popularSearches");
export const graph: typeof real.graph = (focus, depth, max = 90) => call("graph", focus, depth, max);
