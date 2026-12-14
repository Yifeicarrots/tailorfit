import { describe, expect, it } from "vitest";
import {
  deleteItem,
  fillWithSample,
  listLibrary,
  saveItem,
} from "@/lib/db/library";
import { sampleLibrary } from "@/lib/library/sampleLibrary";
import { loadMigrations } from "@/lib/db/migrationFiles";
import { migratedTestDb } from "@/lib/db/testDb";
import type { Experience } from "@/lib/types";

// Fictional person.
function item(id: string, overrides: Partial<Experience> = {}): Experience {
  return {
    id,
    type: "experience",
    title: `Role ${id}`,
    organization: "Maplewood Robotics",
    startDate: "2025-06",
    endDate: "2025-08",
    bullets: [{ id: `${id}-b1`, text: "Built a telemetry dashboard" }],
    ...overrides,
  };
}

describe("loadMigrations", () => {
  it("loads the .sql files in db/migrations, sorted by name", async () => {
    const migrations = await loadMigrations();
    expect(migrations.length).toBeGreaterThan(0);
    const names = migrations.map((migration) => migration.name);
    expect(names).toEqual(names.toSorted());
    expect(names[0]).toMatch(/^001_/);
  });
});

describe("listLibrary", () => {
  it("returns an empty library for a new user", async () => {
    const db = await migratedTestDb();
    expect(await listLibrary(db, "user-a")).toEqual([]);
  });
});

describe("saveItem — adding", () => {
  it("adds items that come back in the order they were saved", async () => {
    const db = await migratedTestDb();
    const project = item("p", {
      type: "project",
      organization: undefined,
      endDate: null,
    });
    expect(await saveItem(db, "user-a", item("x"))).toEqual({ ok: true });
    expect(await saveItem(db, "user-a", project)).toEqual({ ok: true });
    expect(await listLibrary(db, "user-a")).toEqual([item("x"), project]);
  });

  it("rejects an item that fails the experience schema without saving it", async () => {
    const db = await migratedTestDb();
    const outcome = await saveItem(db, "user-a", { ...item("x"), bullets: [] });
    expect(outcome).toEqual({ ok: false, error: "The item is invalid" });
    expect(await listLibrary(db, "user-a")).toEqual([]);
  });
});

describe("saveItem — updating", () => {
  it("replaces an existing item in place, keeping its position", async () => {
    const db = await migratedTestDb();
    await saveItem(db, "user-a", item("x"));
    await saveItem(db, "user-a", item("y"));
    const renamed = item("x", { title: "Renamed" });
    expect(await saveItem(db, "user-a", renamed)).toEqual({ ok: true });
    expect(await listLibrary(db, "user-a")).toEqual([renamed, item("y")]);
  });
});

describe("library — access between users (OWASP A01)", () => {
  it("never shows one user's items to another", async () => {
    const db = await migratedTestDb();
    await saveItem(db, "user-a", item("x"));
    expect(await listLibrary(db, "user-b")).toEqual([]);
  });

  it("doesn't let another user overwrite an item by reusing its ID", async () => {
    const db = await migratedTestDb();
    await saveItem(db, "user-a", item("x"));
    await saveItem(db, "user-b", item("x", { title: "Hijacked" }));
    expect(await listLibrary(db, "user-a")).toEqual([item("x")]);
    expect(await listLibrary(db, "user-b")).toEqual([
      item("x", { title: "Hijacked" }),
    ]);
  });
});

describe("library — SQL injection (OWASP A03)", () => {
  it("stores SQL-looking text as plain text", async () => {
    const db = await migratedTestDb();
    const sneaky = item("x", { title: "x'); drop table library_items; --" });
    await saveItem(db, "user-a", sneaky);
    expect(await listLibrary(db, "user-a")).toEqual([sneaky]);
  });
});

describe("deleteItem", () => {
  it("removes the user's item and keeps the rest", async () => {
    const db = await migratedTestDb();
    await saveItem(db, "user-a", item("x"));
    await saveItem(db, "user-a", item("y"));
    await deleteItem(db, "user-a", "x");
    expect(await listLibrary(db, "user-a")).toEqual([item("y")]);
  });

  it("can't delete another user's item with the same ID", async () => {
    const db = await migratedTestDb();
    await saveItem(db, "user-a", item("x"));
    await deleteItem(db, "user-b", "x");
    expect(await listLibrary(db, "user-a")).toEqual([item("x")]);
  });
});

describe("fillWithSample", () => {
  it("fills an empty library with the sample items, in order", async () => {
    const db = await migratedTestDb();
    await fillWithSample(db, "user-a");
    expect(await listLibrary(db, "user-a")).toEqual(sampleLibrary);
  });

  it("leaves a library that has items unchanged", async () => {
    const db = await migratedTestDb();
    await saveItem(db, "user-a", item("x"));
    await fillWithSample(db, "user-a");
    expect(await listLibrary(db, "user-a")).toEqual([item("x")]);
  });

  it("gives each user their own copy of the sample", async () => {
    const db = await migratedTestDb();
    await fillWithSample(db, "user-a");
    await fillWithSample(db, "user-b");
    await deleteItem(db, "user-a", sampleLibrary[0].id);
    expect(await listLibrary(db, "user-b")).toEqual(sampleLibrary);
  });
});
