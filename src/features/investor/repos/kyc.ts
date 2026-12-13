/** KYC on the shared API (`/api/v1/onboarding`), so progress is the same on web and mobile. */
import { api } from "@/lib/api/client";

export type KycStatus = "NOT_STARTED" | "OTP_SENT" | "SELFIE_REQUIRED" | "READY_TO_SUBMIT" | "UNDER_REVIEW" | "COMPLETED" | "REJECTED";

export type KycDetails = { fullName: string; dateOfBirth: string; gender: string; address: string; source: string };

export type KycApplication = {
  applicationId: string;
  applicationReference: string;
  status: KycStatus;
  maskedPan?: string;
  maskedAadhaar?: string;
  otpSentTo?: string;
  details?: KycDetails;
  submittedAt?: string;
  rejectionReason?: string;
};

export interface KycRepository {
  get(): Promise<KycApplication>;
  start(input: { pan: string; aadhaar: string }): Promise<KycApplication>;
  verifyOtp(otp: string): Promise<KycApplication>;
  uploadSelfie(jpeg: Blob): Promise<KycApplication>;
  submit(): Promise<KycApplication>;
}

/** Every step needs the application id; asking for it also returns the latest state. */
const current = () => api<KycApplication>("/onboarding", { method: "POST" });

async function step(action: string, body?: unknown): Promise<KycApplication> {
  const { applicationId } = await current();
  return api<KycApplication>(`/onboarding/${applicationId}/kyc/${action}`, { method: "POST", body });
}

export const kycRepository: KycRepository = {
  get: current,
  // The onboarding screen requires the consent box before this is called.
  start: ({ pan, aadhaar }) => step("start", { pan, aadhaarNumber: aadhaar, consent: true }),
  verifyOtp: (otp) => step("verify-otp", { otp }),
  uploadSelfie: (jpeg) => {
    const form = new FormData();
    form.append("photo", jpeg, "selfie.jpg");
    return step("selfie", form);
  },
  submit: () => step("submit"),
};

/** Title/description i18n keys per status (parity spec 5.17). */
export function kycTextKeys(status: KycStatus): { title: string; body: string } {
  switch (status) {
    case "NOT_STARTED":
      return { title: "kyc.notStartedTitle", body: "kyc.notStartedBody" };
    case "OTP_SENT":
    case "SELFIE_REQUIRED":
    case "READY_TO_SUBMIT":
      return { title: "kyc.inProgressTitle", body: "kyc.inProgressBody" };
    case "UNDER_REVIEW":
      return { title: "kyc.reviewTitle", body: "kyc.reviewBody" };
    case "COMPLETED":
      return { title: "kyc.completedTitle", body: "kyc.completedBody" };
    case "REJECTED":
      return { title: "kyc.rejectedTitle", body: "kyc.rejectedBody" };
  }
}

/** Highest reached step (0-based) of the 4-step flow. */
export function kycStep(status: KycStatus): number {
  return status === "OTP_SENT" ? 1 : status === "SELFIE_REQUIRED" ? 2 : status === "READY_TO_SUBMIT" ? 3 : 0;
}

export const kycInProgress = (s: KycStatus) => s === "OTP_SENT" || s === "SELFIE_REQUIRED" || s === "READY_TO_SUBMIT";
