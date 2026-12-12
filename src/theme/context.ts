import { createContext, useContext } from "react";
import type { Theme, ThemePreference } from "./theme";

export type ThemeContextValue = {
  /** What the user chose (may be "system"). */
  preference: ThemePreference;
  /** What is applied to <html data-theme>. */
  theme: Theme;
  setPreference: (pref: ThemePreference) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within <ThemeProvider>");
  return ctx;
}
