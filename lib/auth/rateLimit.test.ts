import { describe, expect, it } from "vitest";
import {
  createMemoryRateLimitStore,
  createRateLimiter,
} from "@/lib/auth/rateLimit";

const HOUR = 60 * 60 * 1000;

function setup(limit = 2) {
  let now = 0;
  const limiter = createRateLimiter({
    store: createMemoryRateLimitStore(),
    limit,
    windowMs: HOUR,
    now: () => now,
  });
  return { limiter, advance: (ms: number) => (now += ms) };
}

describe("createRateLimiter", () => {
  it("allows calls up to the limit, then blocks the next one", async () => {
    const { limiter } = setup(2);
    expect(await limiter("user-1")).toEqual({ ok: true });
    expect(await limiter("user-1")).toEqual({ ok: true });
    expect(await limiter("user-1")).toEqual({
      ok: false,
      error: "You've reached the hourly limit. Please try again later.",
    });
  });

  it("counts each user separately", async () => {
    const { limiter } = setup(1);
    expect(await limiter("user-1")).toEqual({ ok: true });
    expect(await limiter("user-2")).toEqual({ ok: true });
    expect((await limiter("user-1")).ok).toBe(false);
  });

  it("allows calls again once the window has passed", async () => {
    const { limiter, advance } = setup(1);
    await limiter("user-1");
    advance(HOUR - 1);
    expect((await limiter("user-1")).ok).toBe(false);
    advance(1);
    expect(await limiter("user-1")).toEqual({ ok: true });
  });
});
