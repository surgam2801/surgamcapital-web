/**
 * Extra state for the sign-in / sign-up OTP step, next to the shared `saveOtpFlow` (phone, next,
 * devOtp). Lives in sessionStorage so a reload of /otp keeps working.
 */
import { createStore } from "../storage";

export type FlowKind = "signin" | "signup";
export type FlowExtra = { kind: FlowKind; name?: string; /** epoch ms when "Resend OTP" becomes available */ resendAt: number };

export const RESEND_SECONDS = 30;

export const authFlowStore = createStore<FlowExtra | null>("surgam_otp_flow_ext", null, "session");

export const startFlow = (kind: FlowKind, name?: string, waitSeconds = RESEND_SECONDS) => authFlowStore.set({ kind, name, resendAt: Date.now() + waitSeconds * 1000 });
