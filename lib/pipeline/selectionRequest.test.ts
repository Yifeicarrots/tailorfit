import { describe, expect, it, vi } from "vitest";
import type { CallClaude } from "@/lib/claude";
import type { ExperienceLibrary } from "@/lib/types";
import { selectFromRequest } from "./selectionRequest";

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
const validResponse = { selected: [{ id: "exp-cafe", reason: "Handles payments" }] };

describe("selectFromRequest", () => {
  it("runs the selector on the given library and returns its result", async () => {
    const callClaude = vi.fn<CallClaude>(async () => JSON.stringify(validResponse));
    const outcome = await selectFromRequest(jobDescription, library, callClaude);
    expect(outcome).toEqual({ ok: true, result: validResponse });
    expect(callClaude.mock.calls[0][1]).toContain("Juniper Street Cafe");
  });

  it("rejects a missing or blank job description without calling Claude", async () => {
    const callClaude = vi.fn<CallClaude>();
    for (const input of ["   ", undefined, 42]) {
      expect(await selectFromRequest(input, library, callClaude)).toEqual({
        ok: false,
        error: "Enter a job description",
      });
    }
    expect(callClaude).not.toHaveBeenCalled();
  });

  it("asks for library items first when the library is empty, without calling Claude", async () => {
    const callClaude = vi.fn<CallClaude>();
    expect(await selectFromRequest(jobDescription, [], callClaude)).toEqual({
      ok: false,
      error: "Add at least one item to your library first",
    });
    expect(callClaude).not.toHaveBeenCalled();
  });
});

describe("selectFromRequest — Claude errors", () => {
  it("returns a thrown Claude error as an outcome instead of throwing", async () => {
    const callClaude = vi.fn<CallClaude>(async () => {
      throw new Error("Claude response was cut off at max_tokens");
    });
    expect(await selectFromRequest(jobDescription, library, callClaude)).toEqual({
      ok: false,
      error: "Claude response was cut off at max_tokens",
    });
  });
});
