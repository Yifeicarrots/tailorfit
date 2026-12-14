import { z } from "zod";
import { selectionResultSchema, type SelectionResult } from "@/lib/types";
import type { Db } from "./db";

// One draft per user: the job description being tailored for and, once the
// selector has run, the user's final selection (#5), which /review reads (#7).
const draftSchema = z.object({
  jobDescription: z.string().trim().min(1),
  selection: selectionResultSchema.nullable(),
});

export type Draft = {
  jobDescription: string;
  selection: SelectionResult | null;
};

type Outcome = { ok: true } | { ok: false; error: string };

// `draft` comes from a Server Action, so it is untrusted until parsed.
export async function saveDraft(
  db: Db,
  userId: string,
  draft: unknown,
): Promise<Outcome> {
  const parsed = draftSchema.safeParse(draft);
  if (!parsed.success) {
    return { ok: false, error: "The job description or selection is invalid" };
  }
  const { jobDescription, selection } = parsed.data;
  await db.query(
    `insert into tailoring_drafts (user_id, job_description, selection, updated_at)
     values ($1, $2, $3, now())
     on conflict (user_id) do update set
       job_description = excluded.job_description,
       selection = excluded.selection,
       updated_at = excluded.updated_at`,
    [
      userId,
      jobDescription,
      selection === null ? null : JSON.stringify(selection),
    ],
  );
  return { ok: true };
}

export async function loadDraft(db: Db, userId: string): Promise<Draft | null> {
  const { rows } = await db.query<{
    job_description: string;
    selection: unknown;
  }>(
    "select job_description, selection from tailoring_drafts where user_id = $1",
    [userId],
  );
  if (rows.length === 0) return null;
  return draftSchema.parse({
    jobDescription: rows[0].job_description,
    selection: rows[0].selection,
  });
}
