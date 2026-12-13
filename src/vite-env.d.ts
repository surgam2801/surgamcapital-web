/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of surgamcapital-api, e.g. https://api.example.com (no trailing slash needed). */
  readonly VITE_API_BASE_URL?: string;
  /** Firebase web app settings (Project settings > Your apps > Web app). */
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string;
  readonly VITE_FIREBASE_MEASUREMENT_ID?: string;
  /** "false" keeps the API's username + OTP sign-in even when Firebase is configured. */
  readonly VITE_FIREBASE_AUTH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
