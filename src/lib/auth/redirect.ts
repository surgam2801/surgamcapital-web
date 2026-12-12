/**
 * Where to go after sign-in. Only same-site paths are allowed ("/x", not "//host" or "https://..."),
 * so a crafted `?next=` cannot send the user to another site.
 */
export function safeNext(next: string | null | undefined, fallback = "/dashboard"): string {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return fallback;
  }
  return next;
}

/** Login URL that returns to `path` afterwards. */
export function loginPath(path?: string): string {
  return path && path !== "/" ? `/login?next=${encodeURIComponent(path)}` : "/login";
}
