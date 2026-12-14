import { describe, expect, it } from "vitest";
import { fakeCallClaude, shouldUseFakeClaude } from "@/lib/fakeClaude";
import { sampleLibrary } from "@/lib/library/sampleLibrary";
import {
  buildSelectionPrompt,
  SELECTOR_SYSTEM_PROMPT,
} from "@/lib/pipeline/prompts";
import { rewriteResume } from "@/lib/pipeline/resumeRewriter";
import { selectionResultSchema } from "@/lib/types";

const jobDescription = "Data analyst intern at Lakeshore Transit.";

describe("fakeCallClaude — selector", () => {
  it("picks the first three library items, each with a fixed reason", async () => {
    const text = await fakeCallClaude(
      SELECTOR_SYSTEM_PROMPT,
      buildSelectionPrompt(sampleLibrary, jobDescription),
    );
    const selection = selectionResultSchema.parse(JSON.parse(text));
    expect(selection.selected.map((item) => item.id)).toEqual(
      sampleLibrary.slice(0, 3).map((item) => item.id),
    );
    for (const item of selection.selected) {
      expect(item.reason).toMatch(/^Fixed test response/);
    }
  });

  it("picks nothing from an empty library", async () => {
    const text = await fakeCallClaude(
      SELECTOR_SYSTEM_PROMPT,
      buildSelectionPrompt([], jobDescription),
    );
    expect(JSON.parse(text)).toEqual({ selected: [] });
  });
});

describe("fakeCallClaude — prompt without an <experiences> block", () => {
  it("treats it as an empty library", async () => {
    expect(
      JSON.parse(await fakeCallClaude(SELECTOR_SYSTEM_PROMPT, "no items here")),
    ).toEqual({
      selected: [],
    });
  });
});

describe("fakeCallClaude — rewriter", () => {
  it("keeps every bullet unchanged, so the real rewriter accepts it with nothing flagged", async () => {
    const experiences = sampleLibrary.slice(0, 2);
    const outcome = await rewriteResume(
      { experiences, jobDescription },
      fakeCallClaude,
    );
    if (!outcome.ok) throw new Error(outcome.error);
    expect(outcome.result.items.map((item) => item.id)).toEqual(
      experiences.map((e) => e.id),
    );
    for (const [i, item] of outcome.result.items.entries()) {
      expect(item.bullets.map((b) => [b.id, b.rewritten, b.flagged])).toEqual(
        experiences[i].bullets.map((b) => [b.id, b.text, false]),
      );
    }
  });
});

describe("fakeCallClaude — other prompts", () => {
  it("throws for a system prompt it doesn't know", async () => {
    await expect(
      fakeCallClaude("Some new prompt", "<experiences>\n[]\n</experiences>"),
    ).rejects.toThrow("Unexpected prompt for the fake Claude");
  });
});

describe("shouldUseFakeClaude", () => {
  it("is on only when TAILORFIT_FAKE_CLAUDE is exactly 1", () => {
    expect(shouldUseFakeClaude({ TAILORFIT_FAKE_CLAUDE: "1" })).toBe(true);
    expect(shouldUseFakeClaude({})).toBe(false);
    expect(shouldUseFakeClaude({ TAILORFIT_FAKE_CLAUDE: "true" })).toBe(false);
    expect(shouldUseFakeClaude({ TAILORFIT_FAKE_CLAUDE: "0" })).toBe(false);
  });

  it("is always off on Vercel, even if the variable is set there by mistake", () => {
    expect(
      shouldUseFakeClaude({ TAILORFIT_FAKE_CLAUDE: "1", VERCEL: "1" }),
    ).toBe(false);
  });
});
