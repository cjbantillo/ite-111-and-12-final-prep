"use client";

import { useActionState, useEffect, useRef } from "react";
import { addStudent } from "@/app/actions/admin";
import { COURSE_LABEL, type Course } from "@/lib/exam/types";

export function AddStudentForm({ sections }: { sections: { code: string; course: Course; program: string }[] }) {
  const [state, action, pending] = useActionState(addStudent, undefined);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);

  return (
    <form ref={form} action={action} className="panel">
      <h3>Add a student</h3>
      <p className="note">For late enrollees or anyone missing from a class list.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(12em, 1fr))", gap: "0 14px", marginTop: 10 }}>
        <label className="field">ID number<input id="add-id" name="id_number" type="text" required placeholder="261-01234" /></label>
        <label className="field">
          Section
          <select id="add-section" name="section_code" required defaultValue="">
            <option value="" disabled>Choose</option>
            {sections.map((s) => (
              <option key={s.code} value={s.code}>{COURSE_LABEL[s.course]} · {s.code}</option>
            ))}
          </select>
        </label>
        <label className="field">Last name<input id="add-last" name="last_name" type="text" required /></label>
        <label className="field">First name<input id="add-first" name="first_name" type="text" required /></label>
        <label className="field">Middle name<input id="add-middle" name="middle_name" type="text" /></label>
        <label className="field">Extra name<input id="add-extra" name="extra_name" type="text" placeholder="JR." /></label>
      </div>
      <button className="btn" type="submit" disabled={pending}>{pending ? "Adding…" : "Add student"}</button>
      {state?.error && <p className="err" role="alert">{state.error}</p>}
      {state?.ok && <p className="okmsg" role="status">{state.ok}</p>}
    </form>
  );
}
