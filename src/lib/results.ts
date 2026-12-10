import "server-only";
import { listAttempts, listSections, listStudents } from "@/lib/data";
import { fullName, type AttemptRow, type SectionRow, type StudentRow } from "@/lib/db-types";
import { sweepExpired } from "@/lib/exam/submit";
import { bestAttempt } from "@/lib/exam/attempts";
import { TOTAL_MAX, gradeEquivalent } from "@/lib/exam/types";

export type ResultRow = {
  student: StudentRow;
  name: string;
  section: SectionRow | undefined;
  /** The attempt to open: one waiting for grading, else the best, else the one in progress. */
  attempt: AttemptRow | null;
  /** The highest-scoring submitted attempt: the one that counts. */
  best: AttemptRow | null;
  /** Every attempt, oldest first. */
  attempts: AttemptRow[];
  /** Submitted attempts whose coding isn't graded yet. */
  toGrade: number;
  /** Times the student left the exam page, over all attempts. */
  leaves: number;
  autoSubmitted: boolean;
  state: "not_started" | "in_progress" | "submitted" | "graded";
  written: number | null;
  coding: number | null;
  total: number | null;
  grade: string | null;
};

export async function getResults(sectionFilter?: string) {
  await sweepExpired();
  const [students, attempts, sections] = await Promise.all([listStudents(sectionFilter), listAttempts(), listSections()]);
  const byStudent = new Map<string, AttemptRow[]>();
  for (const a of attempts) byStudent.set(a.student_id, [...(byStudent.get(a.student_id) ?? []), a]);
  const bySection = new Map(sections.map((s) => [s.code, s]));
  const rows: ResultRow[] = students.map((s) => {
    const list = byStudent.get(s.id_number) ?? [];
    const open = list.find((a) => a.status === "in_progress") ?? null;
    const best = bestAttempt(list);
    const waiting = list.filter((a) => a.status === "submitted" && a.coding_score === null);
    const state: ResultRow["state"] = !list.length ? "not_started" : open ? "in_progress" : waiting.length ? "submitted" : "graded";
    const written = best?.written_score ?? null;
    const coding = best?.coding_score ?? null;
    const total = written !== null && coding !== null ? written + coding : null;
    return {
      student: s,
      name: fullName(s),
      section: bySection.get(s.section_code),
      attempt: waiting[0] ?? best ?? open,
      best,
      attempts: list,
      toGrade: waiting.length,
      leaves: list.reduce((n, a) => n + (a.violations?.length ?? 0), 0),
      autoSubmitted: list.some((a) => !!a.auto_submit_reason),
      state,
      written,
      coding,
      total,
      grade: total === null ? null : gradeEquivalent((total / TOTAL_MAX) * 100),
    };
  });
  return { rows, sections };
}

export const STATE_LABEL: Record<ResultRow["state"], string> = {
  not_started: "Not started",
  in_progress: "Taking now",
  submitted: "To grade",
  graded: "Graded",
};

export const STATE_CLASS: Record<ResultRow["state"], string> = {
  not_started: "wait",
  in_progress: "live",
  submitted: "live",
  graded: "done",
};
