"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/server";
import { getAttempt, getSection } from "@/lib/data";
import { buildReview, sanitizeAnswers, sanitizeRubric, scoreRubric } from "@/lib/exam";
import { COURSES, type Course, type ExamReview } from "@/lib/exam/types";
import { db } from "@/lib/supabase/admin";
import { MAX_LIMIT, MIN_LIMIT } from "@/lib/exam/timing";
import { MAX_ATTEMPTS_CAP } from "@/lib/exam/attempts";
import type { FormState } from "./auth";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function saveGrade(attemptId: string, marks: unknown): Promise<{ ok: boolean; error?: string; codingScore?: number }> {
  await requireAdmin();
  if (!UUID.test(attemptId)) return { ok: false, error: "Unknown attempt." };
  const attempt = await getAttempt(attemptId);
  if (!attempt) return { ok: false, error: "Unknown attempt." };
  const rubric = sanitizeRubric(attempt.course, marks);
  const { total } = scoreRubric(attempt.course, rubric);
  const { error } = await db()
    .from("attempts")
    .update({ rubric, coding_score: total, graded_at: new Date().toISOString() })
    .eq("id", attemptId);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin");
  revalidatePath(`/admin/attempts/${attemptId}`);
  return { ok: true, codingScore: total };
}

export async function resetAttempt(form: FormData) {
  await requireAdmin();
  const id = String(form.get("attemptId") ?? "");
  if (!UUID.test(id)) return;
  await db().from("attempts").delete().eq("id", id);
  revalidatePath("/admin");
  revalidatePath("/admin/students");
  const back = String(form.get("back") ?? "");
  redirect(back.startsWith("/admin") ? back : "/admin");
}

/** Deletes every attempt of one student, giving them their full set of attempts again. */
export async function resetStudentAttempts(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id_number") ?? "").trim();
  if (!/^[0-9A-Za-z-]{3,20}$/.test(id)) return;
  await db().from("attempts").delete().eq("student_id", id);
  revalidatePath("/admin");
  revalidatePath("/admin/students");
  const back = String(form.get("back") ?? "");
  redirect(back.startsWith("/admin") ? back : "/admin/students");
}

/** Attempts per student; "none" = unlimited. */
export async function setMaxAttempts(form: FormData) {
  await requireAdmin();
  const course = String(form.get("course")) as Course;
  if (!COURSES.includes(course)) return;
  const raw = String(form.get("attempts") ?? "").trim();
  let value: number | null = null;
  if (raw !== "none") {
    const n = Math.round(Number(raw));
    if (!Number.isFinite(n)) return;
    value = Math.min(MAX_ATTEMPTS_CAP, Math.max(1, n));
  }
  const { error } = await db()
    .from("exam_settings")
    .upsert({ course, max_attempts: value, updated_at: new Date().toISOString() }, { onConflict: "course" });
  if (error) redirect("/admin/settings?err=attempts");
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=attempts");
}

export async function updateSetting(form: FormData) {
  await requireAdmin();
  const course = String(form.get("course")) as Course;
  const field = String(form.get("field"));
  const value = String(form.get("value")) === "true";
  if (!COURSES.includes(course) || (field !== "is_open" && field !== "results_released")) return;
  await db()
    .from("exam_settings")
    .upsert({ course, [field]: value, updated_at: new Date().toISOString() }, { onConflict: "course" });
  revalidatePath("/admin/settings");
  revalidatePath("/admin");
}

/** Time limit in minutes; blank or "none" removes it. */
export async function setTimeLimit(form: FormData) {
  await requireAdmin();
  const course = String(form.get("course")) as Course;
  if (!COURSES.includes(course)) return;
  const raw = String(form.get("minutes") ?? "").trim();
  let minutes: number | null = null;
  if (raw && raw !== "none") {
    const n = Math.round(Number(raw));
    if (!Number.isFinite(n)) return;
    minutes = Math.min(MAX_LIMIT, Math.max(MIN_LIMIT, n));
  }
  const { error } = await db()
    .from("exam_settings")
    .upsert({ course, time_limit_minutes: minutes, updated_at: new Date().toISOString() }, { onConflict: "course" });
  if (error) redirect("/admin/settings?err=time");
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=time");
}

const clean = (v: FormDataEntryValue | null) => String(v ?? "").trim().toUpperCase();

export async function addStudent(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(form.get("id_number") ?? "").trim();
  const section = String(form.get("section_code") ?? "").trim();
  const last = clean(form.get("last_name"));
  const first = clean(form.get("first_name"));
  if (!/^[0-9A-Za-z-]{3,20}$/.test(id) || !last || !first) return { error: "ID number, last name and first name are required." };
  const sec = await getSection(section);
  if (!sec) return { error: "Choose a section." };
  const { error } = await db().from("students").insert({
    id_number: id,
    section_code: sec.code,
    last_name: last,
    first_name: first,
    middle_name: clean(form.get("middle_name")) || null,
    extra_name: clean(form.get("extra_name")) || null,
    program: sec.program,
  });
  if (error) return { error: error.code === "23505" ? `ID ${id} is already on a class list.` : error.message };
  revalidatePath("/admin/students");
  return { ok: `Added ${last}, ${first} to ${sec.code}.` };
}

export async function removeStudent(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id_number") ?? "").trim();
  if (!id) return;
  await db().from("students").delete().eq("id_number", id);
  revalidatePath("/admin/students");
  revalidatePath("/admin");
}

/** Admin preview: grade answers without saving anything and return the answer key. */
export async function checkPreview(course: Course, input: { written: unknown; code: unknown }): Promise<ExamReview> {
  await requireAdmin();
  if (!COURSES.includes(course)) throw new Error("Unknown course");
  const { written } = sanitizeAnswers(course, input?.written, input?.code);
  return buildReview(course, written);
}
