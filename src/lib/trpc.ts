import { httpBatchLink } from "@trpc/client";
import { createTRPCReact } from "@trpc/react-query";
import superjson from "superjson";
// Type-only import from the sibling API repo (../surgamcapital-api); erased at build time.
import type { AppRouter } from "@/server/routers";
import { getApiBaseUrl } from "@/lib/api-base";
import { getInvestorToken } from "@/lib/mf/session";

/** tRPC React client for type-safe API calls. */
export const trpc = createTRPCReact<AppRouter>();

/** Creates the tRPC client. Called once in <App />. */
export function createTRPCClient() {
  return trpc.createClient({
    links: [
      httpBatchLink({
        url: `${getApiBaseUrl()}/api/trpc`,
        // tRPC v11: the transformer goes inside httpBatchLink, not at the root.
        transformer: superjson,
        headers() {
          const token = getInvestorToken();
          return token ? { Authorization: `Bearer ${token}` } : {};
        },
        fetch(url, options) {
          return fetch(url, { ...options, credentials: "include" });
        },
      }),
    ],
  });
}
