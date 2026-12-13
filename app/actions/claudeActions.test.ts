import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GuardDeps } from "@/lib/auth/guardClaudeAction";
import type { CallClaude } from "@/lib/claude";
import type { Experience } from "@/lib/types";

// Both Claude Server Actions must go through guardClaudeAction with the real
// claudeGuard wiring. The session lookup and Claude are mocked; the guard
// itself is not.
const guard = vi.hoisted(() => ({
  userId: null as string | null,
  rateLimitOk: true,
}));
const callClaude = vi.hoisted(() => vi.fn<CallClaude>());

vi.mock("@/lib/auth/server", () => ({
  claudeGuard: {
    getUserId: async () => guard.userId,
    checkRateLimit: async () =>
      guard.rateLimitOk
        ? { ok: true }
        : { ok: false, error: "Hourly limit reached" },
  } satisfies GuardDeps,
}));
vi.mock("@/lib/claude", () => ({ callClaude }));
// Both actions load the user's own data from the database: the selection
// action their library, the rewrite action their saved draft and library.
const listLibrary = vi.hoisted(() => vi.fn());
const loadDraft = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/client", () => ({ db: {} }));
vi.mock("@/lib/db/library", () => ({ listLibrary }));
vi.mock("@/lib/db/drafts", () => ({ loadDraft }));

const { selectExperiencesAction } = await import("./selectExperiences");
const { rewriteAction } = await import("../review/actions");

// Fictional person.
const experience: Experience = {
  id: "exp-1",
  type: "experience",
  title: "Library Assistant",
  organization: "Fernhill Public Library",
  startDate: "2024-02",
  endDate: null,
  bullets: [{ id: "b-1", text: "Catalogued donated books" }],
};
const jobDescription = "Archive assistant: catalogue collections.";

const actions = [
  ["selectExperiencesAction", () => selectExperiencesAction(jobDescription)],
  ["rewriteAction", () => rewriteAction()],
] as const;

beforeEach(() => {
  guard.userId = null;
  guard.rateLimitOk = true;
  callClaude.mockReset();
  callClaude.mockResolvedValue("{}");
  listLibrary.mockReset();
  listLibrary.mockResolvedValue([experience]);
  loadDraft.mockReset();
  loadDraft.mockResolvedValue({
    jobDescription,
    selection: { selected: [{ id: experience.id, reason: "Cataloguing" }] },
  });
});

describe.each(actions)("%s goes through the guard", (_, run) => {
  it("refuses without calling Claude when nobody is signed in", async () => {
    expect(await run()).toEqual({ ok: false, error: "Please sign in first" });
    expect(callClaude).not.toHaveBeenCalled();
  });

  it("refuses without calling Claude when the user is over the limit", async () => {
    guard.userId = "user-1";
    guard.rateLimitOk = false;
    expect(await run()).toEqual({ ok: false, error: "Hourly limit reached" });
    expect(callClaude).not.toHaveBeenCalled();
  });

  it("calls Claude for a signed-in user under the limit", async () => {
    guard.userId = "user-1";
    await run();
    expect(callClaude).toHaveBeenCalled();
  });
});
