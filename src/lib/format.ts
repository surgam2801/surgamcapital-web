/** Formatters matching the mobile app (lib/core/utils/formatters.dart). */

const DASH = "—";

/** Indian digit grouping of a non-negative integer string: 1234567 -> "12,34,567". */
function groupIndian(digits: string): string {
  if (digits.length <= 3) return digits;
  const last3 = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${rest},${last3}`;
}

/** Rupees rounded to whole rupees with Indian grouping: ₹12,34,567, -₹500, non-finite -> "—". */
export function formatInr(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return DASH;
  const rounded = Math.round(Math.abs(value));
  const sign = value < 0 && rounded !== 0 ? "-" : "";
  return `${sign}₹${groupIndian(String(rounded))}`;
}

function oneDecimal(n: number): string {
  return n.toFixed(1).replace(/\.0$/, "");
}

/** ₹1.2 Cr (>= 1e7), ₹35.8 L (>= 1e5), else formatInr. One decimal, trailing ".0" dropped. */
export function formatInrShort(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return DASH;
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1e7) return `${sign}₹${oneDecimal(abs / 1e7)} Cr`;
  if (abs >= 1e5) return `${sign}₹${oneDecimal(abs / 1e5)} L`;
  return formatInr(value);
}

/** Percent with fixed decimals (default 1): 12.3%. Non-finite -> "—". */
export function percent(value: number | null | undefined, digits = 1): string {
  if (value == null || !Number.isFinite(value)) return DASH;
  return `${value.toFixed(digits)}%`;
}

/** NAV with 4 decimals: ₹188.5050. */
export function formatNav(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return DASH;
  return `₹${value.toFixed(4)}`;
}

const pad2 = (n: number) => String(n).padStart(2, "0");

/** ISO date 2026-12-01 (local time). */
export function formatDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "5 Dec". */
export function formatDayMonth(d: Date): string {
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** Ordinal suffix for days 1-28: 1st, 2nd, 3rd, 4th, 21st, 22nd, 23rd. */
export function ordinal(day: number): string {
  const mod = day % 10;
  const suffix = mod === 1 ? "st" : mod === 2 ? "nd" : mod === 3 ? "rd" : "th";
  return `${day}${suffix}`;
}
