/**
 * State carried from /login (phone) to /otp (code) within one tab, in sessionStorage so a reload
 * of /otp keeps working. Holds no secrets except the dev-mode OTP the API returns when no SMS
 * provider is configured.
 */
const KEY = "surgam_otp_flow";

export type OtpFlow = { phone: string; next?: string; devOtp?: string };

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
    return typeof v.phone === "string" ? (v as OtpFlow) : null;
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
