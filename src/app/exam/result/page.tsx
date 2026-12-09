import { redirect } from "next/navigation";
import { McQuestion } from "@/components/exam/McQuestion";
import { ProblemBrief } from "@/components/exam/ProblemBrief";
import { ScoreSheet } from "@/components/exam/ScoreSheet";
import { TraceQuestion } from "@/components/exam/TraceQuestion";
import { CopyButton } from "@/components/ui/CopyButton";
import { requireStudent } from "@/lib/auth/server";
import { getAttemptForStudent, getSettings } from "@/lib/data";
import { getExam, getPublicExam, gradeWritten, scoreRubric } from "@/lib/exam";
import { TIME_UP_REASON } from "@/lib/exam/timing";
import { itemKey } from "@/lib/exam/types";

export const metadata = { title: "My results" };

export default async function Result() {
  const me = await requireStudent();
  const [attempt, settings] = await Promise.all([getAttemptForStudent(me.sub), getSettings(me.course)]);
  if (!attempt) redirect("/exam");
  if (attempt.status !== "submitted") redirect("/exam/take");

  const exam = getExam(attempt.course);
  const pub = getPublicExam(attempt.course);
  const written = gradeWritten(attempt.course, attempt.written_answers);
  const graded = attempt.coding_score !== null;
  const coding = scoreRubric(attempt.course, attempt.rubric ?? {});
  const released = settings.results_released;
  const total = written.score + (graded ? coding.total : 0);

  return (
    <>
      <section className="cover band">
        <div className="wrap split">
          <div>
            <h1>{graded ? "Your results" : "Submitted: written part checked"}</h1>
            <p style={{ marginTop: 12 }}>
              Written: <b>{written.score} / 100</b>. Coding: {graded ? <b>{coding.total} / 200</b> : "waiting for your instructor to grade it"}.
            </p>
            {attempt.auto_submit_reason && (
              <p>
                <b>Submitted automatically</b>{" "}
                {attempt.auto_submit_reason === TIME_UP_REASON ? "because the time limit ran out." : "because you left the exam page a second time."}
              </p>
            )}
            <p>
              {released
                ? "Answer keys and model solutions are released below."
                : "Item-by-item feedback and model solutions appear here once your instructor releases them."}
            </p>
          </div>
          <ScoreSheet
            rows={exam.sections.map((s, si) => ({
              label: `Section ${si + 1}`,
              marks: s.items.map((_, i) => (released ? (written.breakdown[itemKey(s.id, i)] ? "y" : "n") : "a")),
              score: written.bySection[s.id],
              max: 25,
            }))}
            coding={exam.problems.map((p) => ({ title: p.title, score: graded ? coding.byProblem[p.id] : null, max: 40 }))}
            total={graded ? total : null}
            caption={graded ? "Graded" : "Coding not graded yet"}
          />
        </div>
      </section>

      {released && (
        <section className="band">
          <div className="wrap">
            <h2>Written review</h2>
            {exam.sections.map((s, si) => (
              <div key={s.id}>
                <div className="sec-head">
                  <h3 style={{ fontSize: 22 }}>Section {si + 1} · {s.title}</h3>
                  <span className="pts">{written.bySection[s.id]} / 25</span>
                </div>
                {s.items.map((it, i) => {
                  const key = itemKey(s.id, i);
                  const v = attempt.written_answers[key];
                  return it.kind === "mc" ? (
                    <McQuestion key={key} name={key} number={i + 1} q={it.q} options={it.options} value={v} review={{ answer: it.answer, why: it.why, correct: written.breakdown[key] }} />
                  ) : (
                    <TraceQuestion key={key} name={key} number={i + 1} code={it.code} value={v} review={{ answer: it.answers[0], why: it.why, correct: written.breakdown[key] }} />
                  );
                })}
              </div>
            ))}

            <h2 style={{ marginTop: 40 }}>Coding review</h2>
            {exam.problems.map((p, n) => (
              <article className="prob" key={p.id}>
                <div>
                  <ProblemBrief problem={pub.problems[n]} number={n + 1} course={attempt.course} />
                  <p><b>Your code</b></p>
                  <pre>{attempt.code_answers[p.id] || "(no code submitted)"}</pre>
                </div>
                <div>
                  <h3>Rubric {graded && <span className="pts">· {coding.byProblem[p.id]} / 40</span>}</h3>
                  <div className="rub">
                    {p.rubric.map((r, j) => (
                      <div className="line" key={j}>
                        <span aria-hidden>{graded ? (attempt.rubric?.[p.id]?.[j] ? "✓" : "✗") : "•"}</span>
                        <span>{r.label}</span>
                        <span className="num">{r.points}</span>
                      </div>
                    ))}
                  </div>
                  <details>
                    <summary>Model solution</summary>
                    <CopyButton text={p.solution} />
                    <pre>{p.solution}</pre>
                  </details>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
