import { useTranslation } from "react-i18next";
import { Button, Card, Disclaimer, ErrorState, FactRow, RecordCard, RecordRow, SectionHeading, Skeleton } from "@/components/ui";
import { formatInr } from "@/lib/format";
import { friendlyError } from "@/lib/mf/errors";
import { useGoalProposal } from "@/features/investor/repos/risk";
import { portfolioLabel } from "@/pages/investor/risk-profile";

/** The draft mix and SIP range for one goal, from the investor's risk profile. It names no fund. */
export function GoalProposalSection({ goalId }: { goalId: string }) {
  const { t } = useTranslation();
  const q = useGoalProposal(goalId);
  return (
    <section className="inv-gap-md" aria-labelledby="goal-proposal">
      <SectionHeading id="goal-proposal" title={t("gpTitle")} />
      <div className="inv-gap-xs">
        {q.isPending ? (
          <Skeleton height={180} radius={16} />
        ) : q.error ? (
          <ErrorState title={t("gpError")} description={friendlyError(q.error)} onRetry={() => void q.refetch()} />
        ) : q.data === null ? (
          <Card className="inv-gap-sm inv-padcard">
            <p className="t-body-m">{t("gpNeedProfile")}</p>
            <div className="inv-gap-sm"><Button to="/investor/risk-profile">{t("gpStart")}</Button></div>
          </Card>
        ) : (
          <Card className="inv-gap-sm inv-padcard">
            <p className="t-title-s">{t("gpPortfolio", { portfolio: portfolioLabel(t, q.data.portfolio), pct: q.data.expectedReturnPct })}</p>
            <RecordCard as="dl">
              <FactRow label={t("gpSip")} value={t("perMonth", { amount: formatInr(q.data.sip.expected) })} />
            </RecordCard>
            <p className="t-body-s t-muted">{t("gpSipRange", { low: formatInr(q.data.sip.lowReturnCase), high: formatInr(q.data.sip.highReturnCase) })}</p>
            <RecordCard>
              {q.data.lines.map((l) => (
                <RecordRow key={l.category} title={l.category} subtitle={t("gpLine", { assetClass: l.assetClass, pct: l.weightPct })} amount={t("perMonth", { amount: formatInr(l.monthlySip) })} />
              ))}
            </RecordCard>
            {q.data.talkFirst.length ? <Disclaimer>{t("gpTalkFirst")}</Disclaimer> : null}
            <p className="t-body-s t-muted">{t("gpNote")}</p>
          </Card>
        )}
      </div>
    </section>
  );
}
