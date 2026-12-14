import { describe, expect, it, vi } from "vitest";
import type { CallClaude } from "@/lib/claude";
import type { Experience } from "@/lib/types";
import { MAX_JOB_DESCRIPTION_CHARS, MAX_LIBRARY_CHARS } from "./requestLimits";
import { rewriteFromRequest } from "./rewriteRequest";

// Fictional person and employer.
const experiences: Experience[] = [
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

const jobDescription =
  "Front desk associate: greet guests, handle payments, and onboard new staff.";

const validResponse = {
  items: [
    {
      id: "exp-cafe",
      bullets: [
        { id: "cafe-1", rewritten: "Handled payments during weekend shifts" },
      ],
    },
  ],
};

function claudeReturns(response: unknown) {
  return vi.fn<CallClaude>(async () => JSON.stringify(response));
}

describe("rewriteFromRequest — valid input", () => {
  it("runs the rewrite and returns its result", async () => {
    const callClaude = claudeReturns(validResponse);

    const outcome = await rewriteFromRequest(
      { experiences, jobDescription },
      callClaude,
    );

    expect(callClaude).toHaveBeenCalledTimes(1);
    expect(outcome).toEqual({
      ok: true,
      result: {
        items: [
          {
            id: "exp-cafe",
            bullets: [
              {
                id: "cafe-1",
                original: "Ran the register during weekend shifts",
                rewritten: "Handled payments during weekend shifts",
                flagged: false,
              },
            ],
          },
        ],
      },
    });
  });
});

describe("rewriteFromRequest — invalid input", () => {
  it.each([
    ["input that is not an object", "not an object"],
    ["missing experiences", { jobDescription }],
    ["an empty selection", { experiences: [], jobDescription }],
    [
      "an experience that fails the schema",
      { experiences: [{ ...experiences[0], bullets: [] }], jobDescription },
    ],
    ["a missing job description", { experiences }],
    ["a blank job description", { experiences, jobDescription: "   " }],
  ])("returns an error without calling Claude for %s", async (_, input) => {
    const callClaude = claudeReturns(validResponse);

    const outcome = await rewriteFromRequest(input, callClaude);

    expect(outcome.ok).toBe(false);
    expect(callClaude).not.toHaveBeenCalled();
  });
});

describe("rewriteFromRequest — Claude call fails", () => {
  it("returns an error instead of throwing", async () => {
    const callClaude = vi.fn<CallClaude>(async () => {
      throw new Error("Claude refused the request (category: unknown)");
    });

    const outcome = await rewriteFromRequest(
      { experiences, jobDescription },
      callClaude,
    );

    expect(outcome).toEqual({
      ok: false,
      error: "Claude refused the request (category: unknown)",
    });
  });
});

describe("rewriteFromRequest — privacy", () => {
  it.each([
    ["invalid input", "not an object", claudeReturns(validResponse)],
    [
      "a Claude call that throws",
      { experiences, jobDescription },
      vi.fn<CallClaude>(async () => {
        throw new Error("Claude response was cut off at max_tokens");
      }),
    ],
  ])("never logs for %s", async (_, input, callClaude) => {
    const methods = ["log", "info", "warn", "error", "debug"] as const;
    const spies = methods.map((m) =>
      vi.spyOn(console, m).mockImplementation(() => {}),
    );

    const outcome = await rewriteFromRequest(input, callClaude);

    expect(outcome.ok).toBe(false);
    for (const spy of spies) {
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    }
  });
});

describe("rewriteFromRequest — size limits", () => {
  it("accepts a job description at exactly the limit", async () => {
    const callClaude = claudeReturns(validResponse);
    const outcome = await rewriteFromRequest(
      { experiences, jobDescription: "a".repeat(MAX_JOB_DESCRIPTION_CHARS) },
      callClaude,
    );
    expect(outcome.ok).toBe(true);
  });

  it("rejects a job description over the limit without calling Claude", async () => {
    const callClaude = claudeReturns(validResponse);
    const outcome = await rewriteFromRequest(
      {
        experiences,
        jobDescription: "a".repeat(MAX_JOB_DESCRIPTION_CHARS + 1),
      },
      callClaude,
    );
    expect(outcome).toEqual({
      ok: false,
      error: "The job description is too long (limit 20,000 characters)",
    });
    expect(callClaude).not.toHaveBeenCalled();
  });

  it("rejects selected items over the size limit without calling Claude", async () => {
    const callClaude = claudeReturns(validResponse);
    const huge: Experience = {
      ...experiences[0],
      bullets: [{ id: "cafe-1", text: "x".repeat(MAX_LIBRARY_CHARS) }],
    };
    const outcome = await rewriteFromRequest(
      { experiences: [huge], jobDescription },
      callClaude,
    );
    expect(outcome).toEqual({
      ok: false,
      error: "The library is too large to send (limit 100,000 characters)",
    });
    expect(callClaude).not.toHaveBeenCalled();
  });
});
