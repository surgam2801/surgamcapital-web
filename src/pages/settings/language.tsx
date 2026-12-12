import { useTranslation } from "react-i18next";
import { LANGUAGES } from "@/i18n/languages";

export default function LanguagePage() {
  const { t, i18n } = useTranslation();
  return (
    <section>
      <h1>{t("settings.language")}</h1>
      <fieldset>
        <legend>{t("settings.language")}</legend>
        {LANGUAGES.map((l) => (
          <label key={l.code} lang={l.code}>
            <input
              type="radio"
              name="language"
              value={l.code}
              checked={i18n.resolvedLanguage === l.code}
              onChange={() => void i18n.changeLanguage(l.code)}
            />{" "}
            {l.native}
          </label>
        ))}
      </fieldset>
    </section>
  );
}
