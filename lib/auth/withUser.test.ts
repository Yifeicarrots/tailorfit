import { describe, expect, it, vi } from "vitest";
import { withUser } from "@/lib/auth/withUser";

describe("withUser", () => {
  it("returns an error and never runs the action when nobody is signed in", async () => {
    const run = vi.fn(async () => ({ ok: true as const }));
    expect(await withUser(async () => null, run)).toEqual({
      ok: false,
      error: "Please sign in first",
    });
    expect(run).not.toHaveBeenCalled();
  });

  it("runs the action with the signed-in user's ID", async () => {
    const run = vi.fn(async (userId: string) => ({
      ok: true as const,
      userId,
    }));
    expect(await withUser(async () => "user-1", run)).toEqual({
      ok: true,
      userId: "user-1",
    });
  });
});
