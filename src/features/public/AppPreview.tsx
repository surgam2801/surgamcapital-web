import { useTranslation } from "react-i18next";
import { SampleBadge } from "@/components/ui";
import { formatInr, formatInrShort } from "@/lib/format";

/**
 * Real app screenshot. To use one, add the image to src/assets, import it here and set `SCREENSHOT`
 * to it (portrait, about 2:3 or taller, taken with sample data). While null, a mock-up is drawn instead.
 */
const SCREENSHOT: string | null = null;

/** Fictional figures for the mock-up. */
const SAMPLE = {
  invested: 420000,
  value: 488400,
  monthlySip: 12000,
  goals: [
    { id: "home", year: 2032, percent: 46 },
    { id: "education", year: 2038, percent: 28 },
    { id: "emergency", year: 2027, percent: 72 },
    { id: "retirement", year: 2050, percent: 14 },
  ],
};

function MockScreen() {
  const { t } = useTranslation();
  const gain = SAMPLE.value - SAMPLE.invested;
  return (
    <div className="land-screen">
      <div className="land-screen__bar">
        <strong>{t("navPortfolio")}</strong>
        <SampleBadge label={t("landing.funds.sample")} />
      </div>
      <div className="land-screen__hero">
        <span>{t("landing.preview.currentValue")}</span>
        <strong className="land-screen__value t-num">{formatInr(SAMPLE.value)}</strong>
        <div className="land-screen__tiles t-num">
          <div>
            <span>{t("invested")}</span>
            <strong>{formatInrShort(SAMPLE.invested)}</strong>
          </div>
          <div>
            <span>{t("gain")}</span>
            <strong>+{formatInr(gain)}</strong>
          </div>
          <div>
            <span>{t("monthlySip")}</span>
            <strong>{formatInr(SAMPLE.monthlySip)}</strong>
          </div>
        </div>
      </div>
      <svg viewBox="0 0 240 70" className="land-screen__chart">
        <path d="M0 60 L34 55 L68 57 L102 43 L136 46 L170 30 L204 24 L240 10 V70 H0 Z" className="land-screen__area" />
        <path d="M0 60 L34 55 L68 57 L102 43 L136 46 L170 30 L204 24 L240 10" pathLength="1" className="land-screen__line" />
      </svg>
      <strong className="land-screen__heading">{t("yourGoals")}</strong>
      {SAMPLE.goals.map((g) => (
        <div key={g.id} className="land-screen__goal">
          <div>
            <strong>{t(`landing.goalsSection.${g.id}`)}</strong>
            <span>{t("goalOnTrack", { year: g.year })}</span>
          </div>
          <div className="land-screen__track">
            <span style={{ width: `${g.percent}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Phone in the landing hero showing the portfolio screen, with sample data. It runs off the hero's bottom edge. */
export function AppPhone() {
  const { t } = useTranslation();
  return (
    <div className="land-stage">
      <div className="land-phone" role="img" aria-label={t("landing.preview.alt")}>
        {SCREENSHOT ? (
          <>
            <img src={SCREENSHOT} alt="" />
            <span className="land-phone__badge">
              <SampleBadge label={t("landing.funds.sample")} />
            </span>
          </>
        ) : (
          <MockScreen />
        )}
      </div>
    </div>
  );
}
