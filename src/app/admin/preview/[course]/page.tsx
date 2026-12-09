import Link from "next/link";
import { notFound } from "next/navigation";
import { ExamClient } from "@/components/exam/ExamClient";
import { requireAdmin } from "@/lib/auth/server";
import { getSettings } from "@/lib/data";
import { getPublicExam } from "@/lib/exam";
import { formatLimit } from "@/lib/exam/timing";
import { COURSES, COURSE_LABEL, type Course } from "@/lib/exam/types";

export const metadata = { title: "Exam preview" };

export default async function PreviewExam({ params }: { params: Promise<{ course: string }> }) {
  await requireAdmin();
  const { course } = await params;
  if (!COURSES.includes(course as Course)) notFound();
  const c = course as Course;
  const settings = await getSettings(c);

  return (
    <>
      <section className="cover band" style={{ paddingBlock: 20 }}>
        <div className="wrap row" style={{ justifyContent: "space-between" }}>
          <div>
            <span className="tag alt">Preview · not saved to results</span>
            <h2 style={{ margin: 0 }}>{COURSE_LABEL[c]} exam, as students see it</h2>
            <p className="note" style={{ margin: "6px 0 0" }}>Time limit: {formatLimit(settings.time_limit_minutes)}. The preview timer starts when this page loads.</p>
          </div>
          <div className="row">
            {COURSES.filter((x) => x !== c).map((x) => (
              <Link key={x} className="btn ghost" style={{ color: "var(--board-ink)", borderColor: "#4f7a68" }} href={`/admin/preview/${x}`}>
                Switch to {COURSE_LABEL[x]}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <ExamClient exam={getPublicExam(c)} mode="preview" timeLimitMinutes={settings.time_limit_minutes ?? null} />
    </>
  );
}
