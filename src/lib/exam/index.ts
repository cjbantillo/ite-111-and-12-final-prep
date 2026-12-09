import "server-only";
import { PROBLEMS } from "./problems";
import { SECTIONS } from "./sections";
import {
  itemKey,
  itemPoints,
  type CodeAnswers,
  type ExamReview,
  type Course,
  type Problem,
  type PublicExam,
  type RubricMarks,
  type Section,
  type WrittenAnswers,
} from "./types";

/** Which sections and problems make up each course's exam (4 × 25 written + 5 × 40 coding). */
const BLUEPRINT: Record<Course, { sections: string[]; problems: string[] }> = {
  ITE111: {
    sections: ["loops", "functions", "arrays", "design111"],
    problems: ["digits", "grades", "scores", "text", "inventory"],
  },
  ITE12: {
    sections: ["loops", "functions", "arrays", "ite12"],
    problems: ["digits", "grades", "scores", "text", "sales"],
  },
};

export const MAX_CODE_LENGTH = 20_000;
export const MAX_TRACE_LENGTH = 500;

export function getExam(course: Course): { sections: Section[]; problems: Problem[] } {
  const bp = BLUEPRINT[course];
  return {
    sections: bp.sections.map((id) => SECTIONS[id]),
    problems: bp.problems.map((id) => PROBLEMS[id]),
  };
}

/** The exam without answer keys, explanations or model solutions. */
export function getPublicExam(course: Course): PublicExam {
  const { sections, problems } = getExam(course);
  return {
    course,
    sections: sections.map((s) => ({
      id: s.id,
      title: s.title,
      tag: s.tag,
      items: s.items.map((it) => (it.kind === "mc" ? { kind: "mc", q: it.q, options: it.options } : { kind: "trace", code: it.code })),
    })),
    problems: problems.map(({ solution: _solution, ...rest }) => rest),
  };
}

const normalize = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

export function isCorrect(item: Section["items"][number], value: string | undefined): boolean {
  if (value === undefined || value === "") return false;
  if (item.kind === "trace") return item.answers.some((a) => normalize(a) === normalize(value));
  return Number(value) === item.answer;
}

export function gradeWritten(course: Course, answers: WrittenAnswers) {
  const { sections } = getExam(course);
  const breakdown: Record<string, boolean> = {};
  const bySection: Record<string, number> = {};
  let score = 0;
  for (const s of sections) {
    bySection[s.id] = 0;
    s.items.forEach((it, i) => {
      const key = itemKey(s.id, i);
      const ok = isCorrect(it, answers[key]);
      breakdown[key] = ok;
      if (ok) {
        score += itemPoints(it.kind);
        bySection[s.id] += itemPoints(it.kind);
      }
    });
  }
  return { score, breakdown, bySection };
}

export function scoreRubric(course: Course, marks: RubricMarks) {
  const { problems } = getExam(course);
  const byProblem: Record<string, number> = {};
  let total = 0;
  for (const p of problems) {
    const m = marks[p.id] ?? [];
    byProblem[p.id] = p.rubric.reduce((t, line, i) => t + (m[i] ? line.points : 0), 0);
    total += byProblem[p.id];
  }
  return { total, byProblem };
}

/** Keeps only known keys with string values of sane length. */
export function sanitizeAnswers(course: Course, written: unknown, code: unknown) {
  const { sections, problems } = getExam(course);
  const w: WrittenAnswers = {};
  const c: CodeAnswers = {};
  const win = (written && typeof written === "object" ? written : {}) as Record<string, unknown>;
  const cin = (code && typeof code === "object" ? code : {}) as Record<string, unknown>;
  for (const s of sections) {
    s.items.forEach((it, i) => {
      const key = itemKey(s.id, i);
      const v = win[key];
      if (typeof v !== "string" || v === "") return;
      if (it.kind === "mc") {
        const n = Number(v);
        if (Number.isInteger(n) && n >= 0 && n < it.options.length) w[key] = String(n);
      } else {
        w[key] = v.slice(0, MAX_TRACE_LENGTH);
      }
    });
  }
  for (const p of problems) {
    const v = cin[p.id];
    if (typeof v === "string" && v !== "") c[p.id] = v.slice(0, MAX_CODE_LENGTH);
  }
  return { written: w, code: c };
}

export function sanitizeRubric(course: Course, marks: unknown): RubricMarks {
  const { problems } = getExam(course);
  const input = (marks && typeof marks === "object" ? marks : {}) as Record<string, unknown>;
  const out: RubricMarks = {};
  for (const p of problems) {
    const m = Array.isArray(input[p.id]) ? (input[p.id] as unknown[]) : [];
    out[p.id] = p.rubric.map((_, i) => m[i] === true);
  }
  return out;
}

/** Grades written answers and returns the full answer key (admin preview only). */
export function buildReview(course: Course, answers: WrittenAnswers): ExamReview {
  const { sections, problems } = getExam(course);
  const graded = gradeWritten(course, answers);
  const keys: ExamReview["keys"] = {};
  for (const s of sections) {
    s.items.forEach((it, i) => {
      keys[itemKey(s.id, i)] = { answer: it.kind === "mc" ? String(it.answer) : it.answers[0], why: it.why };
    });
  }
  return {
    score: graded.score,
    bySection: graded.bySection,
    breakdown: graded.breakdown,
    keys,
    solutions: Object.fromEntries(problems.map((p) => [p.id, p.solution])),
  };
}
