import calculators from "./data/calculators.json";
import education from "./data/education_articles.json";

export type CalculatorTool = { id: string; title: string; tabLabel: string; description: string; lucide: string };
export type CalcInput = { key: string; label?: string; default?: unknown; min?: number; max?: number; divisions?: number; prefix?: string; suffix?: string; decimals?: number; integer?: boolean; minTargetMode?: number; maxTargetMode?: number; defaultTargetMode?: number; labelTargetMode?: string };

export const GOAL_TOOLS = calculators.goalCalculatorTools as CalculatorTool[];
export const INVESTMENT_TOOLS = calculators.investmentCalculatorTools as CalculatorTool[];
export const ALL_TOOLS = [...GOAL_TOOLS, ...INVESTMENT_TOOLS];
export const CALC_INPUTS = calculators.inputs as unknown as { goal: CalcInput[]; sip: CalcInput[]; lumpsum: CalcInput[] };

export type Article = { slug: string; title: string; summary: string; lucide: string; sections: { heading: string; body: string }[] };
export const ARTICLES = education.articles as Article[];

export const EXPLORE_TOOL_SLUGS = ["performance", "nfo", "return-analyzer", "industry-analyzer", "debt-analyzer", "goal-planning", "tax-harvesting"] as const;
