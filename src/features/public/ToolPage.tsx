import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { PageColumn, PageHeader } from "@/components/ui";
import "./public.css";

/** Shared frame for the /explore/* tools: back link, header, body. */
export function ToolPage({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <PageColumn>
      <div className="pub-page">
        <Link to="/explore" className="pub-back t-label-l">
          <ArrowLeft size={20} aria-hidden="true" />
          <span>{t("explore.appBar")}</span>
        </Link>
        <PageHeader eyebrow={t("explore.appBar")} title={title} subtitle={subtitle} />
        {children}
      </div>
    </PageColumn>
  );
}

export function Stat({ label, value, tone }: { label: string; value: ReactNode; tone?: "pos" | "neg" }) {
  return (
    <div className="pub-stat">
      <dt className="t-body-s t-muted">{label}</dt>
      <dd className={`t-title-m t-num${tone ? ` pub-stat--${tone}` : ""}`}>{value}</dd>
    </div>
  );
}
