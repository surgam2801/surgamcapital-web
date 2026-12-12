/** Validators with the exact rules of the mobile app (parity spec 1.10). Return an i18n key or null. */

export const validateRequiredText = (v: string, key: string) => (v.trim() ? null : key);

export function validateOtp(v: string): string | null {
  if (!v) return "validation.otpEmpty";
  return /^\d{6}$/.test(v) ? null : "validation.otpSixDigits";
}

export const validatePan = (v: string) => (/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(v) ? null : "validation.pan");

export const validateAadhaar = (v: string) => (/^[2-9][0-9]{11}$/.test(v) ? null : "validation.aadhaar");

export const validateMobile = (v: string) => (/^[6-9][0-9]{9}$/.test(v) ? null : "validation.mobile");

export const validateEmail = (v: string) => (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()) ? null : "validation.email");

export const validateNewPassword = (v: string) => (v.length >= 12 ? null : "validation.password12");

/** Digits only, at most `max` characters (for phone/OTP/Aadhaar inputs). */
export const digitsOnly = (v: string, max: number) => v.replace(/\D/g, "").slice(0, max);

/** Last 10 digits of whatever the user typed or pasted (+91, spaces, leading 0). */
export const mobileFromInput = (v: string) => v.replace(/\D/g, "").slice(-10);
