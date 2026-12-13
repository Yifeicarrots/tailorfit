import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";
import type { GuardDeps } from "./guardClaudeAction";
import { db } from "@/lib/db/client";
import { createPostgresRateLimitStore } from "@/lib/db/rateLimitStore";
import { createRateLimiter } from "./rateLimit";

export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
});

const CLAUDE_CALLS_PER_HOUR = 20;

export async function getUserId(): Promise<string | null> {
  const { data: session } = await auth.getSession();
  return session?.user?.id ?? null;
}

// Wires the session and rate limit into guardClaudeAction for the Server
// Actions. Call times are kept in Postgres, shared by every server instance.
export const claudeGuard: GuardDeps = {
  getUserId,
  checkRateLimit: createRateLimiter({
    store: createPostgresRateLimitStore(db),
    limit: CLAUDE_CALLS_PER_HOUR,
    windowMs: 60 * 60 * 1000,
    now: Date.now,
  }),
};
