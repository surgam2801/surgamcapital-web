import type { inferRouterOutputs } from "@trpc/server";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import type { AppRouter } from "@/server/routers";
import { clearInvestorToken, getInvestorToken, setInvestorToken, subscribeInvestorToken } from "@/lib/mf/session";
import { trpc } from "@/lib/trpc";

export type Investor = NonNullable<inferRouterOutputs<AppRouter>["investor"]["me"]>;

/** Reactive read of the stored investor JWT. */
export function useInvestorToken(): string | null {
  return useSyncExternalStore(subscribeInvestorToken, getInvestorToken, () => null);
}

/**
 * Investor auth: phone + OTP, JWT bearer token kept in localStorage (see lib/mf/session.ts) and sent
 * by the tRPC link as `Authorization: Bearer <token>`.
 *
 * - `requestOtp.mutate({ phone })` -> `{ ok: true, devOtp? } | { ok: false, retryInSec }`
 * - `verifyOtp.mutateAsync({ phone, otp })` stores the token and refetches everything.
 * - `logout()` forgets the token and refetches.
 */
export function useAuth() {
  const utils = trpc.useUtils();
  const token = useInvestorToken();
  const me = trpc.investor.me.useQuery(undefined, { enabled: !!token, retry: false, staleTime: 60_000 });

  // A token the API no longer accepts (expired, secret rotated) resolves to `null`: drop it.
  useEffect(() => {
    if (token && me.isSuccess && me.data == null) clearInvestorToken();
  }, [token, me.isSuccess, me.data]);

  const requestOtp = trpc.investor.requestOtp.useMutation();
  const verifyOtp = trpc.investor.verifyOtp.useMutation({
    onSuccess: async (r) => {
      setInvestorToken(r.token);
      await utils.invalidate();
    },
  });

  const logout = useCallback(async () => {
    clearInvestorToken();
    await utils.invalidate();
  }, [utils]);

  const investor: Investor | null = token ? (me.data ?? null) : null;

  return {
    investor,
    isAuthenticated: !!investor,
    loading: !!token && me.isPending,
    error: me.error,
    requestOtp,
    verifyOtp,
    logout,
    refresh: me.refetch,
  };
}
