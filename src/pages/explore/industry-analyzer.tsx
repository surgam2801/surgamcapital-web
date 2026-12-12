import { useTranslation } from "react-i18next";
import { Card, EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { Bars } from "@/features/public/charts";
import { Stat, ToolPage } from "@/features/public/ToolPage";
import { trpc } from "@/lib/trpc";

export default function IndustryAnalyzerPage() {
  const { t } = useTranslation();
  const q = trpc.mf.industry.useQuery(undefined, { retry: false });
  const status = trpc.mf.status.useQuery(undefined, { retry: false });
  const d = q.data;
  return (
    <ToolPage title={t("explore.tool.industry-analyzer.title")} subtitle={t("explore.industry.subtitle")}>
      {q.isLoading ? (
        <Skeleton height={320} radius="var(--radius-lg)" />
      ) : q.error ? (
        <ErrorState title={t("explore.industry.errorTitle")} onRetry={() => void q.refetch()} />
      ) : !d ? (
        <EmptyState title={t("explore.industry.errorTitle")} />
      ) : (
        <div className="pub-stack">
          <Card className="pub-pad">
            <dl className="pub-stats">
              <Stat label={t("explore.industry.schemes")} value={d.total.toLocaleString("en-IN")} />
              <Stat label={t("explore.industry.amcs")} value={String(d.amcCount)} />
              <Stat label={t("explore.industry.subs")} value={String(d.subCategories.length)} />
              <Stat label={t("explore.industry.asOf")} value={status.data?.lastRefreshed?.slice(0, 10) ?? "—"} />
            </dl>
          </Card>
          <div className="pub-grid pub-grid--2">
            <Card className="pub-pad pub-stack">
              <h2 className="t-title-m">{t("explore.industry.byCategory")}</h2>
              <Bars label={t("explore.industry.byCategory")} rows={d.byCategory.map((x) => ({ label: x.category, value: x.schemes }))} />
            </Card>
            <Card className="pub-pad pub-stack">
              <h2 className="t-title-m">{t("explore.industry.topAmcs")}</h2>
              <Bars label={t("explore.industry.topAmcs")} rows={d.topAmcs.slice(0, 10).map((x) => ({ label: x.amc, value: x.schemes }))} />
            </Card>
          </div>
          <Card className="pub-pad pub-stack">
            <h2 className="t-title-m">{t("explore.industry.largestSubs")}</h2>
            <Bars label={t("explore.industry.largestSubs")} rows={d.subCategories.slice(0, 15).map((x) => ({ label: `${x.subCategory} · ${x.category}`, value: x.schemes }))} />
          </Card>
          <p className="t-body-s t-muted">{t("explore.industry.note")}</p>
        </div>
      )}
    </ToolPage>
  );
}
