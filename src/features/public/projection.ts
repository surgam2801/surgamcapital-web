// Projection maths for the public calculators. Rates are percentages (12 = 12%).
// SIPs use a nominal annual rate / 12 with contributions at each month end; lumpsums compound yearly.

export type YearPoint = { year: number; invested: number; value: number };

export type Projection = {
  invested: number;
  value: number;
  gains: number;
  points: YearPoint[];
};

function assertRange(name: string, v: number, min: number, max: number) {
  if (!Number.isFinite(v) || v < min || v > max) throw new RangeError(`${name} out of range`);
}

function validate(years: number, ratePct: number) {
  assertRange("years", years, 1, 50);
  assertRange("rate", ratePct, 0, 100);
}

/** Month-by-month SIP with an optional yearly step-up. Returns yearly points (year 0 included). */
export function sipProjection(monthly: number, ratePct: number, years: number, stepUpPct = 0): Projection {
  validate(years, ratePct);
  assertRange("monthly", monthly, 0, 1e9);
  assertRange("stepUp", stepUpPct, 0, 100);
  const i = ratePct / 100 / 12;
  const months = Math.round(years * 12);
  let value = 0;
  let invested = 0;
  let instalment = monthly;
  const points: YearPoint[] = [{ year: 0, invested: 0, value: 0 }];
  for (let m = 1; m <= months; m++) {
    if (m > 1 && (m - 1) % 12 === 0) instalment *= 1 + stepUpPct / 100;
    value = value * (1 + i) + instalment;
    invested += instalment;
    if (m % 12 === 0) points.push({ year: m / 12, invested, value });
  }
  return { invested, value, gains: value - invested, points };
}

/** Monthly SIP (month-end) needed to reach `target` in `years`. */
export function requiredSip(target: number, ratePct: number, years: number): number {
  validate(years, ratePct);
  assertRange("target", target, 0, 1e12);
  const n = Math.round(years * 12);
  const i = ratePct / 100 / 12;
  if (i === 0) return target / n;
  return (target * i) / (Math.pow(1 + i, n) - 1);
}

export function lumpsumProjection(amount: number, ratePct: number, years: number): Projection {
  validate(years, ratePct);
  assertRange("amount", amount, 0, 1e12);
  const points: YearPoint[] = [];
  for (let y = 0; y <= years; y++) points.push({ year: y, invested: amount, value: amount * Math.pow(1 + ratePct / 100, y) });
  const value = points[points.length - 1].value;
  return { invested: amount, value, gains: value - amount, points };
}

export type GoalProjection = Projection & { goalToday: number; futureCost: number; monthlySip: number };

/** Inflate the goal, then find the SIP that funds it. */
export function goalProjection(goalToday: number, years: number, ratePct: number, inflationPct: number): GoalProjection {
  validate(years, ratePct);
  assertRange("goal", goalToday, 0, 1e10);
  assertRange("inflation", inflationPct, 0, 100);
  const futureCost = goalToday * Math.pow(1 + inflationPct / 100, years);
  const monthlySip = requiredSip(futureCost, ratePct, years);
  const p = sipProjection(monthlySip, ratePct, years);
  return { ...p, goalToday, futureCost, monthlySip };
}

/** Evenly sampled year-wise rows: all when <= 8 points, else 6 sampled plus the last. */
export function sampleRows<T>(rows: T[]): T[] {
  if (rows.length <= 8) return rows;
  const n = rows.length;
  const idx = new Set<number>();
  for (let k = 0; k < 6; k++) idx.add(Math.round((k * (n - 1)) / 5));
  idx.add(n - 1);
  return [...idx].sort((a, b) => a - b).map((k) => rows[k]);
}

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** "1,50,000" or "12.5" -> number; anything else -> fallback. */
export function parseNumber(text: string, fallback: number): number {
  const v = parseFloat(text.replace(/,/g, ""));
  return Number.isFinite(v) ? v : fallback;
}
