import { redirect } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { Reviewer } from "@/components/reviewer/Reviewer";
import { getSession } from "@/lib/auth/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reviewer" };

export default async function ReviewerPage() {
  const session = await getSession();
  if (!session) redirect("/");
  const links =
    session.role === "student"
      ? [{ href: "/exam", label: "My exam" }, { href: "/reviewer", label: "Reviewer" }]
      : [{ href: "/admin", label: "Dashboard" }, { href: "/reviewer", label: "Reviewer" }];

  return (
    <>
      <TopBar who={session.sub} links={links} />
      <main className="band">
        <div className="wrap">
          <h2>Reviewer: what you must know cold</h2>
          <p className="lead">One card per finals topic. ITE 12-only items (recursion, 2D arrays, loop optimization) are marked in red.</p>
          <Reviewer />
        </div>
      </main>
    </>
  );
}
