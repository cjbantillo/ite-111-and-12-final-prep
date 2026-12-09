import { TopBar } from "@/components/layout/TopBar";
import { requireStudent } from "@/lib/auth/server";
import { getStudent } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const me = await requireStudent();
  const student = await getStudent(me.sub);
  const who = student ? `${student.first_name} ${student.last_name} · ${me.section}` : me.sub;
  return (
    <>
      <TopBar who={who} links={[{ href: "/exam", label: "My exam" }, { href: "/reviewer", label: "Reviewer" }]} />
      <main>{children}</main>
    </>
  );
}
