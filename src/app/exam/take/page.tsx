import { redirect } from "next/navigation";
import { ExamClient } from "@/components/exam/ExamClient";
import { requireStudent } from "@/lib/auth/server";
import { getAttemptForStudent } from "@/lib/data";
import { getPublicExam } from "@/lib/exam";

export const metadata = { title: "Take the exam" };

export default async function TakeExam() {
  const me = await requireStudent();
  const attempt = await getAttemptForStudent(me.sub);
  if (!attempt) redirect("/exam");
  if (attempt.status === "submitted") redirect("/exam/result");

  return (
    <ExamClient
      exam={getPublicExam(attempt.course)}
      initialWritten={attempt.written_answers ?? {}}
      initialCode={attempt.code_answers ?? {}}
      initialViolations={attempt.violations?.length ?? 0}
    />
  );
}
