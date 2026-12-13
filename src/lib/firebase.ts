/**
 * Firebase for the website: sign-in, Analytics and Remote Config feature flags, using the same
 * Firebase project as the mobile app. Settings come from VITE_FIREBASE_* build variables (set from
 * GitHub repository secrets), so nothing about the project is stored in this public repo. Without
 * them the site runs as before.
 */
import {
  getAnalytics,
  isSupported as analyticsSupported,
  logEvent as fbLogEvent,
  type Analytics,
} from "firebase/analytics";
import {
  initializeApp,
  type FirebaseApp,
  type FirebaseOptions,
} from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import {
  fetchAndActivate,
  getBoolean,
  getRemoteConfig,
  type RemoteConfig,
} from "firebase/remote-config";

const env = import.meta.env;

export const firebaseOptions: FirebaseOptions | null =
  env.VITE_FIREBASE_API_KEY &&
  env.VITE_FIREBASE_APP_ID &&
  env.VITE_FIREBASE_PROJECT_ID
    ? {
        apiKey: env.VITE_FIREBASE_API_KEY,
        appId: env.VITE_FIREBASE_APP_ID,
        projectId: env.VITE_FIREBASE_PROJECT_ID,
        authDomain:
          env.VITE_FIREBASE_AUTH_DOMAIN ||
          `${env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
        messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
        storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
        measurementId: env.VITE_FIREBASE_MEASUREMENT_ID,
      }
    : null;

/** Sign-in goes through Firebase when it is configured, unless VITE_FIREBASE_AUTH=false. */
export const firebaseAuthEnabled =
  !!firebaseOptions && env.VITE_FIREBASE_AUTH !== "false";

/** Feature flags with their defaults; the mobile app reads the same keys. */
export const remoteConfigDefaults = {
  invest_enabled: true,
  kyc_enabled: true,
  assistant_enabled: true,
  maintenance_message: "",
};

let app: FirebaseApp | null = null;
let analytics: Analytics | null = null;
let remoteConfig: RemoteConfig | null = null;

function firebaseApp(): FirebaseApp | null {
  if (!firebaseOptions) return null;
  app ??= initializeApp(firebaseOptions);
  return app;
}

export function firebaseAuth(): Auth {
  const a = firebaseApp();
  if (!a) throw new Error("Firebase is not configured");
  return getAuth(a);
}

/** Starts Analytics and Remote Config. Safe to call when Firebase is not configured. */
export async function initFirebase(): Promise<void> {
  const a = firebaseApp();
  if (!a) return;
  try {
    if (firebaseOptions?.measurementId && (await analyticsSupported()))
      analytics = getAnalytics(a);
  } catch {
    // Blocked by the browser or an extension; the site works without it.
  }
  try {
    remoteConfig = getRemoteConfig(a);
    remoteConfig.settings.minimumFetchIntervalMillis = import.meta.env.DEV
      ? 60_000
      : 3_600_000;
    remoteConfig.defaultConfig = remoteConfigDefaults;
    await fetchAndActivate(remoteConfig);
  } catch {
    // Defaults stay in force.
  }
}

export function featureFlag(key: keyof typeof remoteConfigDefaults): boolean {
  if (!remoteConfig) return Boolean(remoteConfigDefaults[key]);
  return getBoolean(remoteConfig, key);
}

export function logEvent(name: string, params?: Record<string, unknown>) {
  if (analytics) fbLogEvent(analytics, name, params);
}
