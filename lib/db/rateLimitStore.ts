import type { RateLimitStore } from "@/lib/auth/rateLimit";
import type { Db } from "./db";

// Shared by every server instance, unlike the in-memory store. Times are
// milliseconds since the epoch, as in the rate limiter.
export function createPostgresRateLimitStore(db: Db): RateLimitStore {
  return {
    async countSince(userId, since) {
      const { rows } = await db.query<{ count: number }>(
        `select count(*)::int as count from claude_calls
          where user_id = $1 and called_at > to_timestamp($2 / 1000.0)`,
        [userId, since],
      );
      return rows[0].count;
    },
    async record(userId, at) {
      await db.query(
        "insert into claude_calls (user_id, called_at) values ($1, to_timestamp($2 / 1000.0))",
        [userId, at],
      );
    },
  };
}
