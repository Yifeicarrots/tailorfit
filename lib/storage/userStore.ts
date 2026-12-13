import type { KeyValueStore } from "@/lib/storage/storage";

// Wraps a store so every key is prefixed with the signed-in user's ID, so
// accounts that share a browser never see each other's data.
export function userStore(store: KeyValueStore, userId: string): KeyValueStore {
  const prefixed = (key: string) => `tailorfit:user:${userId}:${key}`;
  return {
    getItem: (key) => store.getItem(prefixed(key)),
    setItem: (key, value) => store.setItem(prefixed(key), value),
    removeItem: (key) => store.removeItem(prefixed(key)),
  };
}
