import { z } from "zod";
import {
  experienceLibrarySchema,
  selectionResultSchema,
  type ExperienceLibrary,
  type SelectionResult,
} from "@/lib/types";

export type KeyValueStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const LIBRARY_KEY = "tailorfit:library";
const LIBRARY_BACKUP_KEY = "tailorfit:library:backup";
const USER_NAME_KEY = "tailorfit:userName";
const JOB_DESCRIPTION_KEY = "tailorfit:jobDescription";
const SELECTION_KEY = "tailorfit:selection";

const userNameSchema = z.string().min(1);

// Parses and validates a stored string; corrupted or invalid data returns
// { ok: false } instead of throwing.
function parseJson<T>(
  raw: string,
  schema: z.ZodType<T>,
): { ok: true; value: T } | { ok: false } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false };
  }
  const result = schema.safeParse(parsed);
  return result.success ? { ok: true, value: result.data } : { ok: false };
}

// Missing, corrupted, or invalid data returns the fallback.
function readJson<T>(
  store: KeyValueStore,
  key: string,
  schema: z.ZodType<T>,
  fallback: T,
): T {
  const raw = store.getItem(key);
  if (raw === null) return fallback;
  const result = parseJson(raw, schema);
  return result.ok ? result.value : fallback;
}

export function saveLibrary(store: KeyValueStore, library: ExperienceLibrary): void {
  store.setItem(LIBRARY_KEY, JSON.stringify(library));
}

export function loadLibrary(store: KeyValueStore): ExperienceLibrary {
  return readJson(store, LIBRARY_KEY, experienceLibrarySchema, []);
}

export function loadLibraryWithBackup(store: KeyValueStore): {
  library: ExperienceLibrary;
  backedUp: boolean;
} {
  const raw = store.getItem(LIBRARY_KEY);
  if (raw === null) return { library: [], backedUp: false };
  const result = parseJson(raw, experienceLibrarySchema);
  if (result.ok) return { library: result.value, backedUp: false };
  // Keep the unreadable data so the next save can't destroy it.
  store.setItem(LIBRARY_BACKUP_KEY, raw);
  return { library: [], backedUp: true };
}

export function saveUserName(store: KeyValueStore, name: string): void {
  store.setItem(USER_NAME_KEY, JSON.stringify(name));
}

export function loadUserName(store: KeyValueStore): string | null {
  return readJson(store, USER_NAME_KEY, userNameSchema, null);
}

export function clearUserName(store: KeyValueStore): void {
  store.removeItem(USER_NAME_KEY);
}

export function saveJobDescription(store: KeyValueStore, jobDescription: string): void {
  store.setItem(JOB_DESCRIPTION_KEY, JSON.stringify(jobDescription));
}

export function loadJobDescription(store: KeyValueStore): string {
  return readJson(store, JOB_DESCRIPTION_KEY, z.string(), "");
}

export function saveSelection(store: KeyValueStore, selection: SelectionResult): void {
  store.setItem(SELECTION_KEY, JSON.stringify(selection));
}

export function loadSelection(store: KeyValueStore): SelectionResult | null {
  return readJson(store, SELECTION_KEY, selectionResultSchema.nullable(), null);
}
