import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button, EmptyState, PageColumn, PageHeader, PillTab } from "@/components/ui";
import { FundList } from "@/features/public/FundList";
import { TOP_LISTS } from "@/shared/mf/content";
import { trpc } from "@/lib/trpc";
import "@/features/public/public.css";

export default function TopListPage() {
  const { list = "" } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const def = TOP_LISTS.find((l) => l.slug === list);
  const res = trpc.mf.topList.useQuery({ slug: list }, { enabled: !!def, retry: false });
  if (!def)
    return (
      <PageColumn>
        <EmptyState title={t("mf.top.notFound")} description={t("mf.top.notFoundBody")} action={<Button to="/mutual-funds">{t("mf.back")}</Button>} />
      </PageColumn>
    );
  return (
    <PageColumn>
      <div className="pub-page">
        <Link to="/mutual-funds" className="pub-back t-label-l">
          <ArrowLeft size={20} aria-hidden="true" />
          <span>{t("mf.back")}</span>
        </Link>
        <PageHeader eyebrow={t("mf.top.eyebrow")} title={def.title} subtitle={`${def.blurb} ${t("mf.top.sortedBy", { period: t(`mf.period.${def.sortBy}`) })}`} />
        <nav aria-label={t("mf.top.title")} className="pub-chips-row">
          {TOP_LISTS.map((l) => (
            <PillTab key={l.slug} label={l.title} selected={l.slug === def.slug} onClick={() => navigate(`/mutual-funds/top/${l.slug}`, { replace: true })} />
          ))}
        </nav>
        <FundList ranked items={res.data?.items} loading={res.isLoading} error={!!res.error} onRetry={() => void res.refetch()} />
        <p className="t-body-s t-muted">{t("mf.returnsNote")}</p>
      </div>
    </PageColumn>
  );
}
