import Link from "next/link";
import { startAttempt } from "@/app/actions/exam";
import { requireStudent } from "@/lib/auth/server";
import { getAttemptForStudent, getSettings, getStudent } from "@/lib/data";
import { COURSE_LABEL, COURSE_TITLE } from "@/lib/exam/types";
import { TIME_UP_REASON, deadlineOf, formatLimit } from "@/lib/exam/timing";

const LOCK_RULES = [
  "Stay on the exam page until you submit. Switching tabs or apps, minimizing, opening notifications, locking your screen, reloading, or clicking outside the browser window all count as leaving.",
  "The first time you leave, you get one warning. The second time, your exam is submitted automatically with the answers you have.",
  "Copy, paste and right-click are turned off. Type your code directly in the boxes.",
  "Your instructor sees every time you left the page.",
  "If there is a time limit, the countdown keeps running even if you close the page, and the exam submits itself at zero.",
  "Before you start: charge your phone, turn on Do Not Disturb, and close other apps.",
];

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
            <div className="fig">
              <b>{settings.time_limit_minutes ? formatLimit(settings.time_limit_minutes) : "3 hrs"}</b>
              <span>{settings.time_limit_minutes ? "Time limit, starts when you click Start" : "Suggested time"}</span>
            </div>
          </div>
        </div>

        <div className="paper">
          {!attempt && settings.is_open && (
            <>
              <h3>Ready when you are</h3>
              <p className="note">You get one attempt, and your answers save as you type. The exam is locked while you take it:</p>
              <ol className="lockrules">
                {LOCK_RULES.map((r) => <li key={r}>{r}</li>)}
              </ol>
              <form action={startAttempt} style={{ marginTop: 6 }}>
                <label className="lockagree">
                  <input type="checkbox" name="agree" required />
                  I understand the exam lock rules.
                </label>
                <div className="row" style={{ marginTop: 14 }}>
                  <button className="btn" type="submit">Start the exam</button>
                  <Link className="btn ghost" href="/reviewer">Read the reviewer first</Link>
                </div>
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
              <p className="note">
                Started {new Date(attempt.started_at).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" })}. Your saved answers are waiting.
                {(() => {
                  const d = deadlineOf(attempt.started_at, settings.time_limit_minutes);
                  return d ? <> Time runs out at <b>{new Date(d).toLocaleTimeString("en-PH", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit" })}</b>, even while you’re away.</> : null;
                })()}
                {attempt.violations?.length ? <> <b>You have left the exam page {attempt.violations.length} time{attempt.violations.length > 1 ? "s" : ""}.</b> Opening it again counts as returning, not leaving.</> : null}
              </p>
              <Link className="btn" href="/exam/take" style={{ marginTop: 10 }}>Continue the exam</Link>
            </>
          )}
          {attempt?.status === "submitted" && (
            <>
              <h3>Submitted</h3>
              {attempt.auto_submit_reason && <p className="note"><b>Submitted automatically</b> {attempt.auto_submit_reason === TIME_UP_REASON ? "when the time limit ran out." : "because you left the exam page."}</p>}
              <p className="note">Written score: <b>{attempt.written_score} / 100</b>. Coding: {attempt.coding_score === null ? "waiting for grading" : `${attempt.coding_score} / 200`}.</p>
              <Link className="btn" href="/exam/result" style={{ marginTop: 10 }}>See my results</Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
