// Client-safe exam-lock rules, shared by the browser script and the server.

/** Leaving the page this many times submits the exam. The first time is a warning. */
export const VIOLATION_LIMIT = 2;

export const VIOLATION_REASONS = {
  hidden: "Left the exam page (switched tab or app, minimized, locked the screen, or reloaded)",
  blur: "Clicked or switched outside the exam window",
} as const;

export type ViolationReason = keyof typeof VIOLATION_REASONS;

export type Violation = { id: string; reason: ViolationReason; at: string };

export const isViolationReason = (v: unknown): v is ViolationReason =>
  typeof v === "string" && Object.prototype.hasOwnProperty.call(VIOLATION_REASONS, v);

export type LockState = { state: "in_progress" | "submitted"; count: number };
