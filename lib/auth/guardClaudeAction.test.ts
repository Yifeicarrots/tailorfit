import { describe, expect, it, vi } from "vitest";
import { guardClaudeAction } from "@/lib/auth/guardClaudeAction";

const success = { ok: true as const, result: "done" };
const allow = async () => ({ ok: true as const });

describe("guardClaudeAction — sign-in", () => {
  it("returns an error and never runs the action when nobody is signed in", async () => {
    const run = vi.fn(async () => success);
    const outcome = await guardClaudeAction(
      { getUserId: async () => null, checkRateLimit: allow },
      run,
    );
    expect(outcome).toEqual({ ok: false, error: "Please sign in first" });
    expect(run).not.toHaveBeenCalled();
  });

  it("runs the action with the signed-in user's ID and returns its outcome", async () => {
    const run = vi.fn(async () => success);
    const outcome = await guardClaudeAction(
      { getUserId: async () => "user-1", checkRateLimit: allow },
      run,
    );
    expect(run).toHaveBeenCalledWith("user-1");
    expect(outcome).toBe(success);
  });
});

describe("guardClaudeAction — rate limit", () => {
  it("returns the limiter's error and never runs the action when the user is over the limit", async () => {
    const run = vi.fn(async () => success);
    const blocked = { ok: false as const, error: "Hourly limit reached" };
    const outcome = await guardClaudeAction(
      { getUserId: async () => "user-1", checkRateLimit: async () => blocked },
      run,
    );
    expect(outcome).toEqual(blocked);
    expect(run).not.toHaveBeenCalled();
  });

  it("checks the limit for the signed-in user", async () => {
    const checkRateLimit = vi.fn(allow);
    await guardClaudeAction(
      { getUserId: async () => "user-1", checkRateLimit },
      async () => success,
    );
    expect(checkRateLimit).toHaveBeenCalledWith("user-1");
  });

  it("doesn't count a signed-out request against any limit", async () => {
    const checkRateLimit = vi.fn(allow);
    await guardClaudeAction(
      { getUserId: async () => null, checkRateLimit },
      async () => success,
    );
    expect(checkRateLimit).not.toHaveBeenCalled();
  });
});
