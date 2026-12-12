import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { Button, Disclaimer, EmptyState, LinkCard, PageColumn, SectionHeading } from "@/components/ui";
import { ARTICLES } from "@/features/public/catalog";
import { iconFor } from "@/features/public/icons";
import "@/features/public/public.css";

export default function ArticlePage() {
  const { slug } = useParams();
  const { t } = useTranslation();
  const article = ARTICLES.find((a) => a.slug === slug);
  if (!article)
    return (
      <PageColumn max={720}>
        <EmptyState title={t("edu.notFound")} description={t("edu.notFoundBody")} action={<Button to="/education">{t("edu.backToList")}</Button>} />
      </PageColumn>
    );
  const more = ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 3);
  return (
    <PageColumn max={720}>
      <article className="pub-page pub-article">
        <Link to="/education" className="pub-back t-label-l">
          <ArrowLeft size={20} aria-hidden="true" />
          <span>{t("edu.backToList")}</span>
        </Link>
        <header>
          <p className="t-eyebrow">{t("navLearn")}</p>
          <h1 className="t-headline-l pub-article__title">{article.title}</h1>
          <p className="t-body-l t-muted">{article.summary}</p>
        </header>
        {article.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="t-title-l">{s.heading}</h2>
            <p className="t-body-l pub-article__body">{s.body}</p>
          </section>
        ))}
        <Disclaimer>{t("footer.risk")}</Disclaimer>
        <section aria-labelledby="edu-more" className="pub-section">
          <SectionHeading id="edu-more" title={t("edu.moreTitle")} />
          <ul className="pub-stack">
            {more.map((a) => (
              <li key={a.slug}>
                <LinkCard icon={iconFor(a.lucide)} title={a.title} subtitle={a.summary} to={`/education/${a.slug}`} />
              </li>
            ))}
          </ul>
        </section>
      </article>
    </PageColumn>
  );
}
