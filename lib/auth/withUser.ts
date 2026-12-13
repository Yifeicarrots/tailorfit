type Failure = { ok: false; error: string };

// Server Actions are public endpoints: every one that touches user data
// checks the session on the server first.
export async function withUser<T>(
  getUserId: () => Promise<string | null>,
  run: (userId: string) => Promise<T>,
): Promise<T | Failure> {
  const userId = await getUserId();
  if (userId === null) return { ok: false, error: "Please sign in first" };
  return run(userId);
}
