import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/session";

// First line of defence: every page and action also checks the session itself.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  const to = (path: string) => NextResponse.redirect(new URL(path, req.url));

  if (pathname.startsWith("/admin")) {
    if (!session) return to("/");
    if (session.role !== "admin") return to("/exam");
    if (session.mustChange && pathname !== "/admin/change-password") return to("/admin/change-password");
    return NextResponse.next();
  }

  if (pathname.startsWith("/exam") || pathname.startsWith("/reviewer")) {
    if (!session) return to("/");
    if (session.role !== "student" && pathname.startsWith("/exam")) return to("/admin");
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/exam/:path*", "/reviewer"],
};
