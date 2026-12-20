import { Languages, Repeat, ShieldCheck, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

/** Copy is under landing.about.<id>. */
const POINTS: { id: string; icon: LucideIcon }[] = [
  { id: "safe", icon: ShieldCheck },
  { id: "flexible", icon: Repeat },
  { id: "language", icon: Languages },
];

/** "What is Surgam Capital?" section on the landing page. */
export function AboutSurgam() {
  const { t } = useTranslation();
  return (
    <section className="land-band land-about" aria-labelledby="landing-about">
      <div>
        <h2 id="landing-about" className="land-bigtitle">
          {t("landing.about.title")}
        </h2>
        <p className="land-about__lead">{t("landing.about.body")}</p>
      </div>
      <ul>
        {POINTS.map(({ id, icon: Icon }) => (
          <li key={id}>
            <Icon size={24} aria-hidden="true" className="pub-accent" />
            <div>
              <h3 className="t-title-m">{t(`landing.about.${id}.title`)}</h3>
              <p className="t-body-m t-muted">{t(`landing.about.${id}.body`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
