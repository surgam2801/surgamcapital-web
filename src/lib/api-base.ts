/**
 * Where the tRPC API lives.
 *
 * 1. `VITE_API_BASE_URL` (build-time env) wins when set.
 * 2. On localhost / 127.0.0.1 the API is assumed on port 3000 (`pnpm dev` in surgamcapital-api).
 * 3. Sandbox preview hosts of the form `8081-<id>.<domain>` map to `3000-<id>.<domain>`.
 * 4. Otherwise "" (same origin, relative `/api/trpc`), e.g. behind a reverse proxy.
 */
export function resolveApiBaseUrl(
  envUrl: string | undefined,
  location: Pick<Location, "protocol" | "hostname"> | undefined,
): string {
  if (envUrl) return envUrl.replace(/\/+$/, "");
  if (!location) return "";
  const { protocol, hostname } = location;
  if (hostname === "localhost" || hostname === "127.0.0.1") return `${protocol}//${hostname}:3000`;
  const apiHostname = hostname.replace(/^8081-/, "3000-");
  if (apiHostname !== hostname) return `${protocol}//${apiHostname}`;
  return "";
}

export function getApiBaseUrl(): string {
  return resolveApiBaseUrl(
    import.meta.env.VITE_API_BASE_URL as string | undefined,
    typeof window === "undefined" ? undefined : window.location,
  );
}
