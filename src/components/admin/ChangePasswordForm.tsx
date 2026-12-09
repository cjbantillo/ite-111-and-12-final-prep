"use client";

import { useActionState } from "react";
import { changePassword } from "@/app/actions/auth";

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, undefined);
  return (
    <form action={action} className="paper">
      <label className="field">Current password<input id="pw-current" name="current" type="password" autoComplete="current-password" required /></label>
      <label className="field">New password<input id="pw-next" name="next" type="password" autoComplete="new-password" minLength={8} required /></label>
      <label className="field">Repeat new password<input id="pw-confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required /></label>
      <button className="btn" type="submit" disabled={pending} style={{ width: "100%" }}>{pending ? "Saving…" : "Save new password"}</button>
      {state?.error && <p className="err" role="alert">{state.error}</p>}
    </form>
  );
}
