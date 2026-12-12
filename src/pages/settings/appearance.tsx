import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, PageHeader } from "@/components/ui";
import { useTheme } from "@/theme/context";
import { THEMES, type Theme } from "@/theme/theme";

/** Swatch colours from the spec (theme background + blue to hero gradient end). */
const SWATCH: Record<Theme, { bg: string; gradient: string }> = {
  light: { bg: "#F5F7FA", gradient: "linear-gradient(135deg, #168568, #066B63)" },
  dark: { bg: "#0F1720", gradient: "linear-gradient(135deg, #3CC29A, #0B3B37)" },
  rose: { bg: "#FFF6F9", gradient: "linear-gradient(135deg, #C2185B, #8E3BB5)" },
};

export default function AppearancePage() {
  const { t } = useTranslation();
  const { theme, setPreference } = useTheme();
  const copy: Record<Theme, [string, string]> = {
    light: [t("themeLight"), t("themeLightNote")],
    dark: [t("themeDark"), t("themeDarkNote")],
    rose: [t("themeRose"), t("themeRoseNote")],
  };
  return (
    <div className="info-page">
      <PageHeader title={t("appearanceTitle")} subtitle={t("appearanceIntro")} />
      <Card>
        <div role="radiogroup" aria-label={t("appearanceTitle")}>
          {THEMES.map((id) => (
            <button key={id} type="button" role="radio" aria-checked={theme === id} className="choice-card" onClick={() => setPreference(id)}>
              <span className={`choice-card__swatch${theme === id ? " is-current" : ""}`} style={{ background: SWATCH[id].bg }} aria-hidden="true">
                <span style={{ background: SWATCH[id].gradient }} />
              </span>
              <span className="choice-card__text">
                <span className="t-title-s">{copy[id][0]}</span>
                <span className="t-body-s">{copy[id][1]}</span>
              </span>
              <Check size={22} aria-hidden="true" style={{ opacity: theme === id ? 1 : 0 }} />
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
