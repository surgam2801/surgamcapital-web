/**
 * Watchlist, stored in this browser (localStorage). NEEDS NEW BACKEND (`watchlist.list/add/remove`,
 * investor-scoped); the snapshot keeps the list readable without extra API calls.
 */
import { createStore } from "../storage";
import type { SchemeRow } from "../schemes";

export type WatchItem = { code: string; name: string; amc: string; category: string; nav: number | null; sample: boolean };

const store = createStore<WatchItem[]>("surgam_watchlist", []);

export const useWatchlist = () => store.use();

export function isWatched(items: WatchItem[], code: string) {
  return items.some((i) => i.code === code);
}

export function addToWatchlist(row: SchemeRow) {
  const items = store.get();
  if (isWatched(items, row.code)) return;
  store.set([{ code: row.code, name: row.name, amc: row.amc, category: row.subCategory || row.category, nav: row.nav, sample: row.sample }, ...items]);
}

export function removeFromWatchlist(code: string) {
  store.set(store.get().filter((i) => i.code !== code));
}

/** Returns the new state (true = now saved). */
export function toggleWatchlist(row: SchemeRow): boolean {
  if (isWatched(store.get(), row.code)) {
    removeFromWatchlist(row.code);
    return false;
  }
  addToWatchlist(row);
  return true;
}
