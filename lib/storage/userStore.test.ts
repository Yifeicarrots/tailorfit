import { describe, expect, it } from "vitest";
import {
  loadLibrary,
  loadSelection,
  saveLibrary,
  saveSelection,
  type KeyValueStore,
} from "@/lib/storage/storage";
import { userStore } from "@/lib/storage/userStore";
import type { ExperienceLibrary } from "@/lib/types";

function fakeStore(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

// Fictional person.
const library: ExperienceLibrary = [
  {
    id: "exp-1",
    type: "experience",
    title: "Library Assistant",
    organization: "Fernhill Public Library",
    startDate: "2024-02",
    endDate: null,
    bullets: [{ id: "b-1", text: "Catalogued donated books" }],
  },
];

describe("userStore", () => {
  it("stores each key under a prefix that includes the user's ID", () => {
    const base = fakeStore();
    userStore(base, "user-a").setItem("tailorfit:library", "x");
    expect([...base.data.keys()]).toEqual(["tailorfit:user:user-a:tailorfit:library"]);
  });

  it("reads back what the same user saved", () => {
    const base = fakeStore();
    saveLibrary(userStore(base, "user-a"), library);
    expect(loadLibrary(userStore(base, "user-a"))).toEqual(library);
  });

  it("keeps one user's library and selection hidden from another user", () => {
    const base = fakeStore();
    saveLibrary(userStore(base, "user-a"), library);
    saveSelection(userStore(base, "user-a"), {
      selected: [{ id: "exp-1", reason: "Added by you" }],
    });
    const other = userStore(base, "user-b");
    expect(loadLibrary(other)).toEqual([]);
    expect(loadSelection(other)).toBeNull();
  });

  it("doesn't read data saved without a user prefix", () => {
    const base = fakeStore();
    saveLibrary(base, library);
    expect(loadLibrary(userStore(base, "user-a"))).toEqual([]);
  });

  it("removes only the user's own key", () => {
    const base = fakeStore();
    userStore(base, "user-a").setItem("k", "a");
    userStore(base, "user-b").setItem("k", "b");
    userStore(base, "user-a").removeItem("k");
    expect(userStore(base, "user-a").getItem("k")).toBeNull();
    expect(userStore(base, "user-b").getItem("k")).toBe("b");
  });
});
