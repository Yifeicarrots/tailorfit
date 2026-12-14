import { z } from "zod";
import { experienceLibrarySchema } from "@/lib/types";

// "mustInclude" is written only by the two team members, never by Claude.
// An empty list is a real label: the job fits nothing in the library.
export const evalFixtureSchema = z.object({
  name: z.string().min(1),
  library: experienceLibrarySchema,
  jobDescription: z
    .string()
    .refine((text) => text.trim().length > 0, "must not be empty"),
  mustInclude: z.array(z.string().min(1)),
});

export type EvalFixture = z.infer<typeof evalFixtureSchema>;

export type FixtureParseResult =
  | { ok: true; fixture: EvalFixture }
  | { ok: false; unlabeled: boolean; problems: string[] };

function findLabelProblems(fixture: EvalFixture): string[] {
  const libraryIds = new Set(fixture.library.map((item) => item.id));
  const seen = new Set<string>();
  const problems: string[] = [];
  for (const id of fixture.mustInclude) {
    if (!libraryIds.has(id)) {
      problems.push(`mustInclude ID "${id}" is not in the library`);
    } else if (seen.has(id)) {
      problems.push(`mustInclude ID "${id}" is listed more than once`);
    }
    seen.add(id);
  }
  return problems;
}

// Unlabeled means the fixture is otherwise valid and only waits for labels.
function isUnlabeled(json: unknown, issues: z.ZodError["issues"]): boolean {
  const missingLabels =
    typeof json === "object" && json !== null && !("mustInclude" in json);
  return (
    missingLabels && issues.every((issue) => issue.path[0] === "mustInclude")
  );
}

export function parseFixture(json: unknown): FixtureParseResult {
  const parsed = evalFixtureSchema.safeParse(json);
  if (!parsed.success) {
    const issues = parsed.error.issues;
    return {
      ok: false,
      unlabeled: isUnlabeled(json, issues),
      problems: issues.map(
        (issue) => `${issue.path.join(".") || "fixture"}: ${issue.message}`,
      ),
    };
  }
  const problems = findLabelProblems(parsed.data);
  if (problems.length > 0) {
    return { ok: false, unlabeled: false, problems };
  }
  return { ok: true, fixture: parsed.data };
}
