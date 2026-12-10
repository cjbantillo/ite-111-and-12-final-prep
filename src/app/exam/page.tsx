import Link from "next/link";
import { startAttempt } from "@/app/actions/exam";
import { requireStudent } from "@/lib/auth/server";
import { getSettings, getStudent, listAttemptsForStudent } from "@/lib/data";
import { attemptLimit, attemptScore, bestAttempt } from "@/lib/exam/attempts";
import { COURSE_LABEL, COURSE_TITLE } from "@/lib/exam/types";
import { TIME_UP_REASON, deadlineOf, formatLimit } from "@/lib/exam/timing";

const LOCK_RULES = [
  "Stay on the exam page until you submit. Switching tabs or apps, minimizing, opening notifications, locking your screen, reloading, or clicking outside the browser window all count as leaving.",
  "The first time you leave, you get one warning. The second time, your exam is submitted automatically with the answers you have.",
  "Copy, paste and right-click are turned off. Type your code in the boxes and use the Run button under each one to compile and test it. You don’t need another app.",
  "Your instructor sees every time you left the page.",
  "If there is a time limit, the countdown keeps running even if you close the page, and the exam submits itself at zero.",
  "Before you start: charge your phone, turn on Do Not Disturb, and close other apps.",
];

export const metadata = { title: "My exam" };

const when = (iso: string) => new Date(iso).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" });

export default async function ExamHome({ searchParams }: { searchParams: Promise<{ closed?: string; limit?: string }> }) {
  const me = await requireStudent();
  const [student, attempts, settings, sp] = await Promise.all([
    getStudent(me.sub),
    listAttemptsForStudent(me.sub),
    getSettings(me.course),
    searchParams,
  ]);
  const open = attempts.find((a) => a.status === "in_progress") ?? null;
  const done = attempts.filter((a) => a.status === "submitted");
  const best = bestAttempt(attempts);
  const limit = attemptLimit(settings);
  const left = limit === null ? Infinity : Math.max(0, limit - attempts.length);
  const canStart = !open && left > 0 && settings.is_open;
  const nextNo = attempts.length + 1;
  const ofLimit = limit === null ? "" : ` of ${limit}`;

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
            <div className="fig"><b>{limit === null ? "∞" : limit}</b><span>{limit === 1 ? "Attempt" : "Attempts, best score counts"}</span></div>
            <div className="fig">
              <b>{settings.time_limit_minutes ? formatLimit(settings.time_limit_minutes) : "3 hrs"}</b>
              <span>{settings.time_limit_minutes ? "Time limit, starts when you click Start" : "Suggested time"}</span>
            </div>
          </div>
        </div>

        <div className="paper">
          {open && (
            <>
              <h3>Attempt {attempts.indexOf(open) + 1}{ofLimit} in progress</h3>
              <p className="note">
                Started {when(open.started_at)}. Your saved answers are waiting.
                {(() => {
                  const d = deadlineOf(open.started_at, settings.time_limit_minutes);
                  return d ? <> Time runs out at <b>{new Date(d).toLocaleTimeString("en-PH", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit" })}</b>, even while you’re away.</> : null;
                })()}
                {open.violations?.length ? <> <b>You have left the exam page {open.violations.length} time{open.violations.length > 1 ? "s" : ""}.</b> Opening it again counts as returning, not leaving.</> : null}
              </p>
              <Link className="btn" href="/exam/take" style={{ marginTop: 10 }}>Continue the exam</Link>
            </>
          )}

          {canStart && (
            <>
              <h3>{attempts.length ? `Ready for attempt ${nextNo}${ofLimit}?` : "Ready when you are"}</h3>
              <p className="note">
                {limit === null
                  ? "You can take the exam as many times as you like; your best score counts."
                  : limit === 1
                    ? "You get one attempt."
                    : `You have ${left} attempt${left > 1 ? "s" : ""} left; your best score counts.`}{" "}
                Your answers save as you type. The exam is locked while you take it:
              </p>
              <ol className="lockrules">
                {LOCK_RULES.map((r) => <li key={r}>{r}</li>)}
              </ol>
              <form action={startAttempt} style={{ marginTop: 6 }}>
                <label className="lockagree">
                  <input type="checkbox" name="agree" required />
                  I understand the exam lock rules.
                </label>
                <div className="row" style={{ marginTop: 14 }}>
                  <button className="btn" type="submit">{attempts.length ? `Start attempt ${nextNo}` : "Start the exam"}</button>
                  <Link className="btn ghost" href="/reviewer">Read the reviewer first</Link>
                </div>
              </form>
            </>
          )}

          {!open && !canStart && (
            <>
              <h3>
                {left === 0 ? (attempts.length > 1 ? `You’ve used all ${attempts.length} attempts` : "Submitted") : attempts.length ? "The exam is closed" : "The exam isn’t open yet"}
              </h3>
              <p className="note">
                {left === 0
                  ? sp.limit ? "You have no attempts left." : "Thanks for taking the mock exam."
                  : <>{sp.closed ? "Your instructor hasn’t opened the exam. " : ""}Use the reviewer while you wait, then come back to this page.</>}
              </p>
              {!attempts.length && <Link className="btn" href="/reviewer" style={{ marginTop: 10 }}>Open the reviewer</Link>}
            </>
          )}

          {done.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <h4 style={{ margin: "0 0 6px" }}>{done.length > 1 ? "Your attempts" : "Your result"}</h4>
              <ul className="attlist">
                {attempts.map((a, i) =>
                  a.status !== "submitted" ? null : (
                    <li key={a.id} className={a === best && done.length > 1 ? "best" : ""}>
                      <Link href={`/exam/result?n=${i + 1}`}>
                        <b>Attempt {i + 1}</b>
                        <span>
                          Written {a.written_score}/100 · Coding {a.coding_score === null ? "not graded yet" : `${a.coding_score}/200`}
                          {a.auto_submit_reason ? (a.auto_submit_reason === TIME_UP_REASON ? " · time ran out" : " · auto-submitted") : ""}
                        </span>
                        {a === best && done.length > 1 && <em>Counts · {attemptScore(a)}</em>}
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
