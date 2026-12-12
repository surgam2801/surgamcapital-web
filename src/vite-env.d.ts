/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of surgamcapital-api, e.g. https://api.example.com (no trailing slash needed). */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
