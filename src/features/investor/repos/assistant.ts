/**
 * Sakhi, callbacks and advisor chat on the shared API, so answers match the mobile app. The quick
 * questions and callback choices come from data/assistant_mock.json.
 */
import { api } from "@/lib/api/client";
import mock from "../data/assistant_mock.json";

export type SakhiAction = { label: string; route: string };
export type SakhiReply = { text: string; offerTeam: boolean; actions: SakhiAction[] };

export const sakhiReply = (text: string, language: string) =>
  api<SakhiReply>("/assistant/messages", { method: "POST", body: { text, language: ["hi", "mr"].includes(language) ? language : "en" } });

export const QUICK_QUESTIONS = mock.quickQuestions;
export const CALLBACK_TOPICS = mock.callback.topics;
export const CALLBACK_SLOTS = mock.callback.slots;
export async function requestCallback(input: { topic: string; slot: string; mobile: string | null }): Promise<string> {
  return (await api<{ reference: string }>("/support/callbacks", { method: "POST", body: input })).reference;
}

export async function startAdvisorChat(message: string): Promise<string> {
  return (await api<{ advisorName: string }>("/support/advisor-chat", { method: "POST", body: { message } })).advisorName;
}
