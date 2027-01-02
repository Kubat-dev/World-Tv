/**
 * The admin actions. The full rules run here first, for messages next to the
 * fields; php/inc/write.php checks structure, links and versions again before saving.
 */
import type { z } from "zod";
import { category, item, source } from "../../content/schema";
import type { Outcome } from "../../lib/admin";
import type { Locale } from "../../lib/text";
import { router } from "../next";
import { call } from "./rpc";

export type { Outcome };
async function checked(schema: z.ZodType, input: unknown, send: (value: unknown) => Promise<Outcome>): Promise<Outcome> {
  const r = schema.safeParse(input);
  return r.success ? send(r.data) : { ok: false, issues: r.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) };
}
export async function login(_: unknown, form: FormData): Promise<string> {
  const outcome: string = await call("login", String(form.get("password") ?? "")).catch(() => "unexpected");
  if (outcome === "ok") router.replace(`/${form.get("locale") === "en" ? "en" : "tr"}/admin`);
  return outcome === "ok" ? "" : outcome;
}
export async function logout(locale: Locale) { await call("logout"); router.push(`/${locale === "en" ? "en" : "tr"}`); }
export const saveItemAction = (input: unknown, base: number | null, note: string) => checked(item, input, (v) => call("saveItem", v, base, note));
export const deleteItemAction = (slug: string): Promise<Outcome> => call("deleteItem", slug);
export const saveCategoryAction = (input: unknown, isNew: boolean) => checked(category, input, (v) => call("saveCategory", v, isNew));
export const deleteCategoryAction = (id: string): Promise<Outcome> => call("deleteCategory", id);
export const saveSourceAction = (input: unknown, isNew: boolean) => checked(source, input, (v) => call("saveSource", v, isNew));
export const deleteSourceAction = (id: string): Promise<Outcome> => call("deleteSource", id);
