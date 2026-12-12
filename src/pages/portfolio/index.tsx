import { BriefcaseBusiness, ChartPie, History, ListChecks, Phone, MessageSquare, Repeat, ReceiptText } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Button, Card, EmptyState, ErrorState, LinkCard, MetricTile, PageHeader, PillTab, SampleBadge, SectionHeading, Skeleton, ProgressBar, useToast } from "@/components/ui";
import { RequireAuth, useAuth } from "@/lib/auth";
import { formatDate, formatInr, formatInrShort } from "@/lib/format";
import { friendlyError } from "@/lib/mf/errors";
import { trpc } from "@/lib/trpc";
import { Donut } from "@/features/investor/components/Donut";
import { LineChart } from "@/features/investor/components/LineChart";
import { DemoNote, Page, SakhiFab } from "@/features/investor/components/Sections";
import { PORTFOLIO_DEMO_MODE } from "@/features/investor/config";
import { useGoals } from "@/features/investor/hooks";
import { allocation, demoData, equityGap, goalOnTrack, goalProgress, goalShortfall, holdingsFor, MEMBERS, PERF_RANGES, performanceSeries, summarise, type PerfRange } from "@/features/investor/repos/demo-portfolio";

export function GoalCards() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { goals, isLoading, error, refetch } = useGoals();
  if (isLoading) return <Skeleton height={110} radius={16} />;
  if (error) return <ErrorState title={t("portfolio.goalsError")} description={friendlyError(error)} onRetry={() => void refetch()} />;
  if (!goals?.length) {
    return <EmptyState title={t("portfolio.noGoals")} description={t("portfolio.noGoalsBody")} action={<Button variant="outlined" to="/calculators">{t("portfolio.planGoal")}</Button>} />;
  }
  return (
    <ul className="inv-goalrow">
      {goals.map((g) => {
        const on = goalOnTrack(g);
        return (
          <li key={g.id}>
            <Card className="inv-goalcard">
              <button type="button" onClick={() => navigate(`/investor/portfolio/goal/${g.id}`)} className="inv-goalcard__btn">
                <span className="t-title-s inv-ellipsis">{g.name}</span>
                <span className={`t-body-s ${on ? "t-muted" : "inv-warn"}`}>{on ? t("goalOnTrack", { year: g.targetYear }) : t("goalAddPerMonth", { year: g.targetYear, amount: formatInr(goalShortfall(g)) })}</span>
                <ProgressBar value={goalProgress(g) * 100} tone={on ? "blue" : "warning"} label={g.name} />
                <span className="t-body-s t-muted">{t("goalProgress", { percent: Math.round(goalProgress(g) * 100), target: formatInrShort(g.targetAmount) })}</span>
              </button>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

function Links() {
  const { t } = useTranslation();
  return (
    <div className="inv-links">
      <LinkCard icon={BriefcaseBusiness} title={t("holdings")} to="/investor/portfolio/holdings" />
      <LinkCard icon={Repeat} title={t("sips")} to="/investor/portfolio/sips" />
      <LinkCard icon={ListChecks} title={t("orders")} to="/investor/portfolio/orders" />
      <LinkCard icon={History} title={t("transactions")} to="/investor/portfolio/transactions" />
      <LinkCard icon={ChartPie} title={t("allocation")} to="/investor/portfolio/allocation" />
    </div>
  );
}

function DemoSummary() {
  const { t } = useTranslation();
  const toast = useToast();
  const [member, setMember] = useState("Family");
  const [range, setRange] = useState<PerfRange>("1Y");
  const holdings = holdingsFor(member);
  const s = summarise(holdings);
  const slices = allocation(holdings);
  const gap = equityGap(slices);
  const monthly = demoData.sips.filter((x) => x.status === "Active" || x.status === "Upcoming").reduce((a, x) => a + x.monthlyAmount, 0);
  const series = performanceSeries(s.invested, s.currentValue, range);
  const gain = s.gain >= 0 ? "+" : "";
  return (
    <>
      <div className="inv-pills inv-gap-sm" role="group" aria-label={t("portfolio.member")}>
        {MEMBERS.map((m) => (
          <PillTab key={m} label={m === "Family" ? t("family") : m} selected={m === member} onClick={() => setMember(m)} />
        ))}
      </div>

      <section className="inv-hero inv-gap-sm" aria-label={t("currentValueSample")}>
        <p className="t-label-m inv-hero__label">{t("currentValueSample")}</p>
        <p className="inv-hero__value t-num">{formatInr(s.currentValue)}</p>
        <div className="inv-hero__tiles">
          <div><span>{t("invested")}</span><strong className="t-num">{formatInrShort(s.invested)}</strong></div>
          <div><span>{t("gain")}</span><strong className="t-num">{`${gain}${formatInrShort(s.gain)}`}</strong><em className="t-num">{`${gain}${s.absoluteReturn.toFixed(1)}%`}</em></div>
          <div><span>{t("monthlySip")}</span><strong className="t-num">{formatInrShort(monthly)}</strong></div>
        </div>
        <p className="t-body-s inv-hero__note">{t("xirrNote")}</p>
      </section>

      <Card className="inv-gap-sm inv-chartcard">
        <div className="inv-between">
          <h2 className="t-title-m">{t("portfolio.performance")}</h2>
          <div className="inv-pills" role="group" aria-label={t("portfolio.range")}>
            {PERF_RANGES.map((r) => <PillTab key={r} label={r === "ALL" ? t("portfolio.all") : r} selected={r === range} onClick={() => setRange(r)} />)}
          </div>
        </div>
        <LineChart
          height={170}
          summary={t("portfolio.chartSummary", { invested: formatInr(s.invested), value: formatInr(s.currentValue), range })}
          formatY={formatInr}
          formatX={(l) => formatDate(new Date(l))}
          series={[
            { id: "value", name: t("portfolio.valueLine"), color: "var(--color-blue)", points: series.map((p) => ({ label: p.label, y: p.value })) },
            { id: "invested", name: t("invested"), color: "var(--color-navy)", dashed: true, points: series.map((p) => ({ label: p.label, y: p.invested })) },
          ]}
        />
      </Card>

      <section className="inv-gap-md" aria-labelledby="mix-h">
        <SectionHeading id="mix-h" title={t("assetMixSample")} />
        <Card className="inv-gap-xs inv-padcard">
          <Donut slices={slices} label={t("assetMixSample")} />
          {Math.abs(gap) > demoData.rebalanceThresholdPoints ? (
            <div className="inv-callout inv-callout--warn inv-gap-sm inv-between" role="note">
              <span className="t-body-m"><strong>{t("rebalanceSuggested")}</strong> {t(gap > 0 ? "equityAboveTarget" : "portfolio.equityBelowTarget", { gap: Math.abs(gap).toFixed(0), target: demoData.equityTargetPercent })}</span>
              <Button variant="text" onClick={() => toast.show(t("portfolio.reviewDemo"))}>{t("review")}</Button>
            </div>
          ) : null}
        </Card>
      </section>

      <section className="inv-gap-md" aria-labelledby="adv-h">
        <h2 id="adv-h" className="t-title-l">{t("yourAdvisor", { name: demoData.advisor.name })}</h2>
        <Card className="inv-advisorcard inv-gap-xs">
          <span className="inv-avatar" aria-hidden="true">{demoData.advisor.initials}</span>
          <div className="inv-advisorcard__text">
            <p className="t-body-m">{t("nextReview", { date: demoData.advisor.nextReview })}</p>
            <div className="inv-wrap">
              <Button variant="outlined" icon={Phone} onClick={() => toast.show(t("portfolio.callDemo"))}>{t("callAdvisor")}</Button>
              <Button variant="outlined" icon={MessageSquare} to="/assistant">{t("messageAdvisor")}</Button>
            </div>
          </div>
        </Card>
      </section>
      <p className="t-body-s t-muted inv-gap-sm">{t("samplePortfolioNote")}</p>
      <HoldingsPreview member={member} />
    </>
  );
}

function HoldingsPreview({ member }: { member: string }) {
  // One tiny sparkline-free preview of the largest positions keeps the page scannable.
  const { t } = useTranslation();
  const top = [...holdingsFor(member)].sort((a, b) => b.currentValue - a.currentValue).slice(0, 3);
  return (
    <section className="inv-gap-md" aria-labelledby="top-h">
      <SectionHeading id="top-h" title={t("holdings")} trailing={<Button variant="text" to="/investor/portfolio/holdings">{t("seeAll")}</Button>} />
      <Card className="inv-gap-xs">
        <ul className="inv-lines">
          {top.map((h) => (
            <li key={h.id}>
              <span className="inv-lines__main">
                <span className="t-title-s">{h.schemeName}</span>
                <span className="t-body-s t-muted">{h.category}</span>
              </span>
              <span className="t-title-s t-num">{formatInr(h.currentValue)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}

function RealSummary() {
  const { t } = useTranslation();
  const orders = trpc.orders.list.useQuery(undefined, { retry: false });
  const sips = trpc.orders.sips.useQuery(undefined, { retry: false });
  const active = sips.data?.filter((s) => s.status === "ACTIVE") ?? [];
  const monthly = active.reduce((a, s) => a + s.amount, 0);
  const open = orders.data?.filter((o) => o.status === "PENDING_PAYMENT" || o.status === "SUBMITTED").length ?? 0;
  if (orders.isError || sips.isError) {
    return <ErrorState title={t("portfolio.loadError")} description={friendlyError(orders.error ?? sips.error)} onRetry={() => { void orders.refetch(); void sips.refetch(); }} />;
  }
  return (
    <>
      <div className="inv-metrics">
        <MetricTile accent label={t("monthlySip")} value={sips.isPending ? "…" : formatInr(monthly)} caption={t("portfolio.activeSips", { count: active.length })} icon={Repeat} />
        <MetricTile label={t("orders")} value={orders.isPending ? "…" : String(open)} caption={t("portfolio.openOrders")} icon={ReceiptText} />
      </div>
      <div className="inv-gap-sm">
        <EmptyState icon={BriefcaseBusiness} title={t("portfolio.notSyncedTitle")} description={t("portfolio.notSyncedBody")} action={<Button to="/investor/funds">{t("watchlist.explore")}</Button>} />
      </div>
    </>
  );
}

function Portfolio() {
  const { t } = useTranslation();
  const { investor } = useAuth();
  return (
    <Page width={1120}>
      <PageHeader
        eyebrow={PORTFOLIO_DEMO_MODE ? undefined : t("portfolio.eyebrow")}
        title={PORTFOLIO_DEMO_MODE ? t("samplePortfolio") : investor?.name ? t("portfolio.titleNamed", { name: investor.name }) : t("navPortfolio")}
        subtitle={PORTFOLIO_DEMO_MODE ? t("samplePortfolioNote") : t("portfolio.subtitle")}
        trailing={PORTFOLIO_DEMO_MODE ? <SampleBadge /> : undefined}
      />
      {PORTFOLIO_DEMO_MODE ? <div className="inv-gap-xs"><DemoNote compact>{t("demo.portfolio")}</DemoNote></div> : null}
      <div className="inv-gap-sm">{PORTFOLIO_DEMO_MODE ? <DemoSummary /> : <RealSummary />}</div>

      <section className="inv-gap-md" aria-labelledby="goals-h">
        <SectionHeading id="goals-h" title={t("yourGoals")} trailing={<Button variant="text" to="/calculators">{t("portfolio.planGoal")}</Button>} />
        <div className="inv-gap-xs"><GoalCards /></div>
      </section>

      <section className="inv-gap-md" aria-label={t("navPortfolio")}>
        <Links />
      </section>
      <SakhiFab />
    </Page>
  );
}

export default function PortfolioPage() {
  return (
    <RequireAuth>
      <Portfolio />
    </RequireAuth>
  );
}
