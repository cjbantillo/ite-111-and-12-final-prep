import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth/server";
import { sanitizeAnswers } from "@/lib/exam";
import { VIOLATION_LIMIT, VIOLATION_REASONS, isViolationReason, type LockState } from "@/lib/exam/lockdown";
import { finalizeAttempt, submitIfExpired } from "@/lib/exam/submit";
import { db } from "@/lib/supabase/admin";

// Reports from the exam lock. A plain route (not a server action) so the browser can send it
// with fetch keepalive while the page is being hidden or closed.

const MAX_BODY = 150_000;
const ID = /^[A-Za-z0-9-]{8,64}$/;

export async function POST(req: NextRequest) {
  // Same-origin only. The session cookie is SameSite=Lax as well.
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const me = await getSession();
  if (!me || me.role !== "student") return NextResponse.json({ error: "Sign in again." }, { status: 401 });

  const text = await req.text();
  if (text.length > MAX_BODY) return NextResponse.json({ error: "Too large" }, { status: 413 });
  let body: { id?: unknown; reason?: unknown; written?: unknown; code?: unknown };
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  if (!isViolationReason(body.reason) || typeof body.id !== "string" || !ID.test(body.id)) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  if (await submitIfExpired(me)) return NextResponse.json({ state: "submitted", count: 0 } satisfies LockState);

  const hasAnswers = body.written !== undefined && body.code !== undefined;

  const { data: count, error } = await db().rpc("record_violation", { p_student: me.sub, p_id: body.id, p_reason: body.reason });
  if (error) return NextResponse.json({ error: "Could not record" }, { status: 500 });
  if (count === null) return NextResponse.json({ state: "submitted", count: 0 } satisfies LockState);

  if (count >= VIOLATION_LIMIT) {
    const res = await finalizeAttempt(
      me,
      hasAnswers ? { written: body.written, code: body.code } : null,
      `${VIOLATION_REASONS[body.reason]} (${count} times)`,
    );
    if (!res.ok && res.error !== "This exam is already submitted.") {
      return NextResponse.json({ error: res.error }, { status: 500 });
    }
    return NextResponse.json({ state: "submitted", count } satisfies LockState);
  }

  // First time: keep the newest answers so nothing typed is lost.
  if (hasAnswers) {
    const { written, code } = sanitizeAnswers(me.course, body.written, body.code);
    await db()
      .from("attempts")
      .update({ written_answers: written, code_answers: code, updated_at: new Date().toISOString() })
      .eq("student_id", me.sub)
      .eq("status", "in_progress");
  }
  return NextResponse.json({ state: "in_progress", count } satisfies LockState);
}
