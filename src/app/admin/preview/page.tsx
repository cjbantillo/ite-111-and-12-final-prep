import Link from "next/link";
import { requireAdmin } from "@/lib/auth/server";
import { COURSES, COURSE_LABEL, COURSE_TITLE } from "@/lib/exam/types";

export const metadata = { title: "Try the exam" };

export default async function PreviewIndex() {
  await requireAdmin();
  return (
    <section className="band">
      <div className="wrap">
        <h2>Try the exam</h2>
        <p className="lead">
          Take either exam exactly as students see it. Nothing is saved to the results; your draft stays in this browser.
          Press <b>Check answers and show key</b> at any time to see your score, every correct answer with its explanation,
          and the model solutions.
        </p>
        <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(18em, 1fr))" }}>
          {COURSES.map((c) => (
            <div className="card" key={c}>
              <span className="tag">{COURSE_LABEL[c]}</span>
              <h3>{COURSE_TITLE[c]}</h3>
              <p className="note">100 written points in 4 sections, 5 coding problems worth 200.</p>
              <Link className="btn" href={`/admin/preview/${c}`}>Try the {COURSE_LABEL[c]} exam</Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
