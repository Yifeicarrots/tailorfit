import "server-only";
import { z } from "zod";
import type { CallClaude } from "@/lib/claude";
import { experienceSchema } from "@/lib/types";
import { checkRequestSize } from "./requestLimits";
import { rewriteResume, type RewriteOutcome } from "./resumeRewriter";

// Server Actions are reachable by direct POST, so their arguments are
// untrusted and checked here before any Claude call.
const rewriteRequestSchema = z.object({
  experiences: z.array(experienceSchema).min(1),
  jobDescription: z.string().trim().min(1),
});

export async function rewriteFromRequest(
  input: unknown,
  callClaude: CallClaude,
): Promise<RewriteOutcome> {
  const parsed = rewriteRequestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Select at least one item and enter a job description",
    };
  }
  const size = checkRequestSize(
    parsed.data.experiences,
    parsed.data.jobDescription,
  );
  if (!size.ok) return size;
  try {
    return await rewriteResume(parsed.data, callClaude);
  } catch (error) {
    // callClaude's errors never include prompt or response content.
    return {
      ok: false,
      error: error instanceof Error ? error.message : "The rewrite failed",
    };
  }
}
