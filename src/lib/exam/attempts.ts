// Client-safe rules for how many attempts a student gets and which one counts.

export const MAX_ATTEMPTS_CAP = 20;

/** Attempts allowed. Missing (before migration 0004) means 1; null means unlimited. */
export function attemptLimit(s: { max_attempts?: number | null }): number | null {
  return s.max_attempts === undefined ? 1 : s.max_attempts;
}

export const formatAttempts = (limit: number | null) =>
  limit === null ? "Unlimited" : `${limit} attempt${limit > 1 ? "s" : ""}`;

type Scored = { status: string; written_score: number | null; coding_score: number | null; started_at: string };

/** Score used to pick the best attempt: written + coding (ungraded coding counts as 0). */
export const attemptScore = (a: Scored) => (a.written_score ?? 0) + (a.coding_score ?? 0);

/** The submitted attempt with the highest score; the earlier one wins a tie. */
export function bestAttempt<T extends Scored>(list: T[]): T | null {
  let best: T | null = null;
  for (const a of list) {
    if (a.status !== "submitted") continue;
    if (!best || attemptScore(a) > attemptScore(best)) best = a;
  }
  return best;
}
