/**
 * Investor session for the shared `/api/v1`: a short-lived access token and a one-use refresh
 * token, stored in localStorage.
 */
export const INVESTOR_TOKEN_KEY = "surgam_investor_token";

export function getInvestorToken(): string | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage.getItem(INVESTOR_TOKEN_KEY);
  } catch {
    return null;
  }
}

const REFRESH_TOKEN_KEY = "surgam_refresh_token";

export type Tokens = { accessToken: string; refreshToken: string };

export function getRefreshToken(): string | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage.getItem(REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setSession(tokens: Tokens) {
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  localStorage.setItem(INVESTOR_TOKEN_KEY, tokens.accessToken);
  emit();
}

export function clearSession() {
  try {
    localStorage.removeItem(INVESTOR_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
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
