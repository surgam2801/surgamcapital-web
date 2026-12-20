import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api, ApiError } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";

/** From the most careful up, as the API names them. */
export type RiskTier = "CONSERVATIVE" | "MODERATE" | "MODERATELY_AGGRESSIVE" | "AGGRESSIVE";
export type ModelPortfolio = "SHORT_TERM_GOAL" | "RETIREE" | "GROWTH_LITE" | "GROWTH";
/** What past behaviour in market falls says. UNTESTED: no fall to judge by yet. */
export type Composure = "PASSED" | "NOT_PASSED" | "UNTESTED";
/** CAPACITY: the loss finances can bear. TOLERANCE: the risk wanted. COMPOSURE: behaviour in falls (version 2 on). */
export type RiskSection = "CAPACITY" | "TOLERANCE" | "COMPOSURE";

export type RiskQuestionnaire = {
  version: number;
  validMonths: number;
  sections: { code: RiskSection; questions: { code: string; text: string; answers: { number: number; text: string }[] }[] }[];
};

export type RiskProfile = {
  tier: RiskTier;
  capacity: { score: number; tier: RiskTier };
  tolerance: { score: number; tier: RiskTier };
  composure: { score: number; status: Composure } | null;
  sayDoGap: boolean;
  version: number;
  assessedAt: string;
  validUntil: string;
  expired: boolean;
  goals: { goalId: string; name: string; years: number; modelPortfolio: ModelPortfolio }[];
};

/** `GET /goals/:id/proposal`: a draft mix and SIP range for one goal. It names no fund. */
export type GoalProposal = {
  goalId: string;
  goalName: string;
  years: number;
  targetAmount: number;
  savedAmount: number;
  tier: RiskTier;
  composure: Composure | null;
  portfolio: ModelPortfolio;
  expectedReturnPct: number;
  sip: { lowReturnCase: number; expected: number; highReturnCase: number };
  lines: { category: string; assetClass: string; weightPct: number; expectedReturnPct: number; monthlySip: number }[];
  checks: { code: string; passed: boolean; detail: string }[];
  talkFirst: ("SAY_DO_GAP" | "PROFILE_EXPIRED")[];
  note: string;
};

const PATH = "/investors/me/risk-profile";

export function useRiskQuestionnaire(enabled = true) {
  const { i18n } = useTranslation();
  const lang = i18n.language.slice(0, 2);
  return useQuery({ queryKey: ["risk-questions", lang], queryFn: () => api<RiskQuestionnaire>(`${PATH}/questions?lang=${lang}`), enabled, staleTime: 10 * 60_000 });
}

export function useRiskProfile() {
  const { isAuthenticated } = useAuth();
  return useQuery({ queryKey: ["risk-profile"], queryFn: () => api<{ profile: RiskProfile | null }>(PATH).then((d) => d.profile), enabled: isAuthenticated, retry: false });
}

export function useSaveRiskProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { version: number; answers: Record<string, number> }) => api<{ profile: RiskProfile }>(PATH, { method: "POST", body }).then((d) => d.profile),
    onSuccess: (profile) => {
      queryClient.setQueryData(["risk-profile"], profile);
      void queryClient.invalidateQueries({ queryKey: ["goal-proposal"] });
    },
  });
}

/** Null when the investor has no risk profile yet (the API answers 409 RISK_PROFILE_NEEDED). */
export function useGoalProposal(goalId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ["goal-proposal", goalId],
    enabled: !!goalId && enabled,
    retry: false,
    queryFn: async () => {
      try {
        return await api<GoalProposal>(`/goals/${goalId}/proposal`);
      } catch (err) {
        if (err instanceof ApiError && err.code === "RISK_PROFILE_NEEDED") return null;
        throw err;
      }
    },
  });
}
