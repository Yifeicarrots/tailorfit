"use server";

import { getUserId } from "@/lib/auth/server";
import { withUser } from "@/lib/auth/withUser";
import { db } from "@/lib/db/client";
import { loadDraft, saveDraft, type Draft } from "@/lib/db/drafts";

// The job description and final selection for #5, read by /review (#7).
// `draft` is untrusted and checked with Zod in saveDraft.
export async function saveDraftAction(draft: unknown) {
  return withUser(getUserId, (userId) => saveDraft(db, userId, draft));
}

export async function loadDraftAction(): Promise<
  { ok: true; draft: Draft | null } | { ok: false; error: string }
> {
  return withUser(getUserId, async (userId) => ({
    ok: true as const,
    draft: await loadDraft(db, userId),
  }));
}
