import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE,
  SESSION_HOURS,
  signSession,
  verifySession,
  type AdminSession,
  type Session,
  type StudentSession,
} from "./session";

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

/** Only callable from server actions and route handlers. */
export async function setSession(session: Session) {
  const store = await cookies();
  store.set(SESSION_COOKIE, await signSession(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function requireStudent(): Promise<StudentSession> {
  const s = await getSession();
  if (!s || s.role !== "student") redirect("/");
  return s;
}

export async function requireAdmin(opts: { allowMustChange?: boolean } = {}): Promise<AdminSession> {
  const s = await getSession();
  if (!s || s.role !== "admin") redirect("/");
  if (s.mustChange && !opts.allowMustChange) redirect("/admin/change-password");
  return s;
}
