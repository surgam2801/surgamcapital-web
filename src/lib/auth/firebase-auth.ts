/**
 * Email and password sign-in through Firebase, used instead of the API's username + OTP flow when
 * Firebase is configured. Firebase signs the user in directly, so the challenges returned here
 * have `expiresInSeconds: 0`, which the pages treat as "signed in, no code step".
 * Phone OTP needs the Firebase Blaze plan and is added separately.
 */
import { FirebaseError } from "firebase/app";
import {
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  onIdTokenChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { firebaseAuth, logEvent } from "@/lib/firebase";
import { clearSession, setSession } from "@/lib/mf/session";

export type DoneChallenge = {
  challengeId: string;
  maskedDestination: string;
  expiresInSeconds: 0;
};

export const FIREBASE_REFRESH = "firebase";

export function maskEmail(email: string): string {
  const at = email.indexOf("@");
  return at <= 1 ? email : `${email[0]}${"*".repeat(at - 1)}${email.slice(at)}`;
}

export function firebaseMessage(err: unknown): string {
  const code =
    err instanceof FirebaseError ? err.code.replace(/^auth\//, "") : "";
  switch (code) {
    case "invalid-email":
      return "That email address does not look right.";
    case "user-disabled":
      return "This account has been disabled. Contact support.";
    case "user-not-found":
    case "wrong-password":
    case "invalid-credential":
      return "The email or password is incorrect.";
    case "email-already-in-use":
      return "An account already exists for this email.";
    case "weak-password":
      return "Choose a stronger password (at least 6 characters).";
    case "too-many-requests":
      return "Too many attempts. Wait a moment and try again.";
    case "network-request-failed":
      return "Unable to connect. Check your internet connection and try again.";
    case "popup-closed-by-user":
    case "cancelled-popup-request":
      return "Google sign-in was cancelled.";
    case "popup-blocked":
      return "Your browser blocked the Google sign-in window. Allow pop-ups and try again.";
    case "operation-not-allowed":
      return "Email sign-in is not turned on for this site yet.";
    default:
      return "Sign-in failed. Please try again.";
  }
}

async function guard<T>(action: () => Promise<T>): Promise<T> {
  try {
    return await action();
  } catch (err) {
    throw new Error(firebaseMessage(err));
  }
}

async function storeSession(user: User) {
  setSession({
    accessToken: await user.getIdToken(),
    refreshToken: FIREBASE_REFRESH,
  });
}

function requireEmail(value: string, message: string): string {
  const email = value.trim();
  if (!email.includes("@")) throw new Error(message);
  return email;
}

export const firebaseAuthApi = {
  async login(input: {
    username: string;
    password: string;
  }): Promise<DoneChallenge> {
    const email = requireEmail(
      input.username,
      "Sign in with the email address you registered.",
    );
    const { user } = await guard(() =>
      signInWithEmailAndPassword(firebaseAuth(), email, input.password),
    );
    await storeSession(user);
    logEvent("login", { method: "password" });
    return {
      challengeId: "firebase-signed-in",
      maskedDestination: maskEmail(email),
      expiresInSeconds: 0,
    };
  },
  async register(input: {
    username: string;
    password: string;
    email: string;
    mobileNumber: string;
  }): Promise<DoneChallenge> {
    const email = requireEmail(input.email, "Enter a valid email address.");
    const { user } = await guard(() =>
      createUserWithEmailAndPassword(firebaseAuth(), email, input.password),
    );
    await updateProfile(user, { displayName: input.username.trim() }).catch(
      () => undefined,
    );
    await storeSession(user);
    logEvent("sign_up", { method: "password" });
    return {
      challengeId: "firebase-signed-in",
      maskedDestination: maskEmail(email),
      expiresInSeconds: 0,
    };
  },
  /** Google sign-in in a popup. New users go on to onboarding (`isNewUser`). */
  async google(): Promise<{ isNewUser: boolean }> {
    const result = await guard(() =>
      signInWithPopup(firebaseAuth(), new GoogleAuthProvider()),
    );
    await storeSession(result.user);
    const created = result.user.metadata.creationTime;
    const isNewUser =
      !!created && created === result.user.metadata.lastSignInTime;
    logEvent(isNewUser ? "sign_up" : "login", { method: "google" });
    return { isNewUser };
  },
  async forgotPassword(identifier: string): Promise<DoneChallenge> {
    const email = requireEmail(
      identifier,
      "Enter the email address you registered.",
    );
    await guard(() => sendPasswordResetEmail(firebaseAuth(), email));
    return {
      challengeId: "firebase-reset-email",
      maskedDestination: maskEmail(email),
      expiresInSeconds: 0,
    };
  },
  async logout() {
    await signOut(firebaseAuth()).catch(() => undefined);
  },
  /** A fresh ID token for the API after the old one expires. */
  async refreshToken(): Promise<boolean> {
    const user = firebaseAuth().currentUser;
    if (!user) return false;
    setSession({
      accessToken: await user.getIdToken(true),
      refreshToken: FIREBASE_REFRESH,
    });
    return true;
  },
  currentUser(): User | null {
    return firebaseAuth().currentUser;
  },
};

/** Keeps the stored token in step with Firebase (hourly renewal, sign-out in another tab). */
export function watchFirebaseSession() {
  return onIdTokenChanged(firebaseAuth(), async (user) => {
    if (user) await storeSession(user);
    else clearSession();
  });
}
