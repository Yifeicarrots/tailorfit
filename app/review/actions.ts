"use server";

import { claudeGuard } from "@/lib/auth/server";
import { guardClaudeAction } from "@/lib/auth/guardClaudeAction";
import { callClaude } from "@/lib/claude";
import { db } from "@/lib/db/client";
import { loadDraft } from "@/lib/db/drafts";
import { listLibrary } from "@/lib/db/library";
import type { RewriteOutcome } from "@/lib/pipeline/resumeRewriter";
import { rewriteFromRequest } from "@/lib/pipeline/rewriteRequest";
import { buildRewriteRequest } from "@/lib/review/rewriteRequestFromDraft";

// Takes no arguments: after the session and rate-limit checks, it rewrites
// the signed-in user's saved selection from their own library, so the
// browser can't submit other items. rewriteFromRequest still validates it.
export async function rewriteAction(): Promise<RewriteOutcome> {
  return guardClaudeAction(claudeGuard, async (userId) => {
    const [draft, library] = await Promise.all([
      loadDraft(db, userId),
      listLibrary(db, userId),
    ]);
    const request = buildRewriteRequest(draft, library);
    if (request === null) {
      return { ok: false, error: "Choose items for a job first" };
    }
    return rewriteFromRequest(request, callClaude);
  });
}
