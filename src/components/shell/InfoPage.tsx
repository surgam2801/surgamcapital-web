import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/ui";

type Section = { h: string; p: string };

/** Shared layout for legal/info pages: header, intro, updated date and headed sections. */
export function InfoPage({ ns, children }: { ns: "privacy" | "terms" | "risk"; children?: ReactNode }) {
  const { t } = useTranslation();
  const sections = t(`info.${ns}.sections`, { returnObjects: true }) as Section[];
  return (
    <article className="info-page">
      <PageHeader title={t(`info.${ns}.title`)} subtitle={t(`info.${ns}.intro`)} />
      <p className="t-body-s info-page__updated">{t("info.updated")}</p>
      {sections.map((s) => (
        <section key={s.h} aria-labelledby={`${ns}-${s.h}`}>
          <h2 id={`${ns}-${s.h}`} className="t-title-l">
            {s.h}
          </h2>
          <p className="t-body-l">{s.p}</p>
        </section>
      ))}
      {children}
    </article>
  );
}
