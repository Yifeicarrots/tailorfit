import type { RateLimitOutcome } from "./rateLimit";

type Failure = { ok: false; error: string };

export type GuardDeps = {
  getUserId: () => Promise<string | null>;
  checkRateLimit: (userId: string) => Promise<RateLimitOutcome>;
};

// Server Actions are public endpoints, so every Claude call checks the
// session on the server first, then the user's rate limit. Signed-out
// requests never count against a limit.
export async function guardClaudeAction<T>(
  deps: GuardDeps,
  run: (userId: string) => Promise<T>,
): Promise<T | Failure> {
  const userId = await deps.getUserId();
  if (userId === null) return { ok: false, error: "Please sign in first" };
  const limit = await deps.checkRateLimit(userId);
  if (!limit.ok) return limit;
  return run(userId);
}
