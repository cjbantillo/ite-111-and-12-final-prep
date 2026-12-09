import Link from "next/link";
import { updateSetting } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth/server";
import { listSettings } from "@/lib/data";
import { COURSES, COURSE_LABEL, COURSE_TITLE } from "@/lib/exam/types";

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

export default async function SettingsPage() {
  const me = await requireAdmin();
  const settings = await listSettings();

  return (
    <section className="band">
      <div className="wrap">
        <h2>Exam settings</h2>
        <p className="lead">Open an exam to let students start it. Students already taking it can keep going and submit after you close it.</p>
        <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(18em, 1fr))" }}>
          {COURSES.map((c) => {
            const s = settings.find((x) => x.course === c) ?? { is_open: false, results_released: false };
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
                <p className="note">Release only after everyone has submitted, or early finishers can share the answers.</p>
                <Toggle course={c} field="results_released" value={s.results_released} on="Release answers" off="Hide answers" />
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
