export const THEMES = ["light", "dark", "rose"] as const;
export type Theme = (typeof THEMES)[number];
/** What the user picked; "system" follows prefers-color-scheme (light/dark). */
export type ThemePreference = Theme | "system";

/** Keep in sync with the inline script in index.html. */
export const THEME_STORAGE_KEY = "surgam_theme";

export function isThemePreference(v: unknown): v is ThemePreference {
  return v === "system" || (THEMES as readonly unknown[]).includes(v);
}

export function resolveTheme(pref: ThemePreference, systemDark: boolean): Theme {
  if (pref === "system") return systemDark ? "dark" : "light";
  return pref;
}

export function readThemePreference(): ThemePreference {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(v) ? v : "system";
  } catch {
    return "system";
  }
}
