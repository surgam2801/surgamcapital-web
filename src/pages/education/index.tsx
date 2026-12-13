import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Card, Disclaimer, PageColumn, PageHeader } from "@/components/ui";
import { ARTICLES } from "@/features/public/catalog";
import { Glyph } from "@/features/public/icons";
import "@/features/public/public.css";

export default function EducationPage() {
  const { t } = useTranslation();
  return (
    <PageColumn>
      <div className="pub-page">
        <PageHeader title={t("navLearn")} subtitle={t("landing.why2Body")} />
        <ul className="pub-grid pub-grid--3">
          {ARTICLES.map((a) => {
            return (
              <li key={a.slug}>
                <Card className="pub-learncard pub-learncard--lg">
                  <Glyph name={a.lucide} size={26} className="pub-accent" />
                  <h2 className="t-title-m">{a.title}</h2>
                  <p className="t-body-m t-muted">{a.summary}</p>
                  <Link to={`/education/${a.slug}`} className="pub-textlink t-label-l" aria-label={`${t("landing.readMore")}: ${a.title}`}>
                    {t("landing.readMore")}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </Card>
              </li>
            );
          })}
        </ul>
        <Disclaimer>{t("footer.risk")}</Disclaimer>
      </div>
    </PageColumn>
  );
}
