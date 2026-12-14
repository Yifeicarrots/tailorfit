// Where call times are kept. The in-memory store is per server instance;
// #12 replaces it with a Postgres-backed store.
export type RateLimitStore = {
  countSince: (userId: string, since: number) => Promise<number>;
  record: (userId: string, at: number) => Promise<void>;
};

export type RateLimitOutcome = { ok: true } | { ok: false; error: string };

export function createMemoryRateLimitStore(): RateLimitStore {
  const calls = new Map<string, number[]>();
  return {
    async countSince(userId, since) {
      return (calls.get(userId) ?? []).filter((at) => at > since).length;
    },
    async record(userId, at) {
      calls.set(userId, [...(calls.get(userId) ?? []), at]);
    },
  };
}

// Blocked calls aren't recorded, so a user is never locked out for longer
// than one window.
export function createRateLimiter(options: {
  store: RateLimitStore;
  limit: number;
  windowMs: number;
  now: () => number;
}): (userId: string) => Promise<RateLimitOutcome> {
  return async (userId) => {
    const now = options.now();
    const recent = await options.store.countSince(
      userId,
      now - options.windowMs,
    );
    if (recent >= options.limit) {
      return {
        ok: false,
        error: "You've reached the hourly limit. Please try again later.",
      };
    }
    await options.store.record(userId, now);
    return { ok: true };
  };
}
