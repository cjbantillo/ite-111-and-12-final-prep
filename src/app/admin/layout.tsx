import { TopBar } from "@/components/layout/TopBar";
import { requireAdmin } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const me = await requireAdmin({ allowMustChange: true });
  const links = me.mustChange
    ? []
    : [
        { href: "/admin", label: "Results" },
        { href: "/admin/students", label: "Students" },
        { href: "/admin/preview", label: "Try exam" },
        { href: "/admin/settings", label: "Settings" },
        { href: "/reviewer", label: "Reviewer" },
      ];
  return (
    <>
      <TopBar who={`Admin ${me.sub}`} links={links} />
      <main>{children}</main>
    </>
  );
}
