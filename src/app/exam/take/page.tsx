import { redirect } from "next/navigation";
import { ExamClient } from "@/components/exam/ExamClient";
import { requireStudent } from "@/lib/auth/server";
import { getAttemptForStudent, getSettings } from "@/lib/data";
import { finalizeAttempt } from "@/lib/exam/submit";
import { TIME_UP_REASON, deadlineOf, isExpired } from "@/lib/exam/timing";
import { getPublicExam } from "@/lib/exam";

export const metadata = { title: "Take the exam" };

export default async function TakeExam() {
  const me = await requireStudent();
  const attempt = await getAttemptForStudent(me.sub);
  if (!attempt) redirect("/exam");
  if (attempt.status === "submitted") redirect("/exam/result");

  const settings = await getSettings(attempt.course);
  const deadline = deadlineOf(attempt.started_at, settings.time_limit_minutes);
  if (isExpired(deadline)) {
    await finalizeAttempt(me, null, TIME_UP_REASON);
    redirect("/exam/result");
  }

  return (
    <ExamClient
      exam={getPublicExam(attempt.course)}
      initialWritten={attempt.written_answers ?? {}}
      initialCode={attempt.code_answers ?? {}}
      initialViolations={attempt.violations?.length ?? 0}
      deadlineAt={deadline}
      serverNow={Date.now()}
    />
  );
}
