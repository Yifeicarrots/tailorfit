import { describe, expect, it } from "vitest";
import { createRateLimiter } from "@/lib/auth/rateLimit";
import { createPostgresRateLimitStore } from "@/lib/db/rateLimitStore";
import { migratedTestDb } from "@/lib/db/testDb";

const HOUR = 60 * 60 * 1000;
const T0 = Date.UTC(2026, 11, 13, 12);

describe("createPostgresRateLimitStore", () => {
  it("counts only the user's calls after the given time", async () => {
    const store = createPostgresRateLimitStore(await migratedTestDb());
    await store.record("user-a", T0);
    await store.record("user-a", T0 + 1000);
    await store.record("user-b", T0 + 1000);
    expect(await store.countSince("user-a", T0 - 1)).toBe(2);
    expect(await store.countSince("user-a", T0)).toBe(1);
    expect(await store.countSince("user-c", T0 - 1)).toBe(0);
  });

  it("enforces the hourly limit when used by the rate limiter", async () => {
    let now = T0;
    const limiter = createRateLimiter({
      store: createPostgresRateLimitStore(await migratedTestDb()),
      limit: 1,
      windowMs: HOUR,
      now: () => now,
    });
    expect(await limiter("user-a")).toEqual({ ok: true });
    expect((await limiter("user-a")).ok).toBe(false);
    now += HOUR;
    expect(await limiter("user-a")).toEqual({ ok: true });
  });
});
