/**
 * Fictional portfolio shown when PORTFOLIO_DEMO_MODE is on. NEEDS NEW BACKEND (holdings sync,
 * transactions, advisor): data/demo_portfolio.json. Every figure is made up and must carry the
 * SAMPLE badge.
 */
import demo from "../data/demo_portfolio.json";
import goalsMock from "../data/goals_mock.json";

export type Holding = (typeof demo.holdings)[number];
export type DemoSip = (typeof demo.sips)[number];
export type DemoTxn = (typeof demo.transactions)[number];
export type DemoOrder = (typeof demo.orders)[number];

export const demoData = demo;
export const MEMBERS = demo.members;

export type PortfolioGoal = {
  id: string;
  name: string;
  targetYear: number;
  targetAmount: number;
  savedAmount: number;
  monthlySip: number;
  requiredMonthlySip: number;
};

export const demoGoals: PortfolioGoal[] = goalsMock.goals;

export const goalProgress = (g: PortfolioGoal) => Math.max(0, Math.min(1, g.targetAmount ? g.savedAmount / g.targetAmount : 0));
export const goalShortfall = (g: PortfolioGoal) => Math.max(0, g.requiredMonthlySip - g.monthlySip);
export const goalOnTrack = (g: PortfolioGoal) => goalShortfall(g) < 1;

export function holdingsFor(member: string | null): Holding[] {
  return member && member !== "Family" ? demo.holdings.filter((h) => h.owner === member) : demo.holdings;
}

export function summarise(holdings: Holding[]) {
  const invested = holdings.reduce((s, h) => s + h.invested, 0);
  const currentValue = holdings.reduce((s, h) => s + h.currentValue, 0);
  const gain = currentValue - invested;
  return { invested, currentValue, gain, absoluteReturn: invested ? (gain / invested) * 100 : 0, xirr: demo.summary.xirr };
}

export type AssetSlice = { assetClass: string; value: number; pct: number };

export function allocation(holdings: Holding[]): AssetSlice[] {
  const total = holdings.reduce((s, h) => s + h.currentValue, 0);
  const by = new Map<string, number>();
  for (const h of holdings) by.set(h.assetClass, (by.get(h.assetClass) ?? 0) + h.currentValue);
  return [...by.entries()].map(([assetClass, value]) => ({ assetClass, value, pct: total ? (value / total) * 100 : 0 })).sort((a, b) => b.value - a.value);
}

/** Equity share minus target; positive = above target. */
export function equityGap(slices: AssetSlice[]): number {
  const eq = slices.find((s) => s.assetClass === "Equity")?.pct ?? 0;
  return eq - demo.equityTargetPercent;
}

export type SeriesPoint = { label: string; invested: number; value: number };
export type PerfRange = "1M" | "3M" | "6M" | "1Y" | "3Y" | "ALL";
export const PERF_RANGES: PerfRange[] = ["1M", "3M", "6M", "1Y", "3Y", "ALL"];

/** Illustrative growth curve (spec: demo_portfolio.performanceSeries). */
export function performanceSeries(totalInvested: number, totalValue: number, range: PerfRange, now = new Date(demo.summary.lastUpdated)): SeriesPoint[] {
  const n = { "1M": 1, "3M": 3, "6M": 6, "1Y": 12, "3Y": 36, ALL: 36 }[range];
  const out: SeriesPoint[] = [];
  for (let m = n; m >= 0; m--) {
    const p = (n - m) / n;
    const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
    out.push({ label: d.toISOString().slice(0, 10), invested: totalInvested * (0.12 + 0.88 * p), value: totalValue * (0.11 + 0.89 * p) });
  }
  return out;
}

export function holdingSeries(h: Holding): SeriesPoint[] {
  return Array.from({ length: 13 }, (_, m) => ({ label: `M${m}`, invested: h.invested * (0.2 + 0.8 * (m / 12)), value: h.currentValue * (0.18 + 0.82 * (m / 12)) }));
}
