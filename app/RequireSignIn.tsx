"use client";

import Link from "next/link";
import { createContext, use, useMemo, type ReactNode } from "react";
import { authClient } from "@/lib/auth/client";
import { browserStore } from "@/lib/storage/browserStore";
import type { KeyValueStore } from "@/lib/storage/storage";
import { userStore } from "@/lib/storage/userStore";

const UserStoreContext = createContext<KeyValueStore | null>(null);

// Browser storage for the signed-in user. Only usable inside RequireSignIn.
export function useUserStore(): KeyValueStore {
  const store = use(UserStoreContext);
  if (!store) throw new Error("useUserStore must be used inside RequireSignIn");
  return store;
}

// proxy.ts sends signed-out visitors to sign-in before this renders. The
// session is read again here to key browser storage by user ID, so accounts
// sharing a browser don't share data. Children read storage while
// initializing, so they render on the client only, after the session loads.
export function RequireSignIn({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user.id;
  const store = useMemo(
    () => (userId ? userStore(browserStore(), userId) : null),
    [userId],
  );

  if (isPending) return <p className="text-zinc-500">Loading…</p>;

  if (!store) {
    return (
      <p className="text-zinc-600 dark:text-zinc-400">
        Please sign in first.{" "}
        <Link href="/auth/sign-in" className="font-medium underline">
          Go to sign-in
        </Link>
      </p>
    );
  }

  // Keyed by user ID so a session that switches accounts without a reload
  // remounts the screens, instead of saving one user's state under another
  // user's keys.
  return (
    <UserStoreContext key={userId} value={store}>
      {children}
    </UserStoreContext>
  );
}
