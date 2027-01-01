"use client";
import { useActionState } from "react";
import { login } from "@/lib/admin";
import type { Locale } from "@/lib/text";
import { type AdminKey, adminText } from "./admin-text";

export function LoginForm({ locale }: { locale: Locale }) {
  const a = adminText(locale);
  const [error, action, busy] = useActionState(login, "");
  return <form action={action} className="card mx-auto max-w-sm space-y-4 p-6"><input type="hidden" name="locale" value={locale} /><label className="block"><span className="label">{a("password")}</span><input name="password" type="password" autoComplete="current-password" required className="field" /></label>
    {error && <p role="alert" className="text-sm text-bad">{a(error as AdminKey)}</p>}<button className="btn btn-main w-full" disabled={busy}>{a("login")}</button></form>;
}
