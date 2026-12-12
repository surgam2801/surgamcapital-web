import { describe, expect, it } from "vitest";
import { goalProjection, lumpsumProjection, requiredSip, sampleRows, sipProjection } from "./projection";

describe("projection", () => {
  it("compounds a lumpsum yearly", () => {
    const p = lumpsumProjection(100000, 10, 2);
    expect(p.value).toBeCloseTo(121000, 2);
    expect(p.points).toHaveLength(3);
  });
  it("projects a month-end SIP", () => {
    const p = sipProjection(1000, 12, 1);
    expect(p.invested).toBe(12000);
    expect(p.value).toBeCloseTo(12682.5, 1);
  });
  it("applies the step-up once per year", () => {
    expect(sipProjection(1000, 0, 2, 10).invested).toBe(12000 + 13200);
  });
  it("required SIP round-trips", () => {
    const sip = requiredSip(1000000, 12, 10);
    expect(sipProjection(sip, 12, 10).value).toBeCloseTo(1000000, 0);
  });
  it("inflates a goal", () => {
    const g = goalProjection(100000, 10, 0, 0);
    expect(g.futureCost).toBe(100000);
    expect(g.monthlySip).toBeCloseTo(100000 / 120);
  });
  it("rejects values outside the ranges", () => {
    expect(() => sipProjection(1000, 12, 0)).toThrow(RangeError);
    expect(() => lumpsumProjection(1000, -1, 5)).toThrow(RangeError);
  });
  it("samples long year tables", () => {
    const rows = Array.from({ length: 16 }, (_, i) => i);
    const s = sampleRows(rows);
    expect(s[0]).toBe(0);
    expect(s[s.length - 1]).toBe(15);
    expect(s.length).toBeLessThanOrEqual(7);
  });
});
