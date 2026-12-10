"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStudent } from "@/lib/auth/server";
import { getAttemptForStudent, getSettings, listAttemptsForStudent } from "@/lib/data";
import { attemptLimit } from "@/lib/exam/attempts";
import { sanitizeAnswers } from "@/lib/exam";
import type { LockState } from "@/lib/exam/lockdown";
import { attemptDeadline, finalizeAttempt, submitIfExpired, type SaveResult } from "@/lib/exam/submit";
import { GRACE_MS, TIME_UP_MESSAGE, TIME_UP_REASON } from "@/lib/exam/timing";
import { db } from "@/lib/supabase/admin";

export async function startAttempt() {
  const me = await requireStudent();
  const list = await listAttemptsForStudent(me.sub);
  if (list.some((x) => x.status === "in_progress")) redirect("/exam/take");

  const settings = await getSettings(me.course);
  if (!settings.is_open) redirect("/exam?closed=1");
  const limit = attemptLimit(settings);
  if (limit !== null && list.length >= limit) redirect("/exam?limit=1");

  const next = list.reduce((m, x) => Math.max(m, x.attempt_no ?? 1), 0) + 1;
  const ins = await db()
    .from("attempts")
    .insert({ student_id: me.sub, course: me.course, ...(next > 1 ? { attempt_no: next } : {}) });
  // 23505: a double click already created it (one in-progress attempt per student).
  if (ins.error && ins.error.code !== "23505") throw new Error(ins.error.message);
  redirect("/exam/take");
}

export async function saveProgress(input: { written: unknown; code: unknown }): Promise<SaveResult> {
  const me = await requireStudent();
  if (await submitIfExpired(me)) return { ok: false, error: TIME_UP_MESSAGE };
  const { written, code } = sanitizeAnswers(me.course, input?.written, input?.code);
  const savedAt = new Date().toISOString();
  const { data, error } = await db()
    .from("attempts")
    .update({ written_answers: written, code_answers: code, updated_at: savedAt })
    .eq("student_id", me.sub)
    .eq("status", "in_progress")
    .select("id");
  if (error) return { ok: false, error: "Could not save. Check your connection." };
  if (!data?.length) return { ok: false, error: "This exam is already submitted." };
  return { ok: true, savedAt };
}

/** `timeUp`: sent by the countdown when it reaches zero. */
export async function submitAttempt(input: { written: unknown; code: unknown }, timeUp = false): Promise<SaveResult> {
  const me = await requireStudent();
  const deadline = await attemptDeadline(me);
  const now = Date.now();
  let res: SaveResult;
  if (deadline !== null && now > deadline + GRACE_MS) {
    // Too late: keep only what was saved before the deadline.
    res = await finalizeAttempt(me, null, TIME_UP_REASON);
  } else {
    const ranOut = timeUp && deadline !== null && now >= deadline - 5_000;
    res = await finalizeAttempt(me, input ?? { written: {}, code: {} }, ranOut ? TIME_UP_REASON : undefined);
  }
  if (res.ok) revalidatePath("/exam");
  return res;
}

/** Re-sync the exam lock after the student comes back to the page. */
export async function getLockState(): Promise<LockState> {
  const me = await requireStudent();
  const a = await getAttemptForStudent(me.sub);
  return { state: a?.status === "in_progress" ? "in_progress" : "submitted", count: a?.violations?.length ?? 0 };
}
