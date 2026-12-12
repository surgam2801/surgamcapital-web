/** Schemes picked for comparison (max 4), kept for the tab session. */
import { createStore } from "../storage";

export const MAX_COMPARE = 4;
const store = createStore<string[]>("surgam_compare", [], "session");

export const useCompareCodes = () => store.use();

/** Returns false when the list is already full. */
export function addCompare(code: string): boolean {
  const cur = store.get();
  if (cur.includes(code)) return true;
  if (cur.length >= MAX_COMPARE) return false;
  store.set([...cur, code]);
  return true;
}

export const removeCompare = (code: string) => store.set(store.get().filter((c) => c !== code));
export const clearCompare = () => store.set([]);
