import { ArrowLeft, CircleCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { Button, Card, EmptyState, PageColumn, PageHeader, SectionHeading } from "@/components/ui";
import { FundList } from "@/features/public/FundList";
import { WAYS_TO_INVEST } from "@/shared/mf/content";
import { trpc } from "@/lib/trpc";
import "@/features/public/public.css";

export default function WayPage() {
  const { way = "" } = useParams();
  const { t } = useTranslation();
  const def = WAYS_TO_INVEST.find((w) => w.slug === way);
  const funds = trpc.mf.forWay.useQuery({ slug: way }, { enabled: !!def, retry: false });
  if (!def)
    return (
      <PageColumn>
        <EmptyState title={t("mf.way.notFound")} description={t("mf.way.notFoundBody")} action={<Button to="/mutual-funds">{t("mf.back")}</Button>} />
      </PageColumn>
    );
  return (
    <PageColumn>
      <div className="pub-page">
        <Link to="/mutual-funds" className="pub-back t-label-l">
          <ArrowLeft size={20} aria-hidden="true" />
          <span>{t("mf.back")}</span>
        </Link>
        <PageHeader eyebrow={t("mf.way.eyebrow")} title={def.title} subtitle={def.intro} />
        <ul className="pub-grid pub-grid--3">
          {def.points.map((p) => (
            <li key={p}>
              <Card className="pub-point">
                <CircleCheck size={22} aria-hidden="true" className="pub-accent" />
                <span className="t-title-s">{p}</span>
              </Card>
            </li>
          ))}
        </ul>
        <section aria-labelledby="way-funds" className="pub-section">
          <SectionHeading id="way-funds" title={t("mf.way.fundsTitle", { title: def.title })} subtitle={t("mf.way.fundsSubtitle")} />
          <FundList items={funds.data} loading={funds.isLoading} error={!!funds.error} onRetry={() => void funds.refetch()} />
        </section>
        <section aria-labelledby="way-next" className="pub-section">
          <SectionHeading id="way-next" title={def.cta === "SIP" ? t("mf.way.nextSip") : t("mf.way.nextInvest")} subtitle={def.cta === "SIP" ? t("mf.way.hintSip") : t("mf.way.hintLumpsum")} trailing={<Button variant="outlined" to="/calculators">{t("mf.way.planCalc")}</Button>} />
        </section>
      </div>
    </PageColumn>
  );
}
