"use server";

import { claudeGuard } from "@/lib/auth/server";
import { guardClaudeAction } from "@/lib/auth/guardClaudeAction";
import { callClaude } from "@/lib/claude";
import type { RewriteOutcome } from "@/lib/pipeline/resumeRewriter";
import { rewriteFromRequest } from "@/lib/pipeline/rewriteRequest";

// Takes the selected items and job description from the client, which loads
// them from browser storage. The input is validated in rewriteFromRequest,
// after the session and rate-limit checks.
export async function rewriteAction(input: unknown): Promise<RewriteOutcome> {
  return guardClaudeAction(claudeGuard, () =>
    rewriteFromRequest(input, callClaude),
  );
}
