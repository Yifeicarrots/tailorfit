"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { browserStore } from "@/lib/storage/browserStore";
import { loadUserName } from "@/lib/storage/storage";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

// undefined = not read yet (server render and hydration), null = signed out.
const readUserName = () => loadUserName(browserStore());
const unknown = () => undefined;

// Children render only on the client after sign-in is confirmed, so they can
// read storage while initializing their state.
export function RequireSignIn({ children }: { children: ReactNode }) {
  const userName = useSyncExternalStore(subscribe, readUserName, unknown);

  if (userName === undefined) {
    return <p className="text-zinc-500">Loading…</p>;
  }

  if (userName === null) {
    return (
      <p className="text-zinc-600 dark:text-zinc-400">
        Please sign in first.{" "}
        <Link href="/" className="font-medium underline">
          Go to sign-in
        </Link>
      </p>
    );
  }

  return children;
}
