import { describe, expect, it } from "vitest";
import { formatDate, formatDayMonth, formatInr, formatInrShort, formatNav, ordinal, percent } from "@/lib/format";

describe("formatInr", () => {
  it("uses Indian grouping and whole rupees", () => {
    expect(formatInr(1234567)).toBe("₹12,34,567");
    expect(formatInr(999)).toBe("₹999");
    expect(formatInr(1000)).toBe("₹1,000");
    expect(formatInr(12345.6)).toBe("₹12,346");
    expect(formatInr(-500)).toBe("-₹500");
    expect(formatInr(NaN)).toBe("—");
    expect(formatInr(Infinity)).toBe("—");
  });
});

describe("formatInrShort", () => {
  it("abbreviates to L and Cr and drops .0", () => {
    expect(formatInrShort(4_500_000)).toBe("₹45 L");
    expect(formatInrShort(3_580_000)).toBe("₹35.8 L");
    expect(formatInrShort(12_000_000)).toBe("₹1.2 Cr");
    expect(formatInrShort(99_999)).toBe("₹99,999");
    expect(formatInrShort(undefined)).toBe("—");
  });
});

describe("misc formatters", () => {
  it("formats percent, NAV, dates and ordinals", () => {
    expect(percent(12.345)).toBe("12.3%");
    expect(percent(null)).toBe("—");
    expect(formatNav(188.505)).toBe("₹188.5050");
    expect(formatDate(new Date(2026, 11, 1))).toBe("2026-12-01");
    expect(formatDayMonth(new Date(2026, 11, 5))).toBe("5 Dec");
    expect([1, 2, 3, 4, 21, 22, 23, 28].map(ordinal)).toEqual(["1st", "2nd", "3rd", "4th", "21st", "22nd", "23rd", "28th"]);
  });
});
