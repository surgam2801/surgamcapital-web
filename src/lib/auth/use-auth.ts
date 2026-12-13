import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useSyncExternalStore } from "react";
import { clearWatchlist } from "@/features/investor/repos/watchlist";
import { api } from "@/lib/api/client";
import { firebaseAuthEnabled } from "@/lib/firebase";
import { firebaseAuthApi } from "./firebase-auth";
import {
  clearSession,
  getInvestorToken,
  setSession,
  subscribeInvestorToken,
  type Tokens,
} from "@/lib/mf/session";

/** `GET /investors/me`. */
export type Investor = {
  fullName: string | null;
  maskedMobile: string;
  email: string | null;
  kycStatus: string;
};

/** A code sent to the investor's mobile, to be entered on the next screen. */
export type OtpChallenge = {
  challengeId: string;
  maskedDestination: string;
  expiresInSeconds: number;
};

/** Reactive read of the stored access token. */
export function useInvestorToken(): string | null {
  return useSyncExternalStore(
    subscribeInvestorToken,
    getInvestorToken,
    () => null,
  );
}

const post = <T>(path: string, body: unknown) =>
  api<T>(path, { method: "POST", body });

/** Sign in and sign up work as in the mobile app: details first, then a code sent to the mobile number. */
export const authApi = {
  login: (input: {
    username: string;
    password: string;
  }): Promise<OtpChallenge> =>
    firebaseAuthEnabled
      ? firebaseAuthApi.login(input)
      : post<OtpChallenge>("/auth/login", input),
  register: (input: {
    username: string;
    password: string;
    email: string;
    mobileNumber: string;
  }): Promise<OtpChallenge> =>
    firebaseAuthEnabled
      ? firebaseAuthApi.register(input)
      : post<OtpChallenge>("/auth/register", input),
  resend: (challengeId: string) =>
    post<OtpChallenge>("/auth/otp/resend", { challengeId }),
  forgotPassword: (
    identifier: string,
  ): Promise<{ challengeId: string; expiresInSeconds: number }> =>
    firebaseAuthEnabled
      ? firebaseAuthApi.forgotPassword(identifier)
      : post<{ challengeId: string; expiresInSeconds: number }>(
          "/auth/forgot-password",
          { identifier },
        ),
  resetPassword: (input: {
    challengeId: string;
    otp: string;
    newPassword: string;
  }) => post<{ updated: boolean }>("/auth/reset-password", input),
};

/** The investor from the API; with Firebase sign-in and no API reachable, the Firebase profile. */
async function loadInvestor(): Promise<Investor> {
  try {
    return await api<Investor>("/investors/me");
  } catch (err) {
    const user = firebaseAuthEnabled ? firebaseAuthApi.currentUser() : null;
    if (!user) throw err;
    return {
      fullName: user.displayName,
      maskedMobile: "",
      email: user.email,
      kycStatus: "NOT_STARTED",
    };
  }
}

export function useAuth() {
  const queryClient = useQueryClient();
  const token = useInvestorToken();
  const me = useQuery({
    queryKey: ["me"],
    queryFn: loadInvestor,
    enabled: !!token,
    retry: false,
    staleTime: 60_000,
  });

  const verifyOtp = useCallback(
    async (input: { challengeId: string; otp: string }) => {
      setSession(await post<Tokens>("/auth/otp/verify", input));
      await queryClient.invalidateQueries();
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    await api("/auth/logout", { method: "POST" }).catch(() => undefined);
    if (firebaseAuthEnabled) await firebaseAuthApi.logout();
    clearSession();
    clearWatchlist();
    queryClient.clear();
  }, [queryClient]);

  const investor: Investor | null = token ? (me.data ?? null) : null;

  return {
    investor,
    isAuthenticated: !!investor,
    loading: !!token && me.isPending,
    error: me.error,
    verifyOtp,
    logout,
    refresh: me.refetch,
  };
}
