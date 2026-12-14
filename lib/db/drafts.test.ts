import { describe, expect, it } from "vitest";
import { loadDraft, saveDraft } from "@/lib/db/drafts";
import { migratedTestDb } from "@/lib/db/testDb";

// Fictional job description.
const jobDescription =
  "Data analyst intern at Lakeshore Transit. SQL and charts.";
const selection = {
  selected: [{ id: "exp-1", reason: "Shows data cleaning" }],
};

describe("drafts", () => {
  it("returns null when the user has no saved draft", async () => {
    const db = await migratedTestDb();
    expect(await loadDraft(db, "user-a")).toBeNull();
  });

  it("saves and loads the job description and selection", async () => {
    const db = await migratedTestDb();
    expect(
      await saveDraft(db, "user-a", { jobDescription, selection }),
    ).toEqual({ ok: true });
    expect(await loadDraft(db, "user-a")).toEqual({
      jobDescription,
      selection,
    });
  });

  it("saves a job description before any selection exists", async () => {
    const db = await migratedTestDb();
    await saveDraft(db, "user-a", { jobDescription, selection: null });
    expect(await loadDraft(db, "user-a")).toEqual({
      jobDescription,
      selection: null,
    });
  });

  it("replaces the user's previous draft", async () => {
    const db = await migratedTestDb();
    await saveDraft(db, "user-a", {
      jobDescription: "Old job",
      selection: null,
    });
    await saveDraft(db, "user-a", { jobDescription, selection });
    expect(await loadDraft(db, "user-a")).toEqual({
      jobDescription,
      selection,
    });
  });

  it("rejects a blank job description or a selection that fails the schema", async () => {
    const db = await migratedTestDb();
    const invalid = {
      ok: false,
      error: "The job description or selection is invalid",
    };
    expect(
      await saveDraft(db, "user-a", { jobDescription: "  ", selection: null }),
    ).toEqual(invalid);
    expect(
      await saveDraft(db, "user-a", {
        jobDescription,
        selection: { selected: [{ id: "x" }] },
      }),
    ).toEqual(invalid);
    expect(await loadDraft(db, "user-a")).toBeNull();
  });

  it("keeps each user's draft separate", async () => {
    const db = await migratedTestDb();
    await saveDraft(db, "user-a", { jobDescription, selection });
    expect(await loadDraft(db, "user-b")).toBeNull();
  });
});
