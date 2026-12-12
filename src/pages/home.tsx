import { Calculator, ChartLine, Eye, Landmark, MonitorSmartphone, User, BookOpen, ArrowRight, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, Navigate } from "react-router-dom";
import { Button, Card, SectionHeading } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { ARTICLES } from "@/features/public/catalog";
import { Glyph } from "@/features/public/icons";
import "@/features/public/public.css";

const WHY: { id: 1 | 2 | 3 | 4; icon: LucideIcon }[] = [
  { id: 1, icon: User },
  { id: 2, icon: Eye },
  { id: 3, icon: MonitorSmartphone },
  { id: 4, icon: BookOpen },
];

/** Public landing page. Signed-in investors go straight to their home. */
export default function HomePage() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/investor" replace />;
  return (
    <div className="pub-page">
      <section className="pub-hero" aria-labelledby="landing-title">
        <div className="pub-hero__copy">
          <h1 id="landing-title" className="pub-hero__title">
            {t("landing.heroTitle")}
          </h1>
          <p className="pub-hero__sub">{t("landing.heroSubtitle")}</p>
          <div className="pub-hero__actions">
            <Button variant="hero" to="/register">
              {t("shell.signUp")}
            </Button>
            <Button variant="heroOutline" to="/explore">
              {t("landing.exploreFunds")}
            </Button>
            <Button variant="heroAccentOutline" icon={Calculator} to="/calculators">
              {t("landing.goals")}
            </Button>
          </div>
        </div>
        <div className="pub-hero__panel" aria-hidden="true">
          <ChartLine className="pub-hero__bgicon" size={150} strokeWidth={1.5} />
          <Landmark size={42} className="pub-hero__icon" />
          <p className="t-title-l">{t("landing.panelTitle")}</p>
          <p className="t-body-m pub-hero__panelsub">{t("landing.panelSubtitle")}</p>
        </div>
      </section>

      <section aria-labelledby="landing-learn" className="pub-section">
        <SectionHeading id="landing-learn" title={t("landing.learnTitle")} />
        <ul className="pub-carousel" aria-labelledby="landing-learn">
          {ARTICLES.map((a) => {
            return (
              <li key={a.slug}>
                <Card className="pub-learncard">
                  <Glyph name={a.lucide} className="pub-accent" />
                  <h3 className="t-label-l pub-clamp1">{a.title}</h3>
                  <p className="t-body-s t-muted pub-clamp2">{a.summary}</p>
                  <Link to={`/education/${a.slug}`} className="pub-textlink t-label-m" aria-label={`${t("landing.readMore")}: ${a.title}`}>
                    {t("landing.readMore")}
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </Card>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="landing-why" className="pub-section">
        <SectionHeading id="landing-why" title={t("landing.whyTitle")} />
        <ul className="pub-grid pub-grid--4">
          {WHY.map(({ id, icon: Icon }) => (
            <li key={id}>
              <Card className="pub-infocard">
                <h3 className="t-title-s pub-infocard__title">
                  <Icon size={22} aria-hidden="true" className="pub-teal" />
                  {t(`landing.why${id}Title`)}
                </h3>
                <p className="t-body-s t-muted">{t(`landing.why${id}Body`)}</p>
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
