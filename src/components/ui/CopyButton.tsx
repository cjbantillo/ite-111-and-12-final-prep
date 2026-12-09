"use client";

import { useState } from "react";

export function CopyButton({ text, label = "Copy code" }: { text: string; label?: string }) {
  const [msg, setMsg] = useState("");
  return (
    <span className="row">
      <button
        type="button"
        className="btn ghost small"
        onClick={() =>
          navigator.clipboard.writeText(text).then(
            () => setMsg("Copied"),
            () => setMsg("Copy blocked: select the code instead"),
          )
        }
      >
        {label}
      </button>
      <span className="note" aria-live="polite">{msg}</span>
    </span>
  );
}
