import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";

/** Temporary page body used by every route until its real UI is built. */
export function Placeholder({ title, children }: { title: string; children?: React.ReactNode }) {
  const { t } = useTranslation();
  const params = useParams();
  const entries = Object.entries(params).filter(([k]) => k !== "*");
  return (
    <section>
      <h1>{title}</h1>
      <p>{t("placeholder.comingSoon")}</p>
      {entries.length ? (
        <dl>
          {entries.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {children}
    </section>
  );
}
