import { redirect } from "next/navigation";
import { adminText } from "@/components/admin-text";
import { LoginForm } from "@/components/login-form";
import { PageHeader } from "@/components/ui";
import { adminEnabled, isAdmin } from "@/lib/auth";
import type { PageProps } from "@/lib/page";

export default async function Login({ params }: PageProps) {
  const { locale } = await params, a = adminText(locale);
  if (await isAdmin()) redirect(`/${locale}/admin`);
  return <><PageHeader locale={locale} crumbs={[[a("title")]]} title={a("title")} />{adminEnabled() ? <LoginForm locale={locale} /> : <p className="card p-6">{a("closed")}</p>}</>;
}
