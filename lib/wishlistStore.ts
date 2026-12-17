import { useSyncExternalStore } from "react";
import { WISHLIST_MAX, parseWishlistIds } from "./wishlist";

/**
 * The visitor's saved list, kept in their own browser.
 *
 * Ids only (see lib/wishlist.ts). One small store shared by every heart, the
 * header count and the wishlist page, so they agree without passing anything
 * around, and a heart tapped in one tab shows in another.
 *
 * Storage can be unavailable (a private window, a locked-down browser). The list
 * then lives in memory for the visit instead of throwing — the hearts still
 * work, they just do not outlast the tab.
 */

const KEY = "alpoe.wishlist.v1";
const CHANGED = "alpoe:wishlist-changed";

const EMPTY: string[] = [];

let memory: string[] = EMPTY;
let cachedRaw: string | null | undefined;
let cached: string[] = EMPTY;

function read(): string[] {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return memory;
  }
  // useSyncExternalStore compares snapshots by identity, so the same stored
  // text must give back the same array or the page re-renders forever.
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  let ids: string[] = EMPTY;
  if (raw) {
    try {
      ids = parseWishlistIds(JSON.parse(raw));
    } catch {
      ids = EMPTY;
    }
  }
  cached = ids.length ? ids : EMPTY;
  return cached;
}

function write(ids: string[]): void {
  memory = ids.length ? ids : EMPTY;
  try {
    if (ids.length) window.localStorage.setItem(KEY, JSON.stringify(ids));
    else window.localStorage.removeItem(KEY);
  } catch {
    // Kept in memory above.
  }
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGED, onChange);
  // Fires in the *other* tabs when this one writes.
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The saved ids. Empty on the server and during hydration, then the real list. */
export function useWishlistIds(): string[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** False on the server and during hydration, true after — for "not loaded yet" states. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/** Adds the id if absent, removes it if present. False when the list is full. */
export function toggleWishlistId(id: string): boolean {
  const ids = read();
  if (ids.includes(id)) {
    write(ids.filter((x) => x !== id));
    return true;
  }
  if (ids.length >= WISHLIST_MAX) return false;
  write([...ids, id]);
  return true;
}

export function removeWishlistIds(remove: string[]): void {
  const drop = new Set(remove);
  const ids = read();
  const next = ids.filter((id) => !drop.has(id));
  if (next.length !== ids.length) write(next);
}

/** Adds what fits, keeping the visitor's own order first. Returns how many were left out. */
export function addWishlistIds(add: string[]): number {
  const ids = read();
  const merged = parseWishlistIds([...ids, ...add].join(","));
  const wanted = new Set([...ids, ...add]).size;
  if (merged.length !== ids.length) write(merged);
  return Math.max(0, wanted - merged.length);
}
