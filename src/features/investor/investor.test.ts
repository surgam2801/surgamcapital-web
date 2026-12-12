import { describe, expect, it } from "vitest";
import { matchRule, kycLine } from "./repos/assistant";
import { allocation, demoGoals, equityGap, goalOnTrack, goalShortfall, holdingsFor, summarise } from "./repos/demo-portfolio";
import { fromApiGoal } from "./repos/goals";
import { nextSipDate } from "./repos/invest";
import { kycStep, kycTextKeys } from "./repos/kyc";
import { changePct, mockNavHistory, parseOption, parsePlan, sampleCatalog } from "./schemes";

describe("Sakhi rules", () => {
  it("matches keywords at the start of a word, first rule wins", () => {
    expect(matchRule("Which fund is best?")?.offerTeam).toBe(true);
    expect(matchRule("Pause or stop a SIP")?.actions[0].route).toBe("/investor/portfolio/sips");
    expect(matchRule("How do I start a SIP?")?.actions[0].route).toBe("/explore");
    expect(matchRule("xyzzy")).toBeNull();
  });
  it("builds the KYC line", () => {
    expect(kycLine(null)).toBe("Sign in to see your KYC status.");
    expect(kycLine("UNDER_REVIEW")).toBe("Your KYC is under review.");
  });
});

describe("demo portfolio", () => {
  it("derives totals and allocation", () => {
    const s = summarise(holdingsFor(null));
    expect(s.invested).toBe(850000);
    expect(s.currentValue).toBe(1025000);
    expect(allocation(holdingsFor(null)).reduce((a, x) => a + x.pct, 0)).toBeCloseTo(100);
    expect(equityGap(allocation(holdingsFor(null)))).toBeGreaterThan(5);
  });
  it("flags goals that are behind", () => {
    expect(goalOnTrack(demoGoals[0])).toBe(true);
    expect(goalShortfall(demoGoals[1])).toBe(3000);
  });
  it("maps an API goal", () => {
    const g = fromApiGoal({ id: "g", investorId: "i", name: "Car", kind: "car", targetToday: 100000, years: 5, inflationPct: 6, returnPct: 12, createdAt: "2026-01-01T00:00:00Z" });
    expect(g.targetYear).toBe(2031);
    expect(g.targetAmount).toBeGreaterThan(100000);
    expect(g.requiredMonthlySip).toBeGreaterThan(0);
    expect(g.monthlySip).toBe(0);
  });
});

describe("schemes", () => {
  it("parses plan and option from the name", () => {
    expect(parsePlan("Kotak Contra Fund - Direct Plan - Growth")).toBe("Direct");
    expect(parseOption("X Fund - Regular Plan - IDCW")).toBe("IDCW");
  });
  it("builds a deterministic illustrative NAV curve ending at the latest NAV", () => {
    const pts = mockNavHistory({ nav: 120, navDate: "2026-11-20", r3y: 12, r5y: 15 }, "1Y", 0);
    expect(pts).toHaveLength(13);
    expect(pts[pts.length - 1].nav).toBeCloseTo(120);
    expect(pts[pts.length - 1].date).toBe("2026-11-20");
    expect(changePct(pts)).toBeGreaterThan(0);
  });
  it("loads the captured sample", () => {
    expect(sampleCatalog().length).toBeGreaterThan(30);
  });
});

describe("invest and kyc helpers", () => {
  it("picks this month's SIP date if it is still ahead, else next month", () => {
    const now = new Date(2026, 11, 12);
    expect(nextSipDate(20, now).getMonth()).toBe(11);
    expect(nextSipDate(5, now).getMonth()).toBe(0);
  });
  it("maps KYC statuses", () => {
    expect(kycTextKeys("OTP_SENT").title).toBe("kyc.inProgressTitle");
    expect(kycStep("READY_TO_SUBMIT")).toBe(3);
  });
});
