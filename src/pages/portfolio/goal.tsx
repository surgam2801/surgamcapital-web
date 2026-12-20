import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Card, EmptyState, ErrorState, FactRow, ProgressBar, RecordCard, RecordRow, SectionHeading, Skeleton, StatusBadge, SummaryStrip } from "@/components/ui";
import { RequireAuth } from "@/lib/auth";
import { formatInr, formatInrShort } from "@/lib/format";
import { friendlyError } from "@/lib/mf/errors";
import { GoalProposalSection } from "@/features/investor/components/GoalProposal";
import { useKycGate } from "@/features/investor/components/KycGate";
import { DemoNote, Page, ScreenBar } from "@/features/investor/components/Sections";
import { useGoals } from "@/features/investor/hooks";
import { GOAL_PLAN, investRequestStore, type InvestRequest } from "@/features/investor/repos/invest";
import { goalOnTrack, goalProgress, goalShortfall } from "@/features/investor/repos/demo-portfolio";

function Goal() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { goals, isLoading, error, refetch, demo } = useGoals();
  const { gate, checking, sheet } = useKycGate();

  if (isLoading) {
    return (
      <Page width={760}>
        <ScreenBar title={t("portfolio.goal")} fallback="/investor/portfolio" />
        <div className="inv-stack inv-gap-md" aria-busy="true"><Skeleton height={80} radius={16} /><Skeleton height={220} radius={16} /></div>
      </Page>
    );
  }
  if (error) {
    return (
      <Page width={760}>
        <ScreenBar title={t("portfolio.goal")} fallback="/investor/portfolio" />
        <ErrorState title={t("portfolio.goalsError")} description={friendlyError(error)} onRetry={() => void refetch()} />
      </Page>
    );
  }
  const g = goals?.find((x) => x.id === id);
  if (!g) {
    return (
      <Page width={760}>
        <ScreenBar title={t("portfolio.goal")} fallback="/investor/portfolio" />
        <EmptyState title={t("goalNotFound")} action={<Button to="/investor/portfolio">{t("navPortfolio")}</Button>} />
      </Page>
    );
  }

  const on = goalOnTrack(g);
  const progress = goalProgress(g) * 100;
  const shortfall = goalShortfall(g);
  const yearsLeft = g.targetYear - new Date().getFullYear();
  const started = g.monthlySip > 0;
  // The advisor's fund split per goal is NEEDS NEW BACKEND (goals.plan); mock plan lines.
  const lines = GOAL_PLAN;

  function invest() {
    const request: InvestRequest = { mode: "SIP", amount: Math.max(500, Math.ceil(shortfall)), lines, goalId: g?.id };
    void gate(() => {
      investRequestStore.set(request);
      navigate("/investor/invest", { state: request });
    });
  }

  return (
    <Page width={760} className={on ? undefined : "inv-pad-bottom"}>
      <ScreenBar title={g.name} fallback="/investor/portfolio" />
      <div className="inv-gap-sm">
        <SummaryStrip items={[{ label: t("goalTarget"), value: formatInrShort(g.targetAmount) }, { label: t("goalSaved"), value: formatInrShort(g.savedAmount) }, { label: t("goalProgressLabel"), value: `${Math.round(progress)}%` }]} />
      </div>
      <Card className="inv-gap-sm inv-padcard">
        <div className="inv-between">
          <h2 className="t-title-s">{yearsLeft > 0 ? t("goalByYear", { year: g.targetYear, years: yearsLeft }) : t("goalDueNow", { year: g.targetYear })}</h2>
          <StatusBadge tone={on && started ? "success" : "warning"} label={!started ? t("goalSipNotStarted") : on ? t("goalStatusOnTrack") : t("goalBehindBy", { amount: formatInr(shortfall) })} />
        </div>
        <div className="inv-gap-xs"><ProgressBar value={progress} tone={on ? "blue" : "warning"} label={g.name} /></div>
        <div className="inv-gap-sm">
          <RecordCard as="dl">
            <FactRow label={t("monthlySip")} value={started ? t("perMonth", { amount: formatInr(g.monthlySip) }) : t("goalNotStarted")} />
            <FactRow label={t("goalSipNeeded")} value={t("perMonth", { amount: formatInr(g.requiredMonthlySip) })} />
            <FactRow label={t("goalTargetAmount")} value={formatInr(g.targetAmount)} />
            <FactRow label={t("goalSavedSoFar")} value={formatInr(g.savedAmount)} />
          </RecordCard>
        </div>
      </Card>
      <section className="inv-gap-md" aria-labelledby="goal-funds">
        <SectionHeading id="goal-funds" title={t("goalFunds")} />
        <div className="inv-gap-xs">
          <RecordCard>
            {lines.map((l) => (
              <RecordRow key={l.schemeName} title={l.schemeName} subtitle={t("goalShareOfSip", { assetClass: l.assetClass, percent: Math.round(l.share * 100) })} amount={started ? t("perMonth", { amount: formatInr(g.monthlySip * l.share) }) : t("common.noValue")} />
            ))}
          </RecordCard>
        </div>
        <div className="inv-gap-xs"><DemoNote compact>{demo ? t("demo.goals") : t("demo.goalPlan")}</DemoNote></div>
      </section>
      {demo ? null : <GoalProposalSection goalId={g.id} />}
      {!on ? (
        <div className="inv-actionbar">
          <div className="inv-actionbar__inner">
            <Button block loading={checking} onClick={invest}>
              {started ? t("goalAddToStayOnTrack", { amount: formatInr(shortfall) }) : t("goalStartSip", { amount: formatInr(shortfall) })}
            </Button>
          </div>
        </div>
      ) : null}
      {sheet}
    </Page>
  );
}

export default function GoalPage() {
  return (
    <RequireAuth>
      <Goal />
    </RequireAuth>
  );
}
