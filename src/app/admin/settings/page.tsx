import Link from "next/link";
import { setMaxAttempts, setTimeLimit, updateSetting } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth/server";
import { listSettings } from "@/lib/data";
import { COURSES, COURSE_LABEL, COURSE_TITLE } from "@/lib/exam/types";
import { MAX_LIMIT, MIN_LIMIT, formatLimit } from "@/lib/exam/timing";
import { MAX_ATTEMPTS_CAP, attemptLimit, formatAttempts } from "@/lib/exam/attempts";

const PRESETS = [60, 90, 120, 180];
const ATTEMPT_PRESETS = [1, 2, 3, 5];

function Attempts({ course, value }: { course: string; value: number | null }) {
  return (
    <>
      <p style={{ marginTop: 16 }}>
        Attempts per student: <span className="pill open">{formatAttempts(value)}</span>
      </p>
      <p className="note">With more than one, each student’s highest score counts. Lowering it never deletes attempts already taken.</p>
      <div className="row">
        {ATTEMPT_PRESETS.map((n) => (
          <form action={setMaxAttempts} key={n}>
            <input type="hidden" name="course" value={course} />
            <input type="hidden" name="attempts" value={n} />
            <button className={`btn small${value === n ? "" : " ghost"}`} type="submit" aria-pressed={value === n}>{n}</button>
          </form>
        ))}
        <form action={setMaxAttempts}>
          <input type="hidden" name="course" value={course} />
          <input type="hidden" name="attempts" value="none" />
          <button className={`btn small${value === null ? "" : " ghost"}`} type="submit" aria-pressed={value === null}>Unlimited</button>
        </form>
      </div>
      <form action={setMaxAttempts} className="row" style={{ marginTop: 10 }}>
        <input type="hidden" name="course" value={course} />
        <label className="note" htmlFor={`att-${course}`}>Custom</label>
        <input id={`att-${course}`} name="attempts" type="number" inputMode="numeric" min={1} max={MAX_ATTEMPTS_CAP} required defaultValue={value ?? ""} style={{ width: "6em" }} />
        <button className="btn small ghost" type="submit">Set</button>
      </form>
    </>
  );
}

function TimeLimit({ course, value }: { course: string; value: number | null }) {
  return (
    <>
      <p style={{ marginTop: 16 }}>
        Time limit: <span className={`pill ${value ? "open" : "wait"}`}>{formatLimit(value)}</span>
      </p>
      <p className="note">Each student’s countdown starts when they click Start. When it reaches zero, the exam submits itself.</p>
      <div className="row">
        {PRESETS.map((m) => (
          <form action={setTimeLimit} key={m}>
            <input type="hidden" name="course" value={course} />
            <input type="hidden" name="minutes" value={m} />
            <button className={`btn small${value === m ? "" : " ghost"}`} type="submit" aria-pressed={value === m}>{formatLimit(m)}</button>
          </form>
        ))}
        <form action={setTimeLimit}>
          <input type="hidden" name="course" value={course} />
          <input type="hidden" name="minutes" value="none" />
          <button className={`btn small${value ? " ghost" : ""}`} type="submit" aria-pressed={!value}>No limit</button>
        </form>
      </div>
      <form action={setTimeLimit} className="row" style={{ marginTop: 10 }}>
        <input type="hidden" name="course" value={course} />
        <label className="note" htmlFor={`min-${course}`}>Custom (minutes)</label>
        <input id={`min-${course}`} name="minutes" type="number" inputMode="numeric" min={MIN_LIMIT} max={MAX_LIMIT} step={5} required defaultValue={value ?? ""} style={{ width: "7em" }} />
        <button className="btn small ghost" type="submit">Set</button>
      </form>
      <p className="note" style={{ marginTop: 8 }}>Changing it also moves the deadline for students already taking the exam.</p>
    </>
  );
}

export const metadata = { title: "Settings" };

function Toggle({ course, field, value, on, off }: { course: string; field: string; value: boolean; on: string; off: string }) {
  return (
    <form action={updateSetting}>
      <input type="hidden" name="course" value={course} />
      <input type="hidden" name="field" value={field} />
      <input type="hidden" name="value" value={String(!value)} />
      <button className={`btn${value ? " ghost" : ""}`} type="submit">{value ? off : on}</button>
    </form>
  );
}

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; err?: string }> }) {
  const me = await requireAdmin();
  const [settings, sp] = await Promise.all([listSettings(), searchParams]);

  return (
    <section className="band">
      <div className="wrap">
        <h2>Exam settings</h2>
        <p className="lead">Open an exam to let students start it. Students already taking it can keep going and submit after you close it.</p>
        {sp.saved === "time" && <p className="okmsg" role="status">Time limit saved.</p>}
        {sp.saved === "attempts" && <p className="okmsg" role="status">Attempts per student saved.</p>}
        {sp.err === "attempts" && <p className="err" role="alert">Could not save attempts. Run supabase/migrations/0004_attempts.sql in Supabase first.</p>}
        {sp.err === "time" && <p className="err" role="alert">Could not save the time limit. Run supabase/migrations/0003_time_limit.sql in Supabase first.</p>}
        <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(18em, 1fr))" }}>
          {COURSES.map((c) => {
            const s = settings.find((x) => x.course === c) ?? { is_open: false, results_released: false, time_limit_minutes: null, max_attempts: 1 };
            return (
              <div className="card" key={c}>
                <span className="tag">{COURSE_LABEL[c]}</span>
                <h3>{COURSE_TITLE[c]}</h3>
                <p style={{ marginTop: 12 }}>
                  Exam: <span className={`pill ${s.is_open ? "open" : "wait"}`}>{s.is_open ? "Open" : "Closed"}</span>
                </p>
                <Toggle course={c} field="is_open" value={s.is_open} on="Open the exam" off="Close the exam" />
                <p style={{ marginTop: 16 }}>
                  Answer keys and solutions: <span className={`pill ${s.results_released ? "open" : "wait"}`}>{s.results_released ? "Released" : "Hidden"}</span>
                </p>
                <p className="note">Release only after everyone has used their attempts. Students who still have attempts left could see the answers before retaking.</p>
                <Toggle course={c} field="results_released" value={s.results_released} on="Release answers" off="Hide answers" />
                <TimeLimit course={c} value={s.time_limit_minutes ?? null} />
                <Attempts course={c} value={attemptLimit(s)} />
              </div>
            );
          })}
        </div>

        <div className="panel" style={{ marginTop: 28 }}>
          <h3>Your account</h3>
          <p className="note">Signed in as {me.sub}.</p>
          <Link className="btn ghost" href="/admin/change-password">Change password</Link>
        </div>
      </div>
    </section>
  );
}
