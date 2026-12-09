import Link from "next/link";
import { startAttempt } from "@/app/actions/exam";
import { requireStudent } from "@/lib/auth/server";
import { getAttemptForStudent, getSettings, getStudent } from "@/lib/data";
import { COURSE_LABEL, COURSE_TITLE } from "@/lib/exam/types";

export const metadata = { title: "My exam" };

export default async function ExamHome({ searchParams }: { searchParams: Promise<{ closed?: string }> }) {
  const me = await requireStudent();
  const [student, attempt, settings, sp] = await Promise.all([
    getStudent(me.sub),
    getAttemptForStudent(me.sub),
    getSettings(me.course),
    searchParams,
  ]);

  return (
    <section className="cover band">
      <div className="wrap split">
        <div>
          <span className="tag alt">{COURSE_LABEL[me.course]} · {me.section}</span>
          <h1>Hello, {student?.first_name ?? me.sub}</h1>
          <p style={{ marginTop: 12 }}>
            {COURSE_TITLE[me.course]} finals mock exam: looping, functions{me.course === "ITE12" ? " and recursion" : ""}, arrays and strings.
          </p>
          <div className="figs" style={{ marginTop: 20 }}>
            <div className="fig"><b>100</b><span>Written, checked on submit</span></div>
            <div className="fig"><b>200</b><span>Coding, graded by your instructor</span></div>
            <div className="fig"><b>3 hrs</b><span>Suggested time</span></div>
          </div>
        </div>

        <div className="paper">
          {!attempt && settings.is_open && (
            <>
              <h3>Ready when you are</h3>
              <p className="note">You get one attempt. Answers save as you type, so you can close the tab and come back before you submit.</p>
              <form action={startAttempt} className="row" style={{ marginTop: 14 }}>
                <button className="btn" type="submit">Start the exam</button>
                <Link className="btn ghost" href="/reviewer">Read the reviewer first</Link>
              </form>
            </>
          )}
          {!attempt && !settings.is_open && (
            <>
              <h3>The exam isn’t open yet</h3>
              <p className="note">
                {sp.closed ? "Your instructor hasn’t opened the exam. " : ""}Use the reviewer while you wait, then come back to this page.
              </p>
              <Link className="btn" href="/reviewer" style={{ marginTop: 10 }}>Open the reviewer</Link>
            </>
          )}
          {attempt?.status === "in_progress" && (
            <>
              <h3>Exam in progress</h3>
              <p className="note">Started {new Date(attempt.started_at).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" })}. Your saved answers are waiting.</p>
              <Link className="btn" href="/exam/take" style={{ marginTop: 10 }}>Continue the exam</Link>
            </>
          )}
          {attempt?.status === "submitted" && (
            <>
              <h3>Submitted</h3>
              <p className="note">Written score: <b>{attempt.written_score} / 100</b>. Coding: {attempt.coding_score === null ? "waiting for grading" : `${attempt.coding_score} / 200`}.</p>
              <Link className="btn" href="/exam/result" style={{ marginTop: 10 }}>See my results</Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
