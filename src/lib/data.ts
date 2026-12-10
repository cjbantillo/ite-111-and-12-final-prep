import "server-only";
import { db } from "@/lib/supabase/admin";
import type { Course } from "@/lib/exam/types";
import type { AttemptRow, SectionRow, SettingsRow, StudentRow } from "@/lib/db-types";

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

export async function listSections(): Promise<SectionRow[]> {
  return check(await db().from("sections").select("code, course, title, program").order("course").order("code")) as SectionRow[];
}

export async function getSection(code: string): Promise<SectionRow | null> {
  return check(await db().from("sections").select("code, course, title, program").eq("code", code).maybeSingle()) as SectionRow | null;
}

export async function getStudent(id: string): Promise<StudentRow | null> {
  return check(await db().from("students").select("*").eq("id_number", id).maybeSingle()) as StudentRow | null;
}

export async function listStudents(section?: string): Promise<StudentRow[]> {
  let q = db().from("students").select("*").order("section_code").order("last_name").order("first_name");
  if (section) q = q.eq("section_code", section);
  return check(await q) as StudentRow[];
}

export async function getSettings(course: Course): Promise<SettingsRow> {
  const row = check(await db().from("exam_settings").select("*").eq("course", course).maybeSingle()) as SettingsRow | null;
  return row ?? { course, is_open: false, results_released: false };
}

export async function listSettings(): Promise<SettingsRow[]> {
  return check(await db().from("exam_settings").select("*").order("course")) as SettingsRow[];
}

/** The student's most recent attempt. */
export async function getAttemptForStudent(studentId: string): Promise<AttemptRow | null> {
  return check(
    await db().from("attempts").select("*").eq("student_id", studentId).order("started_at", { ascending: false }).limit(1).maybeSingle(),
  ) as AttemptRow | null;
}

/** All of a student's attempts, oldest first. */
export async function listAttemptsForStudent(studentId: string): Promise<AttemptRow[]> {
  return check(await db().from("attempts").select("*").eq("student_id", studentId).order("started_at")) as AttemptRow[];
}

export async function getAttempt(id: string): Promise<AttemptRow | null> {
  return check(await db().from("attempts").select("*").eq("id", id).maybeSingle()) as AttemptRow | null;
}

export async function listAttempts(): Promise<AttemptRow[]> {
  return check(await db().from("attempts").select("*").order("started_at")) as AttemptRow[];
}
