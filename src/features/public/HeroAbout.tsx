import { BriefcaseBusiness, Flag, Search, ShieldCheck, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

/** Copy is under landing.about.<id>. */
const POINTS: { id: string; icon: LucideIcon }[] = [
  { id: "research", icon: Search },
  { id: "plan", icon: Flag },
  { id: "manage", icon: BriefcaseBusiness },
  { id: "safe", icon: ShieldCheck },
];

/** "What is Surgam Capital?" panel beside the landing headline. */
export function HeroAbout() {
  const { t } = useTranslation();
  return (
    <section className="land-about" aria-labelledby="land-about-title">
      <div>
        <h2 id="land-about-title">{t("landing.about.title")}</h2>
        <p className="t-body-l">{t("landing.about.body")}</p>
      </div>
      <ul className="land-about__points">
        {POINTS.map(({ id, icon: Icon }) => (
          <li key={id}>
            <Icon size={22} aria-hidden="true" className="pub-accent" />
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
