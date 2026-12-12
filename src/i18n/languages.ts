export const LANGUAGES = [
  { code: "en", name: "English", native: "English" },
  { code: "hi", name: "Hindi", native: "हिन्दी" },
  { code: "mr", name: "Marathi", native: "मराठी" },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]["code"];
export const DEFAULT_LANGUAGE: LanguageCode = "en";
/** Keep in sync with the inline script in index.html. */
export const LANGUAGE_STORAGE_KEY = "app_language";

export function isLanguageCode(v: unknown): v is LanguageCode {
  return LANGUAGES.some((l) => l.code === v);
}

/** Saved choice, else the first supported browser language, else English. */
export function detectLanguage(saved: string | null, browser: readonly string[]): LanguageCode {
  if (isLanguageCode(saved)) return saved;
  for (const tag of browser) {
    const base = tag.toLowerCase().split("-")[0];
    if (isLanguageCode(base)) return base;
  }
  return DEFAULT_LANGUAGE;
}

/** Last non-English choice, used by the EN/hi/mr toggle. Default Hindi. */
export const PREFERRED_LANGUAGE_KEY = "preferred_language";

/** Non-English language last chosen (default Hindi). */
export function readPreferredLanguage(): Exclude<LanguageCode, "en"> {
  try {
    const v = localStorage.getItem(PREFERRED_LANGUAGE_KEY);
    return v === "mr" ? "mr" : "hi";
  } catch {
    return "hi";
  }
}
