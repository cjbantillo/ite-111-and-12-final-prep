"use client";

import { useActionState, useState } from "react";
import { loginAdmin, loginStudent } from "@/app/actions/auth";
import { COURSE_LABEL, type Course } from "@/lib/exam/types";

type SectionOption = { code: string; course: Course; program: string };

export function LoginPanel({ sections }: { sections: SectionOption[] }) {
  const [tab, setTab] = useState<"student" | "admin">("student");
  const [studentState, studentAction, studentPending] = useActionState(loginStudent, undefined);
  const [adminState, adminAction, adminPending] = useActionState(loginAdmin, undefined);

  return (
    <div className="paper">
      <div className="tabs" role="tablist" aria-label="Login type">
        <button type="button" role="tab" aria-selected={tab === "student"} onClick={() => setTab("student")}>Student</button>
        <button type="button" role="tab" aria-selected={tab === "admin"} onClick={() => setTab("admin")}>Instructor</button>
      </div>

      {tab === "student" ? (
        <form action={studentAction} role="tabpanel">
          <label className="field">
            ID number
            <input id="student-id" name="id" type="text" inputMode="numeric" autoComplete="username" placeholder="261-01234" required />
          </label>
          <label className="field">
            Section
            <select id="student-section" name="section" required defaultValue="">
              <option value="" disabled>Choose your section</option>
              {sections.map((s) => (
                <option key={s.code} value={s.code}>
                  {COURSE_LABEL[s.course]} · {s.code} ({s.program})
                </option>
              ))}
            </select>
          </label>
          <button className="btn" type="submit" disabled={studentPending} style={{ width: "100%" }}>
            {studentPending ? "Checking…" : "Start reviewing"}
          </button>
          {studentState?.error && <p className="err" role="alert">{studentState.error}</p>}
        </form>
      ) : (
        <form action={adminAction} role="tabpanel">
          <label className="field">
            Admin ID
            <input id="admin-id" name="id" type="text" autoComplete="username" placeholder="M26-000" required />
          </label>
          <label className="field">
            Password
            <input id="admin-password" name="password" type="password" autoComplete="current-password" required />
          </label>
          <button className="btn" type="submit" disabled={adminPending} style={{ width: "100%" }}>
            {adminPending ? "Signing in…" : "Sign in"}
          </button>
          {adminState?.error && <p className="err" role="alert">{adminState.error}</p>}
        </form>
      )}
    </div>
  );
}
