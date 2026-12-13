import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";
import type { GuardDeps } from "./guardClaudeAction";
import { createMemoryRateLimitStore, createRateLimiter } from "./rateLimit";

export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
});

const CLAUDE_CALLS_PER_HOUR = 20;

// Wires the session and rate limit into guardClaudeAction for the Server
// Actions. The in-memory store is per server instance until #12 moves it
// to Postgres.
export const claudeGuard: GuardDeps = {
  getUserId: async () => {
    const { data: session } = await auth.getSession();
    return session?.user?.id ?? null;
  },
  checkRateLimit: createRateLimiter({
    store: createMemoryRateLimitStore(),
    limit: CLAUDE_CALLS_PER_HOUR,
    windowMs: 60 * 60 * 1000,
    now: Date.now,
  }),
};
