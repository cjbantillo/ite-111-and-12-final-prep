import Link from "next/link";
import { COURSE_LABEL } from "@/lib/exam/types";
import { STATE_CLASS, STATE_LABEL, getResults } from "@/lib/results";

export const metadata = { title: "Results" };

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ section?: string; pw?: string }> }) {
  const sp = await searchParams;
  const { rows, sections } = await getResults(sp.section || undefined);
  const count = (s: string) => rows.filter((r) => r.state === s).length;
  const submitted = rows.filter((r) => r.written !== null);
  const avgWritten = submitted.length ? submitted.reduce((t, r) => t + (r.written ?? 0), 0) / submitted.length : null;
  const graded = rows.filter((r) => r.total !== null);
  const passing = graded.filter((r) => r.grade !== "5.0").length;

  return (
    <>
      <section className="cover band">
        <div className="wrap">
          {sp.pw === "changed" && <p className="okmsg" style={{ color: "#9be3bd" }}>Password changed.</p>}
          <h1>{count("submitted") ? `${count("submitted")} submitted exam${count("submitted") === 1 ? "" : "s"} waiting for coding grades` : "Results"}</h1>
          <p style={{ marginTop: 10 }}>{sp.section ? `Section ${sp.section}` : "All sections"} · {rows.length} students</p>
          <div className="figs" style={{ marginTop: 18 }}>
            <div className="fig"><b>{count("not_started")}</b><span>Not started</span></div>
            <div className="fig"><b>{count("in_progress")}</b><span>Taking now</span></div>
            <div className="fig"><b>{count("submitted")}</b><span>To grade</span></div>
            <div className="fig"><b>{count("graded")}</b><span>Graded</span></div>
            <div className="fig"><b>{avgWritten === null ? "–" : avgWritten.toFixed(1)}</b><span>Average written / 100</span></div>
            <div className="fig"><b>{graded.length ? `${passing}/${graded.length}` : "–"}</b><span>Passing (≥ 60%)</span></div>
          </div>
        </div>
      </section>

      <nav className="subnav" aria-label="Filter by section">
        <div className="wrap">
          <Link href="/admin" aria-current={!sp.section ? "page" : undefined}>All</Link>
          {sections.map((s) => (
            <Link key={s.code} href={`/admin?section=${s.code}`} aria-current={sp.section === s.code ? "page" : undefined}>
              {COURSE_LABEL[s.course]} · {s.code}
            </Link>
          ))}
          <span className="spacer" />
          <a href={`/admin/export${sp.section ? `?section=${sp.section}` : ""}`}>Download CSV</a>
        </div>
      </nav>

      <section className="band">
        <div className="wrap scroll">
          <table className="stack">
            <thead>
              <tr>
                <th>ID number</th><th>Name</th><th>Section</th><th>Status</th><th className="num">Attempts</th>
                <th className="num">Written</th><th className="num">Coding</th><th className="num">Total</th><th className="num">Grade</th><th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.student.id_number}>
                  <td data-l="ID" className="mono">{r.student.id_number}</td>
                  <td data-l="Name">{r.name}</td>
                  <td data-l="Section">{r.student.section_code}</td>
                  <td data-l="Status">
                    <span className={`pill ${STATE_CLASS[r.state]}`}>{STATE_LABEL[r.state]}</span>
                    {r.toGrade > 1 && <> <span className="pill live">{r.toGrade} to grade</span></>}
                    {r.autoSubmitted && <> <span className="pill live">Auto-submitted</span></>}
                    {!!r.leaves && <> <span className="pill wait" title="Times the student left the exam page, all attempts">Left page {r.leaves}×</span></>}
                  </td>
                  <td data-l="Attempts" className="num">{r.attempts.length || "–"}</td>
                  <td data-l="Written" className="num">{r.written ?? "–"}</td>
                  <td data-l="Coding" className="num">{r.coding ?? "–"}</td>
                  <td data-l="Total" className="num">{r.total ?? "–"}</td>
                  <td data-l="Grade" className="num">{r.grade ?? "–"}</td>
                  <td data-l="">
                    {r.attempt && r.state !== "in_progress" && (
                      <Link className="btn ghost small" href={`/admin/attempts/${r.attempt.id}`}>{r.state === "graded" ? "Review" : "Grade"}</Link>
                    )}
                    {r.attempt && r.state === "in_progress" && (
                      <Link className="btn ghost small" href={`/admin/attempts/${r.attempt.id}`}>View</Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <p className="note" style={{ marginTop: 16 }}>No students in this section yet. Add them on the Students page.</p>}
        </div>
      </section>
    </>
  );
}
