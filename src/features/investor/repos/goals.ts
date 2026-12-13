import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { PortfolioGoal } from "./demo-portfolio";
import { api } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";

/** `GET /goals`: the mobile goal shape plus the plan inputs the web planner shows. */
export type ApiGoal = PortfolioGoal & { id: string; goalType: string; targetToday: number; years: number; inflationPct: number; returnPct: number };

export type GoalInput = { name: string; goalType: string; targetToday: number; years: number; inflationPct: number; returnPct: number };

/** The API takes the future cost and year; the planner works from today's cost and a number of years. */
export function goalBody(g: GoalInput, now = new Date()) {
  return {
    name: g.name,
    goalType: g.goalType,
    targetYear: now.getFullYear() + Math.max(1, Math.round(g.years)),
    targetAmount: Math.round(g.targetToday * Math.pow(1 + g.inflationPct / 100, g.years)),
    amountToday: g.targetToday,
    inflationPct: g.inflationPct,
    returnPct: g.returnPct,
  };
}

export function useGoalList() {
  const { isAuthenticated } = useAuth();
  return useQuery({ queryKey: ["goals"], queryFn: () => api<ApiGoal[]>("/goals"), enabled: isAuthenticated, retry: false });
}

export function useAddGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (g: GoalInput) => api<ApiGoal>("/goals", { method: "POST", body: goalBody(g) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] }),
  });
}

export function useRemoveGoal(options: { onError?: () => void } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/goals/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] }),
    ...options,
  });
}
