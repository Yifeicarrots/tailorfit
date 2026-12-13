"use server";

import { claudeGuard } from "@/lib/auth/server";
import { guardClaudeAction } from "@/lib/auth/guardClaudeAction";
import { callClaude } from "@/lib/claude";
import type { SelectionOutcome } from "@/lib/pipeline/experienceSelector";
import { selectFromRequest } from "@/lib/pipeline/selectRequest";
import type { ExperienceLibrary } from "@/lib/types";

// Server Actions are reachable by direct POST. The session and rate limit
// are checked first; then selectFromRequest validates the arguments and
// their size before anything is sent to Claude. The library comes from the
// browser's storage, which the server can't read.
export async function selectExperiencesAction(
  library: ExperienceLibrary,
  jobDescription: string,
): Promise<SelectionOutcome> {
  return guardClaudeAction(claudeGuard, () =>
    selectFromRequest({ library, jobDescription }, callClaude),
  );
}
