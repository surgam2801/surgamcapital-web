import type { SchemeWithReturns } from "@/shared/mf/types";

/**
 * Made-up funds for the landing page until the API is connected. Fund houses, NAVs and returns are
 * all fictional. Sorted by three-year return.
 */
export const SAMPLE_TOP_FUNDS: SchemeWithReturns[] = [
  { code: "SAMPLE-1", name: "Arthvriddhi Mid Cap Fund - Regular Growth", amc: "Arthvriddhi Mutual Fund", category: "Equity", subCategory: "Mid Cap Fund", nav: 148.2635, navDate: "2026-12-18", returns: { code: "SAMPLE-1", r1m: null, r6m: null, r1y: 16.8, r3y: 19.4, r5y: 17.9 } },
  { code: "SAMPLE-2", name: "Sahyadri Peak Flexi Cap Fund - Regular Growth", amc: "Sahyadri Peak Mutual Fund", category: "Equity", subCategory: "Flexi Cap Fund", nav: 86.4172, navDate: "2026-12-18", returns: { code: "SAMPLE-2", r1m: null, r6m: null, r1y: 12.1, r3y: 16.7, r5y: 15.2 } },
  { code: "SAMPLE-3", name: "Navdhara Large Cap Fund - Regular Growth", amc: "Navdhara Mutual Fund", category: "Equity", subCategory: "Large Cap Fund", nav: 312.9048, navDate: "2026-12-18", returns: { code: "SAMPLE-3", r1m: null, r6m: null, r1y: 9.6, r3y: 13.8, r5y: 12.9 } },
];
