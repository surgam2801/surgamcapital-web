/** Invest setup, the order code and order placement, on the shared API. */
import mock from "../data/invest_mock.json";
import { api } from "@/lib/api/client";
import type { OtpChallenge } from "@/lib/auth";
import { createStore } from "../storage";
import type { Order } from "./orders";

export type InvestSetup = { sipMandates: string[]; paymentMethods: string[]; nominee: string; advisorName: string; advisorArn: string };
export type InvestLine = { code?: string; schemeName: string; assetClass: string; share: number };
export type InvestRequest = { mode: "SIP" | "LUMPSUM"; lines: InvestLine[]; amount: number; goalId?: string | null };

export const MIN_AMOUNT = mock.minimumAmount;
export const SIP_DAYS = Array.from({ length: 28 }, (_, i) => i + 1);
export const DEFAULT_SIP_DAY = mock.defaultSipDay;
export const STEP_UP_PCT = mock.stepUpPercentWhenOn;
export const GOAL_PLAN = mock.goalPlan as InvestLine[];

export const loadInvestSetup = () => api<InvestSetup>("/invest/setup");

export type Purchase = {
  mode: "SIP" | "LUMPSUM";
  goalId: string | null;
  lines: { schemeId: string; amount: number }[];
  sipDay?: number;
  annualStepUpPercent: number;
  payment: string;
};

/** Sends a code to the investor's mobile that is valid for exactly this order. */
export const sendOrderOtp = (order: Purchase) => api<OtpChallenge>("/orders/otp", { method: "POST", body: order });

export const placeOrder = (order: Purchase, confirmation: { otp: string; challengeId: string }, idempotencyKey: string) =>
  api<Order>("/orders", { method: "POST", body: { ...order, ...confirmation }, headers: { "Idempotency-Key": idempotencyKey } });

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
