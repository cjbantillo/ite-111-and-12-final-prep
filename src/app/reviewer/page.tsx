import Link from "next/link";
import { redirect } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { ReviewerNav } from "@/components/reviewer/ui/ReviewerNav";
import { LoopsSection } from "@/components/reviewer/sections/LoopsSection";
import { FunctionsSection } from "@/components/reviewer/sections/FunctionsSection";
import { RecursionSection } from "@/components/reviewer/sections/RecursionSection";
import { ArraysSection } from "@/components/reviewer/sections/ArraysSection";
import { StringsSection } from "@/components/reviewer/sections/StringsSection";
import { TwoDSection } from "@/components/reviewer/sections/TwoDSection";
import { OptimizeSection } from "@/components/reviewer/sections/OptimizeSection";
import { COURSE_LABEL } from "@/lib/exam/types";
import { getSession } from "@/lib/auth/server";
import { getAttemptForStudent } from "@/lib/data";
import "./reviewer.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reviewer" };

const NAV = [
  { id: "loops", label: "Loops" },
  { id: "functions", label: "Functions" },
  { id: "recursion", label: "Recursion", ite12: true },
  { id: "arrays", label: "Arrays" },
  { id: "strings", label: "Strings" },
  { id: "arrays2d", label: "2D arrays", ite12: true },
  { id: "optimize", label: "Optimization", ite12: true },
];

export default async function ReviewerPage() {
  const session = await getSession();
  if (!session) redirect("/");
  const student = session.role === "student";
  const attempt = student ? await getAttemptForStudent(session.sub) : null;
  const links = student
    ? [{ href: "/exam", label: "My exam" }, { href: "/reviewer", label: "Reviewer" }]
    : [{ href: "/admin", label: "Dashboard" }, { href: "/reviewer", label: "Reviewer" }];

  const courseNote = !student
    ? "You are viewing every topic as the admin."
    : session.course === "ITE12"
      ? "All seven topics are on your exam."
      : "Topics 1, 2, 4 and 5 are on your exam. Those marked ITE 12 are optional extra practice.";

  // Closed during an exam, so it can't be used as notes.
  if (attempt?.status === "in_progress") {
    return (
      <>
        <TopBar who={session.sub} links={links} />
        <section className="cover band">
          <div className="wrap">
            <h1>The reviewer is closed during your exam</h1>
            <p style={{ marginTop: 12 }}>It opens again after you submit.</p>
            <Link className="btn" href="/exam/take" style={{ marginTop: 12 }}>Back to my exam</Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <div className="rv-page">
      <TopBar who={session.sub} links={links} />
      <header className="cover rv-hero">
        <div className="wrap">
          <span className="tag alt">Finals reviewer</span>
          <h1>See your C code run, one step at a time</h1>
          <p>
            Every topic has a short explanation, examples with real output, an animated lab you can change and replay,
            a bug hunt and a few practice questions. Play an animation, or step through it with the ← and → keys.
          </p>
          <div className="rv-hero-meta">
            {student && <span>Course: <b>{COURSE_LABEL[session.course]}</b></span>}
            <span>{courseNote}</span>
          </div>
        </div>
      </header>

      <ReviewerNav items={NAV} />

      <main>
        <LoopsSection />
        <FunctionsSection />
        <RecursionSection />
        <ArraysSection />
        <StringsSection />
        <TwoDSection />
        <OptimizeSection />

        <section className="band rv-end">
          <div className="wrap">
            <h2>Ready to test yourself?</h2>
            <p className="lead">The mock exam has 100 written points and 200 points of coding.</p>
            <Link className="btn" href={student ? "/exam" : "/admin/preview"}>
              {student ? "Go to the mock exam" : "Try the exam as admin"}
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
