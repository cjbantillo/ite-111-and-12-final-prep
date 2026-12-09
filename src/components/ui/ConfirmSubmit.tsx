"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

/** Submit button that needs a second click, for destructive actions. */
export function ConfirmSubmit({ label, confirmLabel = "Click again to confirm", small }: { label: string; confirmLabel?: string; small?: boolean }) {
  const [armed, setArmed] = useState(false);
  const { pending } = useFormStatus();
  return (
    <button
      type={armed ? "submit" : "button"}
      className={`btn danger${small ? " small" : ""}`}
      disabled={pending}
      onClick={() => {
        if (!armed) setArmed(true);
      }}
      onBlur={() => setArmed(false)}
    >
      {pending ? "Working…" : armed ? confirmLabel : label}
    </button>
  );
}
