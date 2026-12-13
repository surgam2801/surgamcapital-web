/** The reset challenge carried from /forgot-password to /reset-password within one tab. */
import { createStore } from "../storage";

export const resetChallengeStore = createStore<{ challengeId: string } | null>("surgam_reset_challenge", null, "session");
