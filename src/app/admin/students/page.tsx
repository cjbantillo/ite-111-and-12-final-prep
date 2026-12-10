import { removeStudent, resetStudentAttempts } from "@/app/actions/admin";
import { AddStudentForm } from "@/components/admin/AddStudentForm";
import { ConfirmSubmit } from "@/components/ui/ConfirmSubmit";
import { requireAdmin } from "@/lib/auth/server";
import { COURSE_LABEL } from "@/lib/exam/types";
import { STATE_CLASS, STATE_LABEL, getResults } from "@/lib/results";

export const metadata = { title: "Students" };

export default async function StudentsPage() {
  await requireAdmin();
  const { rows, sections } = await getResults();

  return (
    <section className="band">
      <div className="wrap">
        <h2>Class lists</h2>
        <p className="lead">
          {rows.length} students in {sections.length} sections. Students log in with their ID number and section only.
        </p>
        <AddStudentForm sections={sections.map(({ code, course, program }) => ({ code, course, program }))} />

        {sections.map((sec) => {
          const list = rows.filter((r) => r.student.section_code === sec.code);
          return (
            <div key={sec.code} id={sec.code} style={{ marginTop: 32 }}>
              <div className="sec-head">
                <h3 style={{ fontSize: 22 }}>{COURSE_LABEL[sec.course]} · {sec.code}</h3>
                <span className="pts">{sec.program} · {list.length} students</span>
              </div>
              <div className="scroll">
                <table className="stack">
                  <thead>
                    <tr><th className="num">No.</th><th>ID number</th><th>Name</th><th>Status</th><th></th></tr>
                  </thead>
                  <tbody>
                    {list.map((r, i) => (
                      <tr key={r.student.id_number}>
                        <td data-l="No." className="num">{i + 1}</td>
                        <td data-l="ID" className="mono">{r.student.id_number}</td>
                        <td data-l="Name">{r.name}</td>
                        <td data-l="Status"><span className={`pill ${STATE_CLASS[r.state]}`}>{STATE_LABEL[r.state]}</span></td>
                        <td data-l="">
                          <div className="row">
                            {r.attempts.length > 0 && (
                              <form action={resetStudentAttempts}>
                                <input type="hidden" name="id_number" value={r.student.id_number} />
                                <input type="hidden" name="back" value={`/admin/students#${sec.code}`} />
                                <ConfirmSubmit small label={r.attempts.length > 1 ? `Reset all ${r.attempts.length} attempts` : "Reset attempt"} />
                              </form>
                            )}
                            {!r.attempts.length && (
                              <form action={removeStudent}>
                                <input type="hidden" name="id_number" value={r.student.id_number} />
                                <ConfirmSubmit small label="Remove" />
                              </form>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
