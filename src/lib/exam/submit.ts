import "server-only";
import type { StudentSession } from "@/lib/auth/session";
import { db } from "@/lib/supabase/admin";
import { gradeWritten, sanitizeAnswers } from "./index";

export type SaveResult = { ok: true; savedAt: string } | { ok: false; error: string };

/**
 * Grades and submits the student's in-progress attempt.
 * `input` null: submit the answers already saved in the database.
 * `autoReason`: set when the exam lock submitted it, shown to the admin.
 */
export async function finalizeAttempt(
  me: StudentSession,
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
