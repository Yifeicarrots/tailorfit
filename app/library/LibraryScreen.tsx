"use client";

import { useSyncExternalStore } from "react";
import { LibraryEditor } from "./LibraryEditor";

// proxy.ts keeps signed-out visitors off this page. LibraryEditor reads
// browser storage while initializing, so it renders on the client only.
const noop = () => () => {};
const onClient = () => true;
const onServer = () => false;

export function LibraryScreen() {
  const mounted = useSyncExternalStore(noop, onClient, onServer);
  if (!mounted) return <p className="text-zinc-500">Loading…</p>;
  return <LibraryEditor />;
}
