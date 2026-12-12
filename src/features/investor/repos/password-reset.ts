/**
 * Forgot / reset password. NEEDS NEW BACKEND: the API signs investors in with a mobile OTP and has
 * no passwords, so these screens only run against this mock (data/auth_mock.json) when
 * VITE_AUTH_MODE=mock. The interface is what an API client would implement.
 */
import mock from "../data/auth_mock.json";
import { createStore } from "../storage";

export const resetChallengeStore = createStore<{ challengeId: string; maskedDestination: string } | null>("surgam_reset_challenge", null, "session");

export type Challenge = { challengeId: string; maskedDestination: string; expiresInSeconds: number };

export interface PasswordResetRepository {
  forgotPassword(identifier: string): Promise<Challenge>;
  resetPassword(input: { challengeId: string; otp: string; newPassword: string }): Promise<void>;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const mockPasswordResetRepository: PasswordResetRepository = {
  async forgotPassword() {
    await sleep(400);
    return mock.resetChallenge;
  },
  async resetPassword() {
    await sleep(400);
  },
};

export const passwordResetRepository: PasswordResetRepository = mockPasswordResetRepository;
