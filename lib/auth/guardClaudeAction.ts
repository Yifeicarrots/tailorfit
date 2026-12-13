type Failure = { ok: false; error: string };

export type GuardDeps = {
  getUserId: () => Promise<string | null>;
};

// Server Actions are public endpoints, so every Claude call checks the
// session on the server first.
export async function guardClaudeAction<T>(
  deps: GuardDeps,
  run: (userId: string) => Promise<T>,
): Promise<T | Failure> {
  const userId = await deps.getUserId();
  if (userId === null) return { ok: false, error: "Please sign in first" };
  return run(userId);
}
