import { redirect } from "next/navigation";
import { LoginPanel } from "@/components/auth/LoginPanel";
import { getSession } from "@/lib/auth/server";
import { listSections } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getSession();
  if (session?.role === "student") redirect("/exam");
  if (session?.role === "admin") redirect(session.mustChange ? "/admin/change-password" : "/admin");

  const sections = await listSections();

  return (
    <main className="cover band" style={{ minHeight: "100svh", display: "grid", alignItems: "center" }}>
      <div className="wrap split">
        <div>
          <h1>ITE 111 & ITE 12 finals mock exam</h1>
          <p style={{ marginTop: 14 }}>
            Log in with your ID number and section. You get the exam for your course: a 100-point written part,
            checked as soon as you submit, and a 200-point coding part graded by your instructor.
          </p>
          <div className="figs" style={{ marginTop: 22 }}>
            <div className="fig"><b>100</b><span>Written: 4 sections × 25</span></div>
            <div className="fig"><b>200</b><span>Coding: 5 problems × 40</span></div>
            <div className="fig"><b>3 hrs</b><span>Suggested time</span></div>
          </div>
        </div>
        <div className="narrow" style={{ width: "100%" }}>
          <LoginPanel sections={sections.map(({ code, course, program }) => ({ code, course, program }))} />
          <p className="note" style={{ marginTop: 12, color: "var(--board-soft)" }}>
            Student-made practice material based on the course syllabi. Not an official exam.
          </p>
        </div>
      </div>
    </main>
  );
}
