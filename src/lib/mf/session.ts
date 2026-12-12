/**
 * Investor session token (JWT from `investor.verifyOtp`), stored in localStorage.
 * The key is unchanged from the Expo app so existing signed-in browsers stay signed in.
 */
export const INVESTOR_TOKEN_KEY = "surgam_investor_token";

export function getInvestorToken(): string | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage.getItem(INVESTOR_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setInvestorToken(token: string) {
  localStorage.setItem(INVESTOR_TOKEN_KEY, token);
  emit();
}

export function clearInvestorToken() {
  try {
    localStorage.removeItem(INVESTOR_TOKEN_KEY);
  } catch {
    // ignore
  }
  emit();
}

// Change notifications, so React can re-render when the token changes in this tab or another one.
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

export function subscribeInvestorToken(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === INVESTOR_TOKEN_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
