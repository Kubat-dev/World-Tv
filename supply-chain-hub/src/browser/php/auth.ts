import { redirect } from "../next";
import { call } from "./rpc";

/** The installer always sets a password. */
export const adminEnabled = () => true;
export const isAdmin = (): Promise<boolean> => call("isAdmin");
export async function requireAdmin(locale: string): Promise<void> { if (!(await isAdmin())) redirect(`/${locale}/admin/login`); }
