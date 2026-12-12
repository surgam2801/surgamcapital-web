import advisorNotes from "./data/fund_advisor_notes.json";
import metricsFile from "./data/mock_scheme_metrics.json";
import catalogEquity from "./data/catalog_equity.json";
import catalogOther from "./data/catalog_other.json";
import { FUND_SAMPLE_MODE } from "./config";
import type { NavPoint, Returns, SchemeWithReturns } from "@/shared/mf/types";

/** One scheme as the investor screens show it, whichever source (live API or captured sample) it came from. */
export type SchemeRow = {
  code: string;
  name: string;
  amc: string;
  /** Broad group from the source, e.g. "Equity", or the AMFI section header in sample mode. */
  category: string;
  subCategory: string;
  nav: number | null;
  navDate: string | null;
  plan: "Direct" | "Regular" | null;
  option: "Growth" | "IDCW" | null;
  r1y: number | null;
  r3y: number | null;
  r5y: number | null;
  risk: string | null;
  expense: number | null;
  minSip: number | null;
  /** True when risk/expense/min SIP (or the whole scheme) are illustrative values, not live data. */
  demoMetrics: boolean;
  /** True when the scheme itself comes from the captured sample. */
  sample: boolean;
};

export type RiskLevel = "LOW" | "MODERATE" | "MODERATELY_HIGH" | "HIGH" | "VERY_HIGH";

// ---------------------------------------------------------------- browse taxonomy

export const GROUPS = ["Equity", "Debt", "Hybrid", "SIF", "Other"] as const;
export type Group = (typeof GROUPS)[number];
export const COMING_SOON_GROUPS: readonly string[] = advisorNotes.browse.comingSoonGroups;
export const SUBCATEGORIES: Record<string, string[]> = advisorNotes.browse.subcategories;

export const groupOfSub = (sub: string): Group | null => {
  for (const [g, subs] of Object.entries(SUBCATEGORIES)) if (subs.includes(sub)) return g as Group;
  return null;
};

/** How a browse sub-category maps onto API queries (parity spec 5.10 data mapping). */
export type SubQuery = { category?: string; subCategories?: string[]; q?: string };

export const SUB_QUERIES: Record<string, SubQuery> = {
  "Large Cap": { category: "Equity", subCategories: ["Large Cap Fund"] },
  "Mid Cap": { category: "Equity", subCategories: ["Mid Cap Fund"] },
  "Small Cap": { category: "Equity", subCategories: ["Small Cap Fund"] },
  "Multi Cap": { category: "Equity", subCategories: ["Multi Cap Fund"] },
  "Flexi Cap": { category: "Equity", subCategories: ["Flexi Cap Fund"] },
  "Large & Mid Cap": { category: "Equity", subCategories: ["Large & Mid Cap Fund"] },
  ELSS: { category: "Equity", subCategories: ["ELSS", "ELSS- Tax Saver Fund", "ELSS Fund"] },
  Index: { subCategories: ["Index Funds"] },
  // Needs a multi-sub-category API param; for now several queries merged on the client.
  "Other Equity": { category: "Equity", subCategories: ["Contra Fund", "Dividend Yield Fund", "Focused Fund", "Sectoral/ Thematic", "Value Fund"] },
  Gold: { q: "gold" },
  International: { subCategories: ["FoF Overseas", "Fund of Funds investing overseas"] },
};

// ---------------------------------------------------------------- plan / option / risk helpers

/** The API has no plan/option field yet (NEEDS NEW BACKEND), so read them from the scheme name. */
export function parsePlan(name: string): "Direct" | "Regular" | null {
  if (/\bdirect\b/i.test(name)) return "Direct";
  if (/\bregular\b/i.test(name)) return "Regular";
  return null;
}

export function parseOption(name: string): "Growth" | "IDCW" | null {
  if (/\b(idcw|dividend|payout|reinvest)/i.test(name)) return "IDCW";
  if (/\bgrowth\b/i.test(name)) return "Growth";
  return null;
}

/** "VERY_HIGH" -> "VERY HIGH"; `null` -> null. */
export const riskText = (risk: string | null | undefined) => (risk ? risk.replace(/_/g, " ") : null);

/** Whole-word, start-of-word search the way the mobile app matches scheme code / ISIN too. */
export function matchesQuery(row: SchemeRow & { isin?: string | null }, q: string): boolean {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = `${row.name} ${row.amc} ${row.subCategory} ${row.category} ${row.code} ${row.isin ?? ""}`.toLowerCase();
  return terms.every((t) => hay.includes(t));
}

// ---------------------------------------------------------------- mock metrics (NEEDS NEW BACKEND)

type MetricEntry = { riskometer?: string; expenseRatio?: number; minimumSip?: number; performance?: { period: string; value: number }[] };
const METRICS = metricsFile.schemes as unknown as Record<string, MetricEntry>;

export function mockMetrics(code: string) {
  const m = METRICS[code];
  if (!m) return null;
  const perf = (p: string) => m.performance?.find((x) => x.period === p)?.value ?? null;
  return { risk: m.riskometer ?? null, expense: m.expenseRatio ?? null, minSip: m.minimumSip ?? null, r3y: perf("3Y"), r5y: perf("5Y") };
}

/** Advisor "why this fund" note and exit-load text, keyed by browse sub-category (mock advisor CMS). */
export function advisorNoteFor(browseSub: string | null | undefined): string | null {
  if (!browseSub) return null;
  return (advisorNotes.advisorNotes as Record<string, string>)[browseSub] ?? null;
}

export function exitLoadFor(browseSub: string | null | undefined): string {
  const e = advisorNotes.exitLoad as Record<string, string>;
  return (browseSub && e[browseSub]) || e.default;
}

export const DATA_SOURCE_LABEL = advisorNotes.dataSourceLabel;

/** Browse sub-category for an API/sample scheme, used to look up advisor notes. */
export function browseSubOf(row: Pick<SchemeRow, "subCategory" | "name">): string | null {
  const s = `${row.subCategory} ${row.name}`.toLowerCase();
  if (/elss|tax saver/.test(s)) return "ELSS";
  if (/large\s*&\s*mid/.test(s)) return "Large & Mid Cap";
  if (/large cap/.test(s)) return "Large Cap";
  if (/mid cap/.test(s)) return "Mid Cap";
  if (/small cap/.test(s)) return "Small Cap";
  if (/multi cap/.test(s)) return "Multi Cap";
  if (/flexi cap/.test(s)) return "Flexi Cap";
  if (/gold|silver/.test(s)) return "Gold";
  if (/overseas|international|global|nasdaq|s&p 500/.test(s)) return "International";
  if (/index|etf|nifty|sensex/.test(s)) return "Index";
  if (/equity|contra|focused|value|thematic|sectoral|dividend yield/.test(s)) return "Other Equity";
  return null;
}

// ---------------------------------------------------------------- mappers

export function fromApi(s: SchemeWithReturns & { isin?: string }): SchemeRow {
  const m = mockMetrics(s.code);
  const r: Returns | undefined = s.returns;
  return {
    code: s.code,
    name: s.name,
    amc: s.amc,
    category: s.category,
    subCategory: s.subCategory,
    nav: s.nav,
    navDate: s.navDate,
    plan: parsePlan(s.name),
    option: parseOption(s.name),
    r1y: r?.r1y ?? null,
    r3y: r?.r3y ?? m?.r3y ?? null,
    r5y: r?.r5y ?? m?.r5y ?? null,
    risk: m?.risk ?? null,
    expense: m?.expense ?? null,
    minSip: m?.minSip ?? null,
    demoMetrics: !!m,
    sample: false,
  };
}

type SampleScheme = {
  schemeCode: string;
  schemeName: string;
  plan: string | null;
  option: string | null;
  nav: number;
  navDate: string;
  amcName: string;
  category: string;
  browseGroup: string;
  browseSubcategory: string;
  isinDivPayoutOrGrowth?: string | null;
};

function fromSample(s: SampleScheme): SchemeRow {
  const m = mockMetrics(s.schemeCode);
  return {
    code: s.schemeCode,
    name: s.schemeName,
    amc: s.amcName,
    category: s.browseGroup,
    subCategory: s.browseSubcategory,
    nav: s.nav,
    navDate: s.navDate,
    plan: s.plan?.toLowerCase().startsWith("regular") ? "Regular" : "Direct",
    option: s.option?.toLowerCase().includes("idcw") || s.option?.toLowerCase().includes("dividend") ? "IDCW" : "Growth",
    r1y: null,
    r3y: m?.r3y ?? null,
    r5y: m?.r5y ?? null,
    risk: m?.risk ?? null,
    expense: m?.expense ?? null,
    minSip: m?.minSip ?? null,
    demoMetrics: true,
    sample: true,
  };
}

let sampleRows: SchemeRow[] | null = null;
/** The captured AMFI sample (103 schemes) as rows. */
export function sampleCatalog(): SchemeRow[] {
  sampleRows ??= [...(catalogEquity.schemes as SampleScheme[]), ...(catalogOther.schemes as SampleScheme[])].map(fromSample);
  return sampleRows;
}

export const useSampleCatalog = () => FUND_SAMPLE_MODE;

// ---------------------------------------------------------------- mock NAV history (sample mode)

export type Range = "1Y" | "3Y" | "5Y";
export const RANGES: Range[] = ["1Y", "3Y", "5Y"];

/** Deterministic illustrative NAV curve (spec: fund_advisor_notes.mockNavHistory). */
export function mockNavHistory(row: Pick<SchemeRow, "nav" | "navDate" | "r3y" | "r5y">, range: Range, phase: number): NavPoint[] {
  if (row.nav == null || !row.navDate) return [];
  const years = range === "1Y" ? 1 : range === "3Y" ? 3 : 5;
  const sampleReturn = range === "5Y" ? row.r5y : range === "3Y" ? row.r3y : null;
  const base = (sampleReturn ?? 10) / 100;
  const rate = phase === 0 ? base : base - 0.02;
  const months = years * 12;
  const start = row.nav / Math.pow(1 + rate, years);
  const end = new Date(`${row.navDate}T00:00:00Z`);
  const out: NavPoint[] = [];
  for (let m = 0; m <= months; m++) {
    const wobble = m === 0 || m === months ? 1 : 1 + 0.025 * Math.sin(m * 0.9 + phase);
    const d = new Date(end);
    d.setUTCMonth(d.getUTCMonth() - months + m);
    out.push({ date: d.toISOString().slice(0, 10), nav: start * Math.pow(1 + rate, m / 12) * wobble });
  }
  return out;
}

/** Percentage change first -> last point; null when there are fewer than two points. */
export function changePct(points: ReadonlyArray<{ nav: number }>): number | null {
  if (points.length < 2 || !points[0].nav) return null;
  return (points[points.length - 1].nav / points[0].nav - 1) * 100;
}
