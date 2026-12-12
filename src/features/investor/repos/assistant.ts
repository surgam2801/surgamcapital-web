/**
 * Sakhi, the rule-based FAQ assistant. NEEDS NEW BACKEND (`assistant.reply`,
 * `support.requestCallback`, `support.advisorChat`): answers come from data/assistant_mock.json,
 * matched exactly as the mobile `MockAssistantRepository` does.
 */
import mock from "../data/assistant_mock.json";
import { createStore } from "../storage";

export type SakhiAction = { label: string; route: string };
export type SakhiReply = { text: string; offerTeam: boolean; actions: SakhiAction[] };

type Rule = { keywords: string[]; offerTeam: boolean; actions: SakhiAction[]; text: string; kycStatusFallback?: string };

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** First matching rule wins; a keyword matches at the start of a word. */
export function matchRule(question: string): Rule | null {
  const q = question.toLowerCase();
  for (const rule of mock.rules as Rule[]) {
    if (rule.keywords.some((k) => new RegExp(`\\b${escapeRe(k)}`).test(q))) return rule;
  }
  return null;
}

export function kycLine(status: string | null): string {
  if (!status) return mock.kycLine.signedOut;
  const label = (mock.kycLine.status as Record<string, string>)[status];
  return label ? mock.kycLine.template.replace("{status}", label) : "";
}

/** `kycStatus` is null when signed out, undefined when it could not be loaded. */
export async function sakhiReply(question: string, kycStatus: string | null | undefined): Promise<SakhiReply> {
  await sleep(300);
  const rule = matchRule(question);
  if (!rule) return mock.fallback as SakhiReply;
  const line = rule.text.includes("{kycStatus}") ? (kycStatus === undefined ? (rule.kycStatusFallback ?? "") : kycLine(kycStatus)) : "";
  return { text: rule.text.replace("{kycStatus}", line).trim(), offerTeam: rule.offerTeam, actions: rule.actions };
}

export const QUICK_QUESTIONS = mock.quickQuestions;
export const CALLBACK_TOPICS = mock.callback.topics;
export const CALLBACK_SLOTS = mock.callback.slots;
export const ADVISOR_NAME = mock.advisorChat.advisorName;

const bookings = createStore<number>("surgam_mock_callbacks", 0);

export async function requestCallback(): Promise<string> {
  await sleep(400);
  const n = bookings.get();
  bookings.set(n + 1);
  return `SC-CB-${1001 + n}`;
}

export async function startAdvisorChat(): Promise<string> {
  await sleep(300);
  return ADVISOR_NAME;
}
