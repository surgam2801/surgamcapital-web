/**
 * KYC repository. NEEDS NEW BACKEND: the tRPC API has no KYC endpoints, so this ships a mock that
 * mirrors the mobile `MockOnboardingRepository` (data/onboarding_mock.json) and persists in
 * localStorage. Swap `kycRepository` for an API-backed object with the same interface later.
 */
import mock from "../data/onboarding_mock.json";
import { createStore } from "../storage";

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
  /** Test mode only. */
  setStatus?(status: KycStatus): Promise<KycApplication>;
}

export const KYC_STATUSES = mock.statuses as KycStatus[];
const DELAY_MS = mock.delaysMs;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const store = createStore<KycApplication>("surgam_mock_kyc", { ...(mock.initialApplication as KycApplication) });

const details = (source: string): KycDetails => ({ ...mock.sampleDetails, source });

function save(next: KycApplication) {
  store.set(next);
  return next;
}

export const mockKycRepository: KycRepository = {
  async get() {
    await sleep(DELAY_MS / 2);
    return store.get();
  },
  async start({ pan, aadhaar }) {
    await sleep(DELAY_MS);
    const base = store.get();
    const common = { ...base, maskedPan: `******${pan.slice(6)}`, maskedAadhaar: `XXXX XXXX ${aadhaar.slice(8)}`, rejectionReason: undefined };
    if (pan === mock.existingKycPan) return save({ ...common, status: "COMPLETED", details: details(mock.detailSources.existingKyc), submittedAt: new Date().toISOString() });
    return save({ ...common, status: "OTP_SENT", otpSentTo: mock.masking.otpSentTo });
  },
  async verifyOtp() {
    await sleep(DELAY_MS);
    return save({ ...store.get(), status: "SELFIE_REQUIRED", details: details(mock.detailSources.aadhaarEkyc) });
  },
  async uploadSelfie() {
    await sleep(DELAY_MS);
    return save({ ...store.get(), status: "READY_TO_SUBMIT" });
  },
  async submit() {
    await sleep(DELAY_MS);
    return save({ ...store.get(), status: "UNDER_REVIEW", submittedAt: new Date().toISOString() });
  },
  async setStatus(status) {
    await sleep(120);
    const j = mock.jumpToSample;
    const base: KycApplication = { ...(mock.initialApplication as KycApplication), status };
    if (status !== "NOT_STARTED") Object.assign(base, { maskedPan: j.maskedPan, maskedAadhaar: j.maskedAadhaar, otpSentTo: j.otpSentTo });
    if (status === "SELFIE_REQUIRED" || status === "READY_TO_SUBMIT" || status === "UNDER_REVIEW" || status === "COMPLETED" || status === "REJECTED") base.details = details(mock.detailSources.aadhaarEkyc);
    if (status === "UNDER_REVIEW" || status === "COMPLETED") base.submittedAt = new Date().toISOString();
    if (status === "REJECTED") base.rejectionReason = j.rejectionReason;
    return save(base);
  },
};

export const kycRepository: KycRepository = mockKycRepository;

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
