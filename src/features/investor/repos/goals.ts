import type { Goal } from "@/shared/mf/types";
import type { PortfolioGoal } from "./demo-portfolio";

/**
 * Map an API goal (`goals.list`) onto the mobile goal shape. The API stores the plan inputs only:
 * saved amount and the SIP linked to a goal are NEEDS NEW BACKEND, so they start at zero ("SIP not started").
 */
export function fromApiGoal(g: Goal): PortfolioGoal {
  const created = new Date(g.createdAt);
  const targetAmount = g.targetToday * Math.pow(1 + g.inflationPct / 100, g.years);
  const monthlyRate = g.returnPct / 100 / 12;
  const months = Math.round(g.years * 12);
  const growth = monthlyRate > 0 ? (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate : months;
  const requiredMonthlySip = growth > 0 ? Math.ceil(targetAmount / growth) : 0;
  return {
    id: g.id,
    name: g.name,
    targetYear: (Number.isNaN(created.getTime()) ? new Date() : created).getFullYear() + Math.round(g.years),
    targetAmount,
    savedAmount: 0,
    monthlySip: 0,
    requiredMonthlySip,
  };
}
