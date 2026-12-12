import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { EmptyState, ErrorState, GainText, Skeleton, StatusBadge } from "@/components/ui";
import { Stat, ToolPage } from "@/features/public/ToolPage";
import { trpc } from "@/lib/trpc";

const HORIZON_KEYS = ["Overnight", "Liquid", "Ultra Short", "Low Duration", "Money Market", "Short Duration", "Banking and PSU", "Corporate Bond", "Medium Duration", "Gilt", "Dynamic", "Credit Risk", "Long Duration"] as const;

const horizonFor = (sub: string) => HORIZON_KEYS.find((k) => sub.toLowerCase().includes(k.toLowerCase()));

export default function DebtAnalyzerPage() {
  const { t } = useTranslation();
  const q = trpc.mf.debt.useQuery(undefined, { retry: false });
  return (
    <ToolPage title={t("explore.tool.debt-analyzer.title")} subtitle={t("explore.debt.subtitle")}>
      {q.isLoading ? (
        <div className="pub-stack" aria-busy="true" aria-label={t("common.loading")}>
          <p className="t-body-s t-muted">{t("explore.debt.working")}</p>
          <Skeleton height={300} radius="var(--radius-lg)" />
        </div>
      ) : q.error ? (
        <ErrorState title={t("explore.debt.errorTitle")} onRetry={() => void q.refetch()} />
      ) : !q.data || q.data.length === 0 ? (
        <EmptyState title={t("explore.debt.empty")} />
      ) : (
        <div className="pub-stack">
          <ul className="pub-grid pub-grid--3">
            {q.data.map((d) => {
              const h = horizonFor(d.subCategory);
              return (
                <li key={d.subCategory}>
                  <Link to="/explore/performance" className="ui-card pub-nfo pub-linkcard">
                    <h2 className="t-title-s">{d.subCategory}</h2>
                    {h ? <StatusBadge tone="info" label={t("explore.debt.suits", { horizon: t(`explore.debt.horizon.${h}`) })} /> : null}
                    <dl className="pub-stats">
                      <Stat label={t("explore.debt.median1y")} value={<GainText value={d.medianR1y} digits={2} />} />
                      <Stat label={t("explore.debt.median3y")} value={<GainText value={d.medianR3y} digits={2} />} />
                    </dl>
                    <p className="t-body-s t-muted">{t("explore.debt.meta", { schemes: d.schemes, sample: d.sampleSize })}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="t-body-s t-muted">{t("explore.debt.note")}</p>
        </div>
      )}
    </ToolPage>
  );
}
