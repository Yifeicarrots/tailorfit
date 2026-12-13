import { createAuthClient } from "@neon/auth/next";

// Browser client; talks to the same-origin proxy in app/api/auth.
export const authClient = createAuthClient();
