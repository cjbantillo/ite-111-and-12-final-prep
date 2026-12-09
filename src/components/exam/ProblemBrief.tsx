import { Html } from "@/components/ui/Html";
import { COURSE_LABEL, PROBLEM_POINTS, type Course, type PublicProblem } from "@/lib/exam/types";

/** Task text and sample run of a coding problem. */
export function ProblemBrief({ problem, number, course }: { problem: PublicProblem; number: number; course: Course }) {
  return (
    <>
      <span className={`tag${course === "ITE12" && problem.id === "sales" ? " alt" : ""}`}>
        {COURSE_LABEL[course]} · {problem.tag}
      </span>
      <h3 style={{ fontSize: 24 }}>
        Problem {number}. {problem.title} <span className="pts">· {PROBLEM_POINTS} pts</span>
      </h3>
      <Html as="div" html={problem.task} />
      <p style={{ marginTop: 10 }}><b>Sample run</b></p>
      <pre>{problem.sample}</pre>
    </>
  );
}
