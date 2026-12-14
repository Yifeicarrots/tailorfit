"use server";

import { z } from "zod";
import { getUserId } from "@/lib/auth/server";
import { withUser } from "@/lib/auth/withUser";
import { db } from "@/lib/db/client";
import {
  deleteItem,
  fillWithSample,
  listLibrary,
  saveItem,
} from "@/lib/db/library";
import type { ExperienceLibrary } from "@/lib/types";

type LibraryOutcome =
  { ok: true; library: ExperienceLibrary } | { ok: false; error: string };

// Each action works only on the signed-in user's rows and returns the
// library as saved, so the screen always shows what the database holds.
// Arguments are untrusted: saveItem checks the item with Zod.
export async function saveItemAction(item: unknown): Promise<LibraryOutcome> {
  return withUser(getUserId, async (userId) => {
    const saved = await saveItem(db, userId, item);
    if (!saved.ok) return saved;
    return { ok: true, library: await listLibrary(db, userId) };
  });
}

export async function deleteItemAction(id: unknown): Promise<LibraryOutcome> {
  return withUser(getUserId, async (userId) => {
    const parsed = z.string().min(1).safeParse(id);
    if (!parsed.success) return { ok: false, error: "The item is invalid" };
    await deleteItem(db, userId, parsed.data);
    return { ok: true, library: await listLibrary(db, userId) };
  });
}

export async function loadSampleAction(): Promise<LibraryOutcome> {
  return withUser(getUserId, async (userId) => {
    await fillWithSample(db, userId);
    return { ok: true, library: await listLibrary(db, userId) };
  });
}
