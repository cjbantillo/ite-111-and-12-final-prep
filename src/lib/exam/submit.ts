import "server-only";
import type { StudentSession } from "@/lib/auth/session";
import { getAttemptForStudent, getSettings, listSettings } from "@/lib/data";
import { TIME_UP_REASON, deadlineOf, isExpired } from "./timing";
import { db } from "@/lib/supabase/admin";
import { gradeWritten, sanitizeAnswers } from "./index";

export type SaveResult = { ok: true; savedAt: string } | { ok: false; error: string };

/**
 * Grades and submits the student's in-progress attempt.
 * `input` null: submit the answers already saved in the database.
 * `autoReason`: set when the exam lock submitted it, shown to the admin.
 */
export async function finalizeAttempt(
  me: Pick<StudentSession, "sub" | "course">,
  input: { written: unknown; code: unknown } | null,
  autoReason?: string,
): Promise<SaveResult> {
  let source = input;
  if (!source) {
    const { data, error } = await db()
      .from("attempts")
      .select("written_answers, code_answers")
      .eq("student_id", me.sub)
      .eq("status", "in_progress")
      .maybeSingle();
    if (error) return { ok: false, error: "Could not submit. Check your connection and try again." };
    if (!data) return { ok: false, error: "This exam is already submitted." };
    source = { written: data.written_answers, code: data.code_answers };
  }
  const { written, code } = sanitizeAnswers(me.course, source.written, source.code);
  const result = gradeWritten(me.course, written);
  const now = new Date().toISOString();
  const { data, error } = await db()
    .from("attempts")
    .update({
      written_answers: written,
      code_answers: code,
      written_score: result.score,
      written_breakdown: result.breakdown,
      status: "submitted",
      submitted_at: now,
      updated_at: now,
      ...(autoReason ? { auto_submit_reason: autoReason } : {}),
    })
    .eq("student_id", me.sub)
    .eq("status", "in_progress")
    .select("id");
  if (error) return { ok: false, error: "Could not submit. Check your connection and try again." };
  if (!data?.length) return { ok: false, error: "This exam is already submitted." };
  return { ok: true, savedAt: now };
}

/** Submits, with their saved answers, every in-progress attempt whose time ran out (students who never came back). */
export async function sweepExpired() {
  const settings = await listSettings();
  const limits = new Map(settings.map((x) => [x.course, x.time_limit_minutes ?? null]));
  if (![...limits.values()].some(Boolean)) return;
  const { data } = await db().from("attempts").select("student_id, course, started_at").eq("status", "in_progress");
  const now = Date.now();
  for (const a of data ?? []) {
    if (isExpired(deadlineOf(a.started_at, limits.get(a.course)), now)) {
      await finalizeAttempt({ sub: a.student_id, course: a.course }, null, TIME_UP_REASON);
    }
  }
}

/** The student's deadline (epoch ms), or null with no time limit or no attempt. */
export async function attemptDeadline(me: Pick<StudentSession, "sub" | "course">): Promise<number | null> {
  const [a, settings] = await Promise.all([getAttemptForStudent(me.sub), getSettings(me.course)]);
  return a ? deadlineOf(a.started_at, settings.time_limit_minutes) : null;
}

/** If time ran out, submits the saved answers and returns true. */
export async function submitIfExpired(me: Pick<StudentSession, "sub" | "course">): Promise<boolean> {
  if (!isExpired(await attemptDeadline(me))) return false;
  await finalizeAttempt(me, null, TIME_UP_REASON);
  return true;
}
