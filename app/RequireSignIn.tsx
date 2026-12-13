"use client";

import { useSyncExternalStore, type ReactNode } from "react";

// proxy.ts sends signed-out visitors to sign-in before this renders. The
// children read browser storage while initializing, so they render on the
// client only.
const noop = () => () => {};
const onClient = () => true;
const onServer = () => false;

export function RequireSignIn({ children }: { children: ReactNode }) {
  const mounted = useSyncExternalStore(noop, onClient, onServer);
  if (!mounted) return <p className="text-zinc-500">Loading…</p>;
  return children;
}
