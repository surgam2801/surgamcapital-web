import { useTranslation } from "react-i18next";
import { Card, EmptyState, ErrorState, SampleBadge, Skeleton, SourceNote, StatusBadge } from "@/components/ui";
import { ToolPage } from "@/features/public/ToolPage";
import { trpc } from "@/lib/trpc";
import { formatDate, formatINR } from "@/shared/mf/calc";

function status(opens: string, closes: string) {
  const today = new Date().toISOString().slice(0, 10);
  if (today < opens) return { key: "soon", tone: "info" as const };
  if (today > closes) return { key: "closed", tone: "neutral" as const };
  return { key: "open", tone: "success" as const };
}

export default function NfoPage() {
  const { t } = useTranslation();
  const q = trpc.mf.nfos.useQuery(undefined, { retry: false });
  return (
    <ToolPage title={t("explore.tool.nfo.title")} subtitle={t("explore.nfo.subtitle")}>
      <SourceNote tone="warning" source={t("common.sample")} caption={t("explore.nfo.placeholder")} />
      {q.isLoading ? (
        <div className="pub-grid pub-grid--3" aria-busy="true" aria-label={t("common.loading")}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={150} radius="var(--radius-lg)" />
          ))}
        </div>
      ) : q.error ? (
        <ErrorState onRetry={() => void q.refetch()} />
      ) : !q.data || q.data.length === 0 ? (
        <EmptyState title={t("explore.nfo.empty")} />
      ) : (
        <ul className="pub-grid pub-grid--3">
          {q.data.map((n) => {
            const st = status(n.opens, n.closes);
            return (
              <li key={n.id}>
                <Card className="pub-nfo">
                  <div className="pub-nfo__badges">
                    <StatusBadge tone={st.tone} label={t(`explore.nfo.status.${st.key}`)} />
                    <StatusBadge tone="neutral" label={n.subCategory} />
                    <SampleBadge />
                  </div>
                  <h2 className="t-title-s">{n.name}</h2>
                  <p className="t-body-s t-muted">{n.amc}</p>
                  <p className="t-body-m">{t("explore.nfo.window", { opens: formatDate(n.opens), closes: formatDate(n.closes) })}</p>
                  <p className="t-body-m">{t("explore.nfo.minimum", { amount: formatINR(n.minAmount) })}</p>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      <p className="t-body-s t-muted">{t("explore.nfo.footer")}</p>
    </ToolPage>
  );
}
