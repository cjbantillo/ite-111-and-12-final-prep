// Client-safe exam time-limit rules, shared by the browser and the server.

/** Work that arrives this long after the deadline (slow network) is still accepted. */
export const GRACE_MS = 30_000;
export const TIME_UP_REASON = "Time ran out";
export const TIME_UP_MESSAGE = "Time is up. Your exam was submitted.";
export const MIN_LIMIT = 5;
export const MAX_LIMIT = 600;

/** Deadline in epoch ms, or null when there is no time limit. */
export function deadlineOf(startedAt: string, limitMinutes: number | null | undefined): number | null {
  if (!limitMinutes) return null;
  return new Date(startedAt).getTime() + limitMinutes * 60_000;
}

/** Past the deadline plus the grace period. */
export const isExpired = (deadline: number | null, now = Date.now()) => deadline !== null && now > deadline + GRACE_MS;

export function formatLimit(minutes: number | null | undefined) {
  if (!minutes) return "No limit";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h ? `${h} hr${h > 1 ? "s" : ""}` : "", m ? `${m} min` : ""].filter(Boolean).join(" ");
}
