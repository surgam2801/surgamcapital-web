// Ported from surgamcapital-api/tests/mf.calc.test.ts (calc parts only; the AMFI parser tests stay in
// the API). Lives outside src/shared so the shared folder stays identical to the API copy.
import { describe, expect, it } from "vitest";
import {
  amountInWords,
  computeReturns,
  formatDate,
  formatINR,
  formatIndian,
  formatPct,
  fvLumpsum,
  fvSip,
  fvStepUpSip,
  planGoal,
  planHarvest,
  sipForTarget,
} from "@/shared/mf/calc";

describe("SIP maths", () => {
  it("future value of ₹5,000/month for 15 years at 12% is about ₹25 lakh", () => {
    const v = fvSip(5000, 12, 15);
    expect(v).toBeGreaterThan(2_480_000);
    expect(v).toBeLessThan(2_540_000);
  });
  it("basic SIP: ₹1,000/month for 1 year at 12% (start-of-month)", () => {
    // 1000 * ((1.01^12 - 1) / 0.01) * 1.01
    expect(fvSip(1000, 12, 1)).toBeCloseTo(12_809.33, 2);
  });
  it("0% return is just the sum paid; 0 years is nothing", () => {
    expect(fvSip(1000, 0, 2)).toBe(24_000);
    expect(fvSip(1000, 12, 0)).toBe(0);
  });
  it("sipForTarget inverts fvSip", () => {
    const sip = sipForTarget(1_000_000, 10, 8);
    expect(fvSip(sip, 10, 8)).toBeCloseTo(1_000_000, 0);
  });
  it("step-up SIP with 0% step-up equals a plain SIP", () => {
    const s = fvStepUpSip(5000, 0, 12, 10);
    expect(s.value).toBeCloseTo(fvSip(5000, 12, 10), 4);
    expect(s.invested).toBe(600_000);
  });
  it("lumpsum compounds yearly", () => {
    expect(fvLumpsum(100_000, 10, 2)).toBeCloseTo(121_000, 6);
  });
  it("goal planner subtracts existing savings", () => {
    const a = planGoal({ years: 10, costToday: 1_000_000, inflationPct: 6, existing: 0, existingReturnPct: 7, newReturnPct: 12, lumpsum: 0 });
    const b = planGoal({ years: 10, costToday: 1_000_000, inflationPct: 6, existing: 300_000, existingReturnPct: 7, newReturnPct: 12, lumpsum: 0 });
    expect(b.monthlySip).toBeLessThan(a.monthlySip);
    expect(a.futureCost).toBeCloseTo(1_790_847.7, 0);
  });
});

describe("returns", () => {
  it("computes 1Y absolute and 3Y CAGR", () => {
    const series = [
      { date: "2023-01-02", nav: 100 },
      { date: "2025-01-02", nav: 120 },
      { date: "2026-01-02", nav: 133.1 },
    ];
    const r = computeReturns("x", series);
    expect(r.r1y).toBeCloseTo(10.92, 1);
    expect(r.r3y).toBeCloseTo(10, 0);
    expect(r.r5y).toBeNull();
  });
});

describe("tax harvest", () => {
  it("never books more than the yearly exemption", () => {
    const p = planHarvest([{ name: "A", units: 10_000, avgCost: 10, nav: 50, heldMonths: 24 }], 25_000);
    expect(p.harvested).toBeCloseTo(100_000, 2);
  });
  it("ignores short-term holdings", () => {
    expect(planHarvest([{ name: "A", units: 100, avgCost: 10, nav: 50, heldMonths: 6 }], 0).harvested).toBe(0);
  });
});

describe("formatting", () => {
  it("uses Indian grouping", () => {
    expect(formatINR(1234567)).toBe("₹12,34,567");
    expect(formatINR(25_00_000, { compact: true })).toBe("₹25.00 L");
  });
  it("formats amounts the Indian way, with words", () => {
    expect(formatIndian(1500000)).toBe("15,00,000");
    expect(amountInWords(1500000)).toBe("₹15 lakh");
    expect(amountInWords(25000000)).toBe("₹2.5 crore");
    expect(formatDate("2026-11-20")).toBe("20 Nov 2026");
    expect(formatPct(12.333)).toBe("▲ 12.33%");
    expect(formatPct(-1.5)).toBe("▼ 1.50%");
  });
});
