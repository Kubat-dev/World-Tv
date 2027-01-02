/** What the admin pages read, answered by php/inc/admin.php after it has checked the session. */
import type * as real from "../../lib/admin-data";
import { choicesFrom } from "../../lib/admin-choices";
import { call } from "./rpc";

export type * from "../../lib/admin-data";
export const itemChoices: typeof real.itemChoices = async (locale, kind) => { const [categories, sources] = await Promise.all([call("categories"), call("adminSources")]); return choicesFrom(locale, kind, categories, sources); };
export const adminItems: typeof real.adminItems = (filter) => call("adminItems", filter);
export const adminItem = ((slug: string) => call("adminItem", slug)) as unknown as typeof real.adminItem;
export const adminCategories = (() => call("adminCategories")) as unknown as typeof real.adminCategories;
export const adminCategory = ((id: string) => call("adminCategory", id)) as unknown as typeof real.adminCategory;
export const adminSources = (() => call("adminSources")) as unknown as typeof real.adminSources;
export const adminSource = ((id: string) => call("adminSource", id)) as unknown as typeof real.adminSource;
