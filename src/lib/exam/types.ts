// Types and helpers that are safe to use on both server and client.
// Nothing here contains answer keys.

export type Course = "ITE111" | "ITE12";

export const COURSES: Course[] = ["ITE111", "ITE12"];

export const COURSE_LABEL: Record<Course, string> = {
  ITE111: "ITE 111",
  ITE12: "ITE 12",
};

export const COURSE_TITLE: Record<Course, string> = {
  ITE111: "Computer Programming Logic and Design",
  ITE12: "Fundamentals of Programming",
};

export type McItem = { kind: "mc"; q: string; options: string[]; answer: number; why: string };
export type TraceItem = { kind: "trace"; code: string; answers: string[]; why: string };
export type Item = McItem | TraceItem;

export type Section = { id: string; title: string; tag: string; items: Item[] };

export type RubricLine = { label: string; points: number };

export type Problem = {
  id: string;
  tag: string;
  title: string;
  /** Trusted HTML written by the exam author. */
  task: string;
  sample: string;
  rubric: RubricLine[];
  solution: string;
};

export type PublicItem = { kind: "mc"; q: string; options: string[] } | { kind: "trace"; code: string };
export type PublicSection = { id: string; title: string; tag: string; items: PublicItem[] };
export type PublicProblem = Omit<Problem, "solution">;
export type PublicExam = { course: Course; sections: PublicSection[]; problems: PublicProblem[] };

export const MC_POINTS = 1;
export const TRACE_POINTS = 3;
export const PROBLEM_POINTS = 40;
export const WRITTEN_MAX = 100;
export const CODING_MAX = 200;
export const TOTAL_MAX = WRITTEN_MAX + CODING_MAX;

export const itemPoints = (kind: Item["kind"] | PublicItem["kind"]) => (kind === "trace" ? TRACE_POINTS : MC_POINTS);
export const itemKey = (sectionId: string, index: number) => `${sectionId}.${index}`;

export type WrittenAnswers = Record<string, string>;
export type CodeAnswers = Record<string, string>;
/** problemId -> one boolean per rubric line */
export type RubricMarks = Record<string, boolean[]>;

/** Syllabus grade table: percentage -> numerical grade. */
export function gradeEquivalent(pct: number): string {
  if (pct >= 97) return "1.0";
  if (pct >= 93) return "1.25";
  if (pct >= 89) return "1.5";
  if (pct >= 85) return "1.75";
  if (pct >= 80) return "2.0";
  if (pct >= 75) return "2.25";
  if (pct >= 70) return "2.5";
  if (pct >= 65) return "2.75";
  if (pct >= 60) return "3.0";
  return "5.0";
}

export const OPTION_LETTER = (i: number) => String.fromCharCode(65 + i);

/** Everything needed to show an exam with its answer key (admin preview). */
export type ExamReview = {
  score: number;
  bySection: Record<string, number>;
  breakdown: Record<string, boolean>;
  /** itemKey -> correct answer (option index for mc, expected output for trace) and explanation */
  keys: Record<string, { answer: string; why: string }>;
  /** problemId -> model solution */
  solutions: Record<string, string>;
};
