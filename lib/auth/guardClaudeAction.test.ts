import { describe, expect, it, vi } from "vitest";
import { guardClaudeAction } from "@/lib/auth/guardClaudeAction";

const success = { ok: true as const, result: "done" };

describe("guardClaudeAction — sign-in", () => {
  it("returns an error and never runs the action when nobody is signed in", async () => {
    const run = vi.fn(async () => success);
    const outcome = await guardClaudeAction(
      { getUserId: async () => null },
      run,
    );
    expect(outcome).toEqual({ ok: false, error: "Please sign in first" });
    expect(run).not.toHaveBeenCalled();
  });

  it("runs the action with the signed-in user's ID and returns its outcome", async () => {
    const run = vi.fn(async () => success);
    const outcome = await guardClaudeAction(
      { getUserId: async () => "user-1" },
      run,
    );
    expect(run).toHaveBeenCalledWith("user-1");
    expect(outcome).toBe(success);
  });
});
