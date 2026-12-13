import { describe, expect, it, vi } from "vitest";
import type { CallClaude } from "@/lib/claude";
import type { ExperienceLibrary } from "@/lib/types";
import { MAX_JOB_DESCRIPTION_CHARS, MAX_LIBRARY_CHARS } from "./requestLimits";
import { selectFromRequest } from "./selectRequest";

// Fictional person and employer.
const library: ExperienceLibrary = [
  {
    id: "exp-cafe",
    type: "experience",
    title: "Barista",
    organization: "Juniper Street Cafe",
    startDate: "2024-05",
    endDate: null,
    bullets: [{ id: "cafe-1", text: "Ran the register during weekend shifts" }],
  },
];

const jobDescription = "Front desk associate: greet guests and handle payments.";

const validSelection = {
  selected: [{ id: "exp-cafe", reason: "Handled payments at a register" }],
};

function claudeReturns(response: unknown) {
  return vi.fn<CallClaude>(async () => JSON.stringify(response));
}

describe("selectFromRequest — valid input", () => {
  it("runs the selector and returns its result", async () => {
    const callClaude = claudeReturns(validSelection);
    const outcome = await selectFromRequest({ library, jobDescription }, callClaude);
    expect(callClaude).toHaveBeenCalledTimes(1);
    expect(outcome).toEqual({ ok: true, result: validSelection });
  });

  it("accepts a job description at exactly the limit", async () => {
    const callClaude = claudeReturns(validSelection);
    const outcome = await selectFromRequest(
      { library, jobDescription: "a".repeat(MAX_JOB_DESCRIPTION_CHARS) },
      callClaude,
    );
    expect(outcome.ok).toBe(true);
  });
});

describe("selectFromRequest — invalid input", () => {
  it.each([
    ["input that is not an object", "not an object"],
    ["a library that fails the schema", { library: [{ id: "x" }], jobDescription }],
    ["a blank job description", { library, jobDescription: "   " }],
  ])("returns an error without calling Claude for %s", async (_, input) => {
    const callClaude = claudeReturns(validSelection);
    const outcome = await selectFromRequest(input, callClaude);
    expect(outcome).toEqual({
      ok: false,
      error: "The library or job description is invalid",
    });
    expect(callClaude).not.toHaveBeenCalled();
  });
});

describe("selectFromRequest — size limits", () => {
  it("rejects a job description over the limit without calling Claude", async () => {
    const callClaude = claudeReturns(validSelection);
    const outcome = await selectFromRequest(
      { library, jobDescription: "a".repeat(MAX_JOB_DESCRIPTION_CHARS + 1) },
      callClaude,
    );
    expect(outcome).toEqual({
      ok: false,
      error: "The job description is too long (limit 20,000 characters)",
    });
    expect(callClaude).not.toHaveBeenCalled();
  });

  it("rejects a library over the size limit without calling Claude", async () => {
    const callClaude = claudeReturns(validSelection);
    const huge: ExperienceLibrary = [
      { ...library[0], bullets: [{ id: "cafe-1", text: "x".repeat(MAX_LIBRARY_CHARS) }] },
    ];
    const outcome = await selectFromRequest(
      { library: huge, jobDescription },
      callClaude,
    );
    expect(outcome).toEqual({
      ok: false,
      error: "The library is too large to send (limit 100,000 characters)",
    });
    expect(callClaude).not.toHaveBeenCalled();
  });

  it("returns an error instead of throwing when the Claude call fails", async () => {
    const callClaude = vi.fn<CallClaude>(async () => {
      throw new Error("Claude refused the request (category: unknown)");
    });
    const outcome = await selectFromRequest({ library, jobDescription }, callClaude);
    expect(outcome).toEqual({
      ok: false,
      error: "Claude refused the request (category: unknown)",
    });
  });
});
