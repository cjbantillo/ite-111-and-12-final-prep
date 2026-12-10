import type { Violation } from "@/lib/exam/lockdown";
import type { CodeAnswers, Course, RubricMarks, WrittenAnswers } from "@/lib/exam/types";

export type SectionRow = { code: string; course: Course; title: string; program: string };

export type StudentRow = {
  id_number: string;
  section_code: string;
  last_name: string;
  first_name: string;
  middle_name: string | null;
  extra_name: string | null;
  program: string;
};

export type SettingsRow = {
  course: Course;
  is_open: boolean;
  results_released: boolean;
  /** Minutes per attempt; null or missing = no limit. */
  time_limit_minutes?: number | null;
  /** Attempts per student; null = unlimited, missing = 1. */
  max_attempts?: number | null;
};

export type AttemptStatus = "in_progress" | "submitted";

export type AttemptRow = {
  id: string;
  student_id: string;
  /** 1, 2, 3… (missing before migration 0004). */
  attempt_no?: number;
  course: Course;
  status: AttemptStatus;
  written_answers: WrittenAnswers;
  code_answers: CodeAnswers;
  written_score: number | null;
  written_breakdown: Record<string, boolean> | null;
  rubric: RubricMarks;
  coding_score: number | null;
  graded_at: string | null;
  started_at: string;
  submitted_at: string | null;
  updated_at: string;
  /** Times the student left the exam page (exam lock). */
  violations: Violation[];
  /** Set when the exam lock submitted the attempt. */
  auto_submit_reason: string | null;
};

export const fullName = (s: Pick<StudentRow, "first_name" | "last_name" | "middle_name" | "extra_name">) =>
  [s.last_name + ",", s.first_name, s.extra_name, s.middle_name ? s.middle_name.charAt(0) + "." : null]
    .filter(Boolean)
    .join(" ");
