"use server";

import { claudeGuard } from "@/lib/auth/server";
import { guardClaudeAction } from "@/lib/auth/guardClaudeAction";
import { callClaude } from "@/lib/claude";
import { db } from "@/lib/db/client";
import { listLibrary } from "@/lib/db/library";
import type { SelectionOutcome } from "@/lib/pipeline/experienceSelector";
import { selectFromRequest } from "@/lib/pipeline/selectionRequest";

// Selects from the signed-in user's own library, loaded on the server, so
// the browser can't submit someone else's items. The job description is
// untrusted and checked in selectFromRequest, after the session and
// rate-limit checks.
export async function selectExperiencesAction(
  jobDescription: unknown,
): Promise<SelectionOutcome> {
  return guardClaudeAction(claudeGuard, async (userId) =>
    selectFromRequest(
      jobDescription,
      await listLibrary(db, userId),
      callClaude,
    ),
  );
}
