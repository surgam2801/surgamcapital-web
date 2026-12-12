export const THEMES = ["light", "dark", "rose"] as const;
export type Theme = (typeof THEMES)[number];
/** What the user picked. Default is "light" (mobile parity); "system" is still accepted and follows the OS. */
export type ThemePreference = Theme | "system";

/** Keep in sync with the inline script in index.html. */
export const THEME_STORAGE_KEY = "app_theme";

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
    return isThemePreference(v) ? v : "light";
  } catch {
    return "light";
  }
}
