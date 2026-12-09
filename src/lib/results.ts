import "server-only";
import { listAttempts, listSections, listStudents } from "@/lib/data";
import { fullName, type AttemptRow, type SectionRow, type StudentRow } from "@/lib/db-types";
import { sweepExpired } from "@/lib/exam/submit";
import { TOTAL_MAX, gradeEquivalent } from "@/lib/exam/types";

export type ResultRow = {
  student: StudentRow;
  name: string;
  section: SectionRow | undefined;
  attempt: AttemptRow | null;
  state: "not_started" | "in_progress" | "submitted" | "graded";
  written: number | null;
  coding: number | null;
  total: number | null;
  grade: string | null;
};

export async function getResults(sectionFilter?: string) {
  await sweepExpired();
  const [students, attempts, sections] = await Promise.all([listStudents(sectionFilter), listAttempts(), listSections()]);
  const byStudent = new Map(attempts.map((a) => [a.student_id, a]));
  const bySection = new Map(sections.map((s) => [s.code, s]));
  const rows: ResultRow[] = students.map((s) => {
    const a = byStudent.get(s.id_number) ?? null;
    const state: ResultRow["state"] = !a
      ? "not_started"
      : a.status === "in_progress"
        ? "in_progress"
        : a.coding_score === null
          ? "submitted"
          : "graded";
    const written = a?.status === "submitted" ? a.written_score : null;
    const coding = a?.coding_score ?? null;
    const total = written !== null && coding !== null ? written + coding : null;
    return {
      student: s,
      name: fullName(s),
      section: bySection.get(s.section_code),
      attempt: a,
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
