import { Circle, CircleDot } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Button, Card, PageHeader, useToast } from "@/components/ui";
import { LANGUAGES, type LanguageCode } from "@/i18n/languages";

export default function LanguagePage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const [selected, setSelected] = useState<LanguageCode>((i18n.resolvedLanguage ?? "en") as LanguageCode);

  async function apply() {
    await i18n.changeLanguage(selected);
    toast.show(i18n.t("languageApply"), { tone: "success" });
    if ((window.history.state as { idx?: number } | null)?.idx) void navigate(-1);
    else void navigate("/");
  }

  return (
    <div className="info-page stack">
      <PageHeader title={t("languageTitle")} subtitle={t("languageIntro")} />
      <Card>
        <div role="radiogroup" aria-label={t("languageTitle")}>
          {LANGUAGES.map((l) => {
            const on = selected === l.code;
            const Icon = on ? CircleDot : Circle;
            return (
              <button key={l.code} type="button" role="radio" aria-checked={on} className="choice-card" onClick={() => setSelected(l.code)}>
                <span className="choice-card__text">
                  <span>
                    <strong lang={l.code}>{l.native}</strong>
                    {l.code !== "en" ? <span className="t-body-s">{`  ${l.name}`}</span> : null}
                  </span>
                </span>
                <Icon size={22} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </Card>
      <p className="note-box t-body-m">{t("languageNote")}</p>
      <Button variant="primary" onClick={() => void apply()}>
        {t("languageApply")}
      </Button>
    </div>
  );
}
