import { describe, expect, it } from "vitest";
import { fakeCallClaude } from "@/lib/fakeClaude";
import { sampleLibrary } from "@/lib/library/sampleLibrary";
import { buildSelectionPrompt, SELECTOR_SYSTEM_PROMPT } from "@/lib/pipeline/prompts";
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
