/** src/lib/search.ts, answered by php/inc/search.php. */
import type * as real from "../../lib/search";
import { call } from "./rpc";

export type * from "../../lib/search";
export const search: typeof real.search = (query, options = {}) => call("search", query, options);
export const abbreviationSenses = ((query: string) => call("senses", query)) as unknown as typeof real.abbreviationSenses;
export const countSearch: typeof real.countSearch = (query) => call("countSearch", query);
