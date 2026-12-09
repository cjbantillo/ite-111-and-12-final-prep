// Session token helpers. No "server-only" import: middleware uses this too.
import { SignJWT, jwtVerify } from "jose";
import type { Course } from "@/lib/exam/types";

export const SESSION_COOKIE = "ite_session";
export const SESSION_HOURS = 8;

export type StudentSession = { role: "student"; sub: string; section: string; course: Course };
export type AdminSession = { role: "admin"; sub: string; mustChange: boolean };
export type Session = StudentSession | AdminSession;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set to at least 32 characters");
  return new TextEncoder().encode(s);
}

export async function signSession(session: Session): Promise<string> {
  return new SignJWT({ ...session })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(secret());
}

export async function verifySession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    if (payload.role === "student" && typeof payload.sub === "string") {
      return { role: "student", sub: payload.sub, section: String(payload.section), course: payload.course as Course };
    }
    if (payload.role === "admin" && typeof payload.sub === "string") {
      return { role: "admin", sub: payload.sub, mustChange: Boolean(payload.mustChange) };
    }
    return null;
  } catch {
    return null;
  }
}
