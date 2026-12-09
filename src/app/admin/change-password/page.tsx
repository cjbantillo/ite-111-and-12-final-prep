import { ChangePasswordForm } from "@/components/admin/ChangePasswordForm";
import { requireAdmin } from "@/lib/auth/server";

export const metadata = { title: "Change password" };

export default async function ChangePasswordPage() {
  const me = await requireAdmin({ allowMustChange: true });
  return (
    <section className="cover band" style={{ minHeight: "calc(100svh - 64px)" }}>
      <div className="wrap split">
        <div>
          <h1>{me.mustChange ? "Set your own password" : "Change password"}</h1>
          <p style={{ marginTop: 12 }}>
            {me.mustChange
              ? "You signed in with the temporary password. Choose a new one of at least 8 characters before using the dashboard."
              : "Use at least 8 characters."}
          </p>
        </div>
        <div className="narrow" style={{ width: "100%" }}>
          <ChangePasswordForm />
        </div>
      </div>
    </section>
  );
}
