/** One shared admin password. The session is a signed expiry time in an http-only cookie. */
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

const COOKIE = "hub-admin", HOURS = 12, WINDOW = 15 * 60_000;
const PER_ADDRESS = 5, OVERALL = 50;
const sign = (v: string) => createHmac("sha256", process.env.SESSION_SECRET!).update(v).digest("hex");
const equal = (a: string, b: string) => timingSafeEqual(Buffer.from(sign(a)), Buffer.from(sign(b)));

/** Without both settings the panel stays closed rather than open with a default password. */
export const adminEnabled = () => (process.env.ADMIN_PASSWORD?.length ?? 0) >= 8 && (process.env.SESSION_SECRET?.length ?? 0) >= 32;

export function validSession(token: string | undefined, now = Date.now()): boolean {
  const [until, signature] = (token ?? "").split(".");
  return !!until && !!signature && equal(signature, sign(until)) && Number(until) > now;
}
export const sessionToken = (now = Date.now()) => { const until = String(now + HOURS * 3_600_000); return `${until}.${sign(until)}`; };

export const isAdmin = async () => adminEnabled() && validSession((await cookies()).get(COOKIE)?.value);
/** Every admin page calls this first; actions and routes check isAdmin themselves. */
export async function requireAdmin(locale: string): Promise<void> {
  if (!(await isAdmin())) redirect(`/${locale}/admin/login`);
}

export async function signIn(password: string): Promise<"ok" | "wrong" | "wait" | "closed"> {
  if (!adminEnabled()) return "closed";
  const h = await headers();
  // The last address is the one our own proxy added; earlier ones can be invented by the caller.
  const ip = h.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
  const since = new Date(Date.now() - WINDOW);
  const [mine, all] = await Promise.all([db.loginAttempt.count({ where: { ip, createdAt: { gt: since } } }), db.loginAttempt.count({ where: { createdAt: { gt: since } } })]);
  if (mine >= PER_ADDRESS || all >= OVERALL) return "wait";
  if (!equal(password, process.env.ADMIN_PASSWORD!)) {
    await db.loginAttempt.create({ data: { ip } });
    await db.loginAttempt.deleteMany({ where: { createdAt: { lt: since } } });
    return "wrong";
  }
  await db.loginAttempt.deleteMany({ where: { ip } });
  (await cookies()).set(COOKIE, sessionToken(), { httpOnly: true, sameSite: "strict", secure: h.get("x-forwarded-proto") === "https", path: "/", maxAge: HOURS * 3600 });
  return "ok";
}
export const signOut = async () => { (await cookies()).delete(COOKIE); };
