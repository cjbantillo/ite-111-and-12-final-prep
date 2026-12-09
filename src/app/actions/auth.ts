"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { clearSession, requireAdmin, setSession } from "@/lib/auth/server";
import { getSection, getStudent } from "@/lib/data";
import { db } from "@/lib/supabase/admin";

export type FormState = { error?: string; ok?: string } | undefined;

// Used when the admin ID does not exist, so the response time looks the same.
const DUMMY_HASH = bcrypt.hashSync("no-such-admin-account", 10);

const ID_PATTERN = /^[A-Za-z0-9-]{3,20}$/;

export async function loginStudent(_prev: FormState, form: FormData): Promise<FormState> {
  const id = String(form.get("id") ?? "").trim();
  const section = String(form.get("section") ?? "").trim();
  if (!ID_PATTERN.test(id) || !section) return { error: "Enter your ID number and choose your section." };

  const student = await getStudent(id);
  if (!student || student.section_code !== section) {
    return { error: "That ID number and section don't match the class list. Check both and try again." };
  }
  const sec = await getSection(section);
  if (!sec) return { error: "Section not found." };

  await setSession({ role: "student", sub: student.id_number, section: sec.code, course: sec.course });
  redirect("/exam");
}

export async function loginAdmin(_prev: FormState, form: FormData): Promise<FormState> {
  const id = String(form.get("id") ?? "").trim().toUpperCase();
  const password = String(form.get("password") ?? "");
  if (!ID_PATTERN.test(id) || !password) return { error: "Enter your admin ID and password." };

  const { data, error } = await db().from("admins").select("id, password_hash, must_change_password").eq("id", id).maybeSingle();
  if (error) return { error: "Login is unavailable right now. Try again." };
  // Compare even when the account is missing so timing doesn't reveal valid IDs.
  const hash = data?.password_hash ?? DUMMY_HASH;
  const ok = await bcrypt.compare(password, hash);
  if (!data || !ok) return { error: "Wrong admin ID or password." };

  await setSession({ role: "admin", sub: data.id, mustChange: data.must_change_password });
  redirect(data.must_change_password ? "/admin/change-password" : "/admin");
}

export async function logout() {
  await clearSession();
  redirect("/");
}

export async function changePassword(_prev: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin({ allowMustChange: true });
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const confirm = String(form.get("confirm") ?? "");

  if (next.length < 8) return { error: "Use at least 8 characters for the new password." };
  if (next !== confirm) return { error: "The new passwords don't match." };
  if (next.toLowerCase() === "admin" || next === current) return { error: "Choose a password different from the current one." };

  const { data, error } = await db().from("admins").select("password_hash").eq("id", admin.sub).single();
  if (error || !data) return { error: "Account not found." };
  if (!(await bcrypt.compare(current, data.password_hash))) return { error: "The current password is wrong." };

  const hash = await bcrypt.hash(next, 12);
  const upd = await db()
    .from("admins")
    .update({ password_hash: hash, must_change_password: false, updated_at: new Date().toISOString() })
    .eq("id", admin.sub);
  if (upd.error) return { error: "Could not save the new password. Try again." };

  await setSession({ role: "admin", sub: admin.sub, mustChange: false });
  redirect("/admin?pw=changed");
}
