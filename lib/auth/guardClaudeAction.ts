import type { RateLimitOutcome } from "./rateLimit";
import { withUser } from "./withUser";

type Failure = { ok: false; error: string };

export type GuardDeps = {
  getUserId: () => Promise<string | null>;
  checkRateLimit: (userId: string) => Promise<RateLimitOutcome>;
};

// Every Claude call checks the session first (withUser), then the user's
// rate limit. Signed-out requests never count against a limit.
export async function guardClaudeAction<T>(
  deps: GuardDeps,
  run: (userId: string) => Promise<T>,
): Promise<T | Failure> {
  return withUser(deps.getUserId, async (userId): Promise<T | Failure> => {
    const limit = await deps.checkRateLimit(userId);
    if (!limit.ok) return limit;
    return run(userId);
  });
}
