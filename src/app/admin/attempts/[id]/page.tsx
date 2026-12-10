import Link from "next/link";
import { notFound } from "next/navigation";
import { resetAttempt } from "@/app/actions/admin";
import { GradeForm } from "@/components/admin/GradeForm";
import { ConfirmSubmit } from "@/components/ui/ConfirmSubmit";
import { requireAdmin } from "@/lib/auth/server";
import { getAttempt, getSettings, getStudent, listAttemptsForStudent } from "@/lib/data";
import { attemptScore, bestAttempt } from "@/lib/exam/attempts";
import { deadlineOf, formatLimit } from "@/lib/exam/timing";
import { fullName } from "@/lib/db-types";
import { getExam, gradeWritten } from "@/lib/exam";
import { VIOLATION_REASONS } from "@/lib/exam/lockdown";
import { COURSE_LABEL, OPTION_LETTER, itemKey } from "@/lib/exam/types";

export const metadata = { title: "Grade attempt" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fmt = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" }) : "–";

export default async function GradeAttempt({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const attempt = await getAttempt(id);
  if (!attempt) notFound();
  const [student, settings, all] = await Promise.all([getStudent(attempt.student_id), getSettings(attempt.course), listAttemptsForStudent(attempt.student_id)]);
  const number = all.findIndex((a) => a.id === attempt.id) + 1;
  const best = bestAttempt(all);
  const deadline = deadlineOf(attempt.started_at, settings.time_limit_minutes);
  const exam = getExam(attempt.course);
  const written = gradeWritten(attempt.course, attempt.written_answers ?? {});
  const submitted = attempt.status === "submitted";

  return (
    <>
      <section className="cover band">
        <div className="wrap">
          <Link href={`/admin?section=${student?.section_code ?? ""}`} style={{ color: "var(--board-soft)" }}>← Back to results</Link>
          <h1 style={{ marginTop: 10 }}>
            {student ? fullName(student) : attempt.student_id}
            {all.length > 1 && <span style={{ fontWeight: 400 }}> · attempt {number} of {all.length}</span>}
          </h1>
          {all.length > 1 && (
            <nav className="row" aria-label="This student's attempts" style={{ marginTop: 10 }}>
              {all.map((a, i) => (
                <Link
                  key={a.id}
                  href={`/admin/attempts/${a.id}`}
                  className={`btn small${a.id === attempt.id ? "" : " ghost"}`}
                  aria-current={a.id === attempt.id ? "page" : undefined}
                  style={a.id === attempt.id ? undefined : { color: "var(--board-ink)", borderColor: "#4f7a68" }}
                >
                  {i + 1}: {a.status === "in_progress" ? "in progress" : `${attemptScore(a)} pts${a.coding_score === null ? " (coding ungraded)" : ""}`}
                  {best?.id === a.id ? " · counts" : ""}
                </Link>
              ))}
            </nav>
          )}
          <p style={{ marginTop: 8 }}>
            {attempt.student_id} · {student?.section_code} · {COURSE_LABEL[attempt.course]} · started {fmt(attempt.started_at)} · submitted {fmt(attempt.submitted_at)}
          </p>
          <div className="figs" style={{ marginTop: 18 }}>
            <div className="fig"><b>{submitted ? written.score : "–"}</b><span>Written / 100{submitted ? "" : " (not submitted)"}</span></div>
            <div className="fig"><b>{attempt.coding_score ?? "–"}</b><span>Coding / 200</span></div>
            {exam.sections.map((s, si) => (
              <div className="fig" key={s.id}><b>{written.bySection[s.id]}</b><span>Section {si + 1} / 25</span></div>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="panel" style={{ marginBottom: 32 }}>
            <h3>Time and exam lock</h3>
            <p className="note">
              Time limit: {formatLimit(settings.time_limit_minutes)}
              {deadline ? <> · deadline {fmt(new Date(deadline).toISOString())}</> : null}
            </p>
            {attempt.auto_submit_reason && <p><span className="pill live">Auto-submitted</span> {attempt.auto_submit_reason}</p>}
            {attempt.violations?.length ? (
              <ol className="note" style={{ margin: 0, paddingLeft: 20 }}>
                {attempt.violations.map((v) => (
                  <li key={v.id}>{fmt(v.at)}: {VIOLATION_REASONS[v.reason] ?? v.reason}</li>
                ))}
              </ol>
            ) : (
              <p className="note" style={{ margin: 0 }}>The student never left the exam page.</p>
            )}
          </div>

          <h2>Coding</h2>
          {!submitted && <p className="lead">The student is still taking the exam. You can read their saved work; grading opens after they submit.</p>}
          <GradeForm attemptId={attempt.id} problems={exam.problems} code={attempt.code_answers ?? {}} initial={attempt.rubric ?? {}} editable={submitted} />

          <h2 style={{ marginTop: 40 }}>Written answers</h2>
          <div className="scroll">
            <table className="stack">
              <thead>
                <tr><th>Item</th><th>Student answer</th><th>Key</th><th>Result</th></tr>
              </thead>
              <tbody>
                {exam.sections.map((s, si) =>
                  s.items.map((it, i) => {
                    const key = itemKey(s.id, i);
                    const v = attempt.written_answers?.[key];
                    const shown = v === undefined || v === "" ? "—" : it.kind === "mc" ? OPTION_LETTER(Number(v)) : v;
                    return (
                      <tr key={key}>
                        <td data-l="Item">S{si + 1}·{i + 1} {it.kind === "trace" ? "(trace)" : ""}</td>
                        <td data-l="Answer" className="mono">{shown}</td>
                        <td data-l="Key" className="mono">{it.kind === "mc" ? OPTION_LETTER(it.answer) : it.answers[0]}</td>
                        <td data-l="Result">{written.breakdown[key] ? <span className="pill done">Correct</span> : <span className="pill live">Wrong</span>}</td>
                      </tr>
                    );
                  }),
                )}
              </tbody>
            </table>
          </div>

          <div className="panel" style={{ marginTop: 32 }}>
            <h3>Delete this attempt</h3>
            <p className="note">Deletes this attempt, including its answers and grades, and gives the student one attempt back. This can’t be undone.</p>
            <form action={resetAttempt}>
              <input type="hidden" name="attemptId" value={attempt.id} />
              <input type="hidden" name="back" value={`/admin?section=${student?.section_code ?? ""}`} />
              <ConfirmSubmit label="Delete attempt" />
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
