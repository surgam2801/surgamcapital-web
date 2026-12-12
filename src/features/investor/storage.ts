import { useSyncExternalStore } from "react";

type Kind = "local" | "session";

function area(kind: Kind): Storage | null {
  try {
    return kind === "local" ? localStorage : sessionStorage;
  } catch {
    return null;
  }
}

/**
 * Small persisted store usable with `useSyncExternalStore`. Values are JSON; reads are cached so the
 * snapshot identity is stable until the value changes (here, in another tab, or via `set`).
 */
export function createStore<T>(key: string, fallback: T, kind: Kind = "local") {
  const listeners = new Set<() => void>();
  let cache: { raw: string | null; value: T } | null = null;

  function read(): T {
    const raw = area(kind)?.getItem(key) ?? null;
    if (cache && cache.raw === raw) return cache.value;
    let value = fallback;
    if (raw != null) {
      try {
        value = JSON.parse(raw) as T;
      } catch {
        value = fallback;
      }
    }
    cache = { raw, value };
    return value;
  }

  function emit() {
    for (const l of listeners) l();
  }

  function subscribe(l: () => void) {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key || e.key === null) l();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  }

  return {
    get: read,
    set(value: T) {
      try {
        area(kind)?.setItem(key, JSON.stringify(value));
      } catch {
        // storage full or blocked: keep working from memory for this session
        cache = { raw: JSON.stringify(value), value };
      }
      emit();
    },
    clear() {
      try {
        area(kind)?.removeItem(key);
      } catch {
        // ignore
      }
      cache = null;
      emit();
    },
    use(): T {
      return useSyncExternalStore(subscribe, read, () => fallback);
    },
  };
}
