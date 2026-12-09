"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStudent } from "@/lib/auth/server";
import { getAttemptForStudent, getSettings } from "@/lib/data";
import { gradeWritten, sanitizeAnswers } from "@/lib/exam";
import { db } from "@/lib/supabase/admin";

export async function startAttempt() {
  const me = await requireStudent();
  const existing = await getAttemptForStudent(me.sub);
  if (!existing) {
    const settings = await getSettings(me.course);
    if (!settings.is_open) redirect("/exam?closed=1");
    const ins = await db()
      .from("attempts")
      .upsert({ student_id: me.sub, course: me.course }, { onConflict: "student_id", ignoreDuplicates: true });
    if (ins.error) throw new Error(ins.error.message);
  }
  redirect("/exam/take");
}

export type SaveResult = { ok: true; savedAt: string } | { ok: false; error: string };

export async function saveProgress(input: { written: unknown; code: unknown }): Promise<SaveResult> {
  const me = await requireStudent();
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

export async function submitAttempt(input: { written: unknown; code: unknown }): Promise<SaveResult> {
  const me = await requireStudent();
  const { written, code } = sanitizeAnswers(me.course, input?.written, input?.code);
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
    })
    .eq("student_id", me.sub)
    .eq("status", "in_progress")
    .select("id");
  if (error) return { ok: false, error: "Could not submit. Check your connection and try again." };
  if (!data?.length) return { ok: false, error: "This exam is already submitted." };
  revalidatePath("/exam");
  return { ok: true, savedAt: now };
}
