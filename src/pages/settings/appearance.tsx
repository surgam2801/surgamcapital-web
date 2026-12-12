import { useTranslation } from "react-i18next";
import { useTheme } from "@/theme/context";
import { THEMES, type ThemePreference } from "@/theme/theme";

const OPTIONS: ThemePreference[] = ["system", ...THEMES];

export default function AppearancePage() {
  const { t } = useTranslation();
  const { preference, setPreference } = useTheme();
  return (
    <section>
      <h1>{t("settings.appearance")}</h1>
      <fieldset>
        <legend>{t("settings.appearance")}</legend>
        {OPTIONS.map((o) => (
          <label key={o}>
            <input type="radio" name="theme" value={o} checked={preference === o} onChange={() => setPreference(o)} />{" "}
            {t(`settings.theme.${o}`)}
          </label>
        ))}
      </fieldset>
    </section>
  );
}
