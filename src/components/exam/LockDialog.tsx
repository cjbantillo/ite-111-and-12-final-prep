"use client";

import { useEffect, useRef } from "react";
import { VIOLATION_REASONS } from "@/lib/exam/lockdown";
import type { LockNotice } from "./useLockdown";

/** Full-screen notice shown when a student comes back after leaving the exam page. */
export function LockDialog({
  notice,
  warningsLeft,
  onContinue,
  onResetPreview,
}: {
  notice: LockNotice;
  warningsLeft: number;
  onContinue: () => void;
  onResetPreview?: () => void;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => btn.current?.focus(), [notice]);

  const submitted = notice.kind === "submitted";
  const title = notice.simulated
    ? submitted
      ? "Preview: a student’s exam would be submitted now"
      : "Preview: a student would get a warning now"
    : submitted
      ? "Your exam was submitted"
      : "Warning: you left the exam";

  return (
    <div className="lockwrap" role="presentation">
      <div className={`lockdlg${submitted ? " done" : ""}`} role="alertdialog" aria-modal="true" aria-labelledby="lock-h" aria-describedby="lock-d">
        <span className="lockicon" aria-hidden>{submitted ? "✓" : "!"}</span>
        <h2 id="lock-h">{title}</h2>
        <div id="lock-d">
          <p><b>Detected:</b> {VIOLATION_REASONS[notice.reason]}.</p>
          {submitted ? (
            <p>
              {notice.simulated
                ? "Students who leave a second time are submitted automatically with the answers they had."
                : "You left the exam page a second time, so it was submitted automatically with the answers you had. Your instructor can see when and why."}
            </p>
          ) : (
            <p>
              This has been recorded and your instructor can see it.{" "}
              <b>{warningsLeft === 0 ? "If you leave again, your exam is submitted automatically." : `You have ${warningsLeft} warning left.`}</b>{" "}
              Stay on this page until you submit.
            </p>
          )}
        </div>
        <div className="row" style={{ justifyContent: "center", marginTop: 8 }}>
          <button ref={btn} type="button" className={`btn${submitted && !notice.simulated ? "" : " danger"}`} onClick={onContinue}>
            {submitted && !notice.simulated ? "See my results" : "I understand, continue"}
          </button>
          {onResetPreview && (
            <button type="button" className="btn ghost" onClick={onResetPreview}>Reset preview warnings</button>
          )}
        </div>
      </div>
    </div>
  );
}
