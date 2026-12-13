/**
 * Watchlist. Signed in, it is the investor's saved list on the server, shared with the mobile app;
 * the browser keeps a copy. Signed out, it lives in this browser only.
 */
import { useEffect } from "react";
import { api } from "@/lib/api/client";
import { getInvestorToken } from "@/lib/mf/session";
import { createStore } from "../storage";
import type { SchemeRow } from "../schemes";

export type WatchItem = { code: string; name: string; amc: string; category: string; nav: number | null; sample: boolean };

const store = createStore<WatchItem[]>("surgam_watchlist", []);

type ServerScheme = { schemeCode: string; schemeName: string; amcName: string; category: string; latestNav: number | null };

export function useWatchlist() {
  const items = store.use();
  useEffect(() => {
    if (!getInvestorToken()) return;
    api<{ items: ServerScheme[] }>("/investors/me/watchlist")
      .then((r) => store.set(r.items.map((s) => ({ code: s.schemeCode, name: s.schemeName, amc: s.amcName, category: s.category, nav: s.latestNav, sample: false }))))
      .catch(() => undefined); // offline or signed out: keep showing the copy
  }, []);
  return items;
}

export const clearWatchlist = () => store.clear();

function save(method: "POST" | "DELETE", code: string) {
  if (getInvestorToken()) void api(`/investors/me/watchlist/${code}`, { method }).catch(() => undefined);
}

export function isWatched(items: WatchItem[], code: string) {
  return items.some((i) => i.code === code);
}

export function addToWatchlist(row: SchemeRow) {
  const items = store.get();
  if (isWatched(items, row.code)) return;
  save("POST", row.code);
  store.set([{ code: row.code, name: row.name, amc: row.amc, category: row.subCategory || row.category, nav: row.nav, sample: row.sample }, ...items]);
}

export function removeFromWatchlist(code: string) {
  save("DELETE", code);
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
