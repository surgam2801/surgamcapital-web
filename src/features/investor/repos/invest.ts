/**
 * Invest setup (mandates, payment methods, nominee, advisor) and the order OTP. NEEDS NEW BACKEND
 * (`invest.setup`, `orders.sendOtp`): mock from data/invest_mock.json. Orders themselves go through
 * the real `orders.*` tRPC procedures when the line has a scheme code.
 */
import mock from "../data/invest_mock.json";
import { createStore } from "../storage";

export type InvestSetup = typeof mock.setup;
export type InvestLine = { code?: string; schemeName: string; assetClass: string; share: number };
export type InvestRequest = { mode: "SIP" | "LUMPSUM"; lines: InvestLine[]; amount: number; goalId?: string | null };

export const MIN_AMOUNT = mock.minimumAmount;
export const SIP_DAYS = Array.from({ length: 28 }, (_, i) => i + 1);
export const DEFAULT_SIP_DAY = mock.defaultSipDay;
export const STEP_UP_PCT = mock.stepUpPercentWhenOn;
export const GOAL_PLAN = mock.goalPlan as InvestLine[];
export const ORDER_OTP_SENT_TO = mock.orderOtpSentTo;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function loadInvestSetup(): Promise<InvestSetup> {
  await sleep(250);
  return mock.setup;
}

/** Mock order OTP: any six digits are accepted. */
export async function confirmOrderOtp(otp: string): Promise<boolean> {
  await sleep(300);
  return /^\d{6}$/.test(otp);
}

const mockOrderCount = createStore<number>("surgam_mock_order_count", 0);

/** Reference for a simulated order (lines without a real scheme code): SC-ORD-{1001 + n}. */
export function nextMockReference(): string {
  const n = mockOrderCount.get();
  mockOrderCount.set(n + 1);
  return `SC-ORD-${1001 + n}`;
}

/** First debit date for a SIP day: this month if still ahead, else next month. */
export function nextSipDate(day: number, now = new Date()): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), day);
  if (d <= now) d.setMonth(d.getMonth() + 1);
  return d;
}

/** Request kept across a reload (router state is lost on refresh). */
const requestStore = createStore<InvestRequest | null>("surgam_invest_request", null, "session");
export const investRequestStore = requestStore;
