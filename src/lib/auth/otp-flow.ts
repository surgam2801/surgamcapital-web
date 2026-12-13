/**
 * The code challenge carried from sign in or sign up to the code screen, within one tab, in
 * sessionStorage so a reload keeps working. Holds no passwords or codes.
 */
const KEY = "surgam_otp_flow";

export type OtpFlow = { challengeId: string; destination: string; kind: "signin" | "signup"; next?: string; /** epoch ms when "Resend OTP" becomes available */ resendAt: number };

export const RESEND_SECONDS = 30;

/** Last 10 digits of an Indian mobile number, for display ("+91 98xxxxxx10"). */
export function displayPhone(phone: string): string {
  return phone.replace(/\D/g, "").slice(-10);
}

export function isValidPhoneInput(phone: string): boolean {
  return phone.replace(/\D/g, "").length >= 10;
}

export function saveOtpFlow(flow: OtpFlow) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(flow));
  } catch {
    // ignore (private mode etc.)
  }
}

export function readOtpFlow(): OtpFlow | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<OtpFlow>;
    return typeof v.challengeId === "string" ? (v as OtpFlow) : null;
  } catch {
    return null;
  }
}

export function clearOtpFlow() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
