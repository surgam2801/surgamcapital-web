import { BriefcaseBusiness, ChartPie, History, ListChecks, Repeat } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { Button, EmptyState, ErrorState, GainText, RecordCard, RecordRow, SampleBadge, Skeleton, StatusBadge, statusLabel, statusTone, useToast, type Tone } from "@/components/ui";
import { RequireAuth } from "@/lib/auth";
import { formatInr, ordinal } from "@/lib/format";
import { friendlyError } from "@/lib/mf/errors";
import { trpc } from "@/lib/trpc";
import { Donut } from "@/features/investor/components/Donut";
import { DemoNote, Page, ScreenBar } from "@/features/investor/components/Sections";
import { PORTFOLIO_DEMO_MODE } from "@/features/investor/config";
import { allocation, demoData, equityGap, holdingsFor } from "@/features/investor/repos/demo-portfolio";

const SECTIONS = ["holdings", "sips", "orders", "transactions", "allocation"] as const;
type Section = (typeof SECTIONS)[number];

const ORDER_TONE: Record<string, Tone> = { PENDING_PAYMENT: "info", SUBMITTED: "info", ALLOTTED: "success", CANCELLED: "neutral" };
const ORDER_LABEL: Record<string, string> = { PENDING_PAYMENT: "portfolio.status.pendingPayment", SUBMITTED: "portfolio.status.processing", ALLOTTED: "portfolio.status.allotted", CANCELLED: "portfolio.status.cancelled" };
const SIP_TONE: Record<string, Tone> = { ACTIVE: "success", PAUSED: "warning", STOPPED: "neutral" };

function Holdings() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  if (!PORTFOLIO_DEMO_MODE) return <EmptyState icon={BriefcaseBusiness} title={t("portfolio.notSyncedTitle")} description={t("portfolio.notSyncedBody")} action={<Button to="/investor/funds">{t("watchlist.explore")}</Button>} />;
  const holdings = holdingsFor(null);
  return (
    <RecordCard empty={t("portfolio.holdingsEmpty")}>
      {holdings.map((h) => (
        <RecordRow
          key={h.id}
          title={h.schemeName}
          subtitle={`${h.category} · ${t("portfolio.units", { units: h.units })}`}
          amount={formatInr(h.currentValue)}
          below={<GainText value={((h.currentValue - h.invested) / h.invested) * 100} />}
          onClick={() => navigate(`/investor/portfolio/holding/${h.id}`)}
        />
      ))}
    </RecordCard>
  );
}

function Sips() {
  const { t } = useTranslation();
  const toast = useToast();
  const utils = trpc.useUtils();
  const q = trpc.orders.sips.useQuery(undefined, { retry: false });
  const set = trpc.orders.setSipStatus.useMutation({
    onSuccess: () => utils.orders.sips.invalidate(),
    onError: (e) => toast.show(friendlyError(e), { tone: "error" }),
  });
  if (q.isPending) return <ListSkeleton />;
  if (q.isError) return <ErrorState title={t("portfolio.loadError")} description={friendlyError(q.error)} onRetry={() => void q.refetch()} />;
  const demo = PORTFOLIO_DEMO_MODE ? demoData.sips : [];
  if (!q.data.length && !demo.length) return <EmptyState icon={Repeat} title={t("portfolio.noSips")} description={t("portfolio.noSipsBody")} action={<Button to="/investor/funds">{t("watchlist.explore")}</Button>} />;
  return (
    <div className="inv-stack">
      {q.data.length ? (
        <ul className="inv-list">
          {q.data.map((s) => (
            <li key={s.id} className="ui-card inv-sipcard">
              <div className="inv-between">
                <span className="t-title-s">{s.schemeName}</span>
                <StatusBadge tone={SIP_TONE[s.status] ?? "neutral"} label={t(`portfolio.sipStatus.${s.status.toLowerCase()}`)} />
              </div>
              <p className="t-body-m t-muted">
                {t("portfolio.sipLine", { amount: formatInr(s.amount), day: ordinal(s.day) })}
                {s.stepUpPct ? ` · ${t("portfolio.stepUp", { pct: s.stepUpPct })}` : ""}
                {s.status === "ACTIVE" ? ` · ${t("portfolio.nextRun", { date: s.nextRun })}` : ""}
              </p>
              <div className="inv-wrap">
                {s.status === "ACTIVE" ? <Button variant="outlined" loading={set.isPending && set.variables?.id === s.id} onClick={() => set.mutate({ id: s.id, status: "PAUSED" })}>{t("portfolio.pause")}</Button> : null}
                {s.status === "PAUSED" ? <Button variant="outlined" loading={set.isPending && set.variables?.id === s.id} onClick={() => set.mutate({ id: s.id, status: "ACTIVE" })}>{t("portfolio.resume")}</Button> : null}
                {s.status !== "STOPPED" ? <Button variant="text" onClick={() => set.mutate({ id: s.id, status: "STOPPED" })}>{t("portfolio.stop")}</Button> : null}
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      {demo.length ? (
        <>
          <div className="inv-between inv-gap-md"><h2 className="t-title-m">{t("samplePortfolio")}</h2><SampleBadge /></div>
          <RecordCard>
            {demo.map((s) => (
              <RecordRow key={s.id} title={s.schemeName} subtitle={t("portfolio.sipLine", { amount: formatInr(s.monthlyAmount), day: ordinal(s.sipDay) }) + ` · ${s.nextInstallment}`} amount={t("perMonth", { amount: formatInr(s.monthlyAmount) })} below={<span className="t-body-s t-muted">{s.mandateStatus}</span>} badge={<StatusBadge tone={statusTone(s.status)} label={statusLabel(s.status)} />} />
            ))}
          </RecordCard>
        </>
      ) : null}
    </div>
  );
}

function Orders() {
  const { t } = useTranslation();
  const toast = useToast();
  const utils = trpc.useUtils();
  const q = trpc.orders.list.useQuery(undefined, { retry: false });
  const refresh = () => utils.orders.list.invalidate();
  const pay = trpc.orders.confirmPayment.useMutation({ onSuccess: refresh, onError: (e) => toast.show(friendlyError(e), { tone: "error" }) });
  const cancel = trpc.orders.cancel.useMutation({ onSuccess: refresh, onError: (e) => toast.show(friendlyError(e), { tone: "error" }) });
  if (q.isPending) return <ListSkeleton />;
  if (q.isError) return <ErrorState title={t("portfolio.loadError")} description={friendlyError(q.error)} onRetry={() => void q.refetch()} />;
  const demo = PORTFOLIO_DEMO_MODE ? demoData.orders : [];
  if (!q.data.length && !demo.length) return <EmptyState icon={ListChecks} title={t("portfolio.noOrders")} description={t("portfolio.noOrdersBody")} action={<Button to="/investor/funds">{t("watchlist.explore")}</Button>} />;
  return (
    <div className="inv-stack">
      {q.data.length ? (
        <ul className="inv-list">
          {q.data.map((o) => (
            <li key={o.id} className="ui-card inv-sipcard">
              <div className="inv-between">
                <span className="t-title-s">{o.schemeName}</span>
                <StatusBadge tone={ORDER_TONE[o.status] ?? "neutral"} label={t(ORDER_LABEL[o.status] ?? "portfolio.status.processing")} />
              </div>
              <p className="t-body-m t-muted t-num">{`${t(o.kind === "SIP" ? "portfolio.kindSip" : "portfolio.kindLumpsum")} · ${formatInr(o.amount)} · ${o.createdAt.slice(0, 10)} · ${o.id}`}</p>
              {o.status === "PENDING_PAYMENT" ? (
                <div className="inv-wrap">
                  <Button variant="filled" loading={pay.isPending && pay.variables?.id === o.id} onClick={() => pay.mutate({ id: o.id })}>{t("portfolio.payNow")}</Button>
                  <Button variant="text" loading={cancel.isPending && cancel.variables?.id === o.id} onClick={() => cancel.mutate({ id: o.id })}>{t("portfolio.cancelOrder")}</Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {demo.length ? (
        <>
          <div className="inv-between inv-gap-md"><h2 className="t-title-m">{t("samplePortfolio")}</h2><SampleBadge /></div>
          <RecordCard>
            {demo.map((o, i) => (
              <RecordRow key={i} title={o.schemeName} subtitle={`${o.type} · ${o.date}`} amount={formatInr(o.amount)} badge={<StatusBadge tone={statusTone(o.status)} label={statusLabel(o.status)} />} />
            ))}
          </RecordCard>
        </>
      ) : null}
    </div>
  );
}

function Transactions() {
  const { t } = useTranslation();
  if (!PORTFOLIO_DEMO_MODE) return <EmptyState icon={History} title={t("portfolio.noTxn")} description={t("portfolio.notSyncedBody")} />;
  return (
    <RecordCard>
      {demoData.transactions.map((x, i) => (
        <RecordRow key={i} title={x.schemeName} subtitle={`${x.type} · ${x.date}`} amount={formatInr(x.amount)} below={<span className="t-body-s t-muted t-num">{t("portfolio.units", { units: x.units })}</span>} badge={<StatusBadge tone={statusTone(x.status)} label={statusLabel(x.status)} />} />
      ))}
    </RecordCard>
  );
}

function Allocation() {
  const { t } = useTranslation();
  if (!PORTFOLIO_DEMO_MODE) return <EmptyState icon={ChartPie} title={t("portfolio.notSyncedTitle")} description={t("portfolio.notSyncedBody")} />;
  const slices = allocation(holdingsFor(null));
  const gap = equityGap(slices);
  return (
    <div className="inv-stack">
      <div className="ui-card inv-padcard"><Donut slices={slices} label={t("assetMixSample")} /></div>
      <p className="t-body-m">{t("portfolio.targetLine", { target: demoData.equityTargetPercent, gap: `${gap >= 0 ? "+" : ""}${gap.toFixed(0)}` })}</p>
      {Math.abs(gap) > demoData.rebalanceThresholdPoints ? (
        <p className="inv-callout inv-callout--warn t-body-m" role="note"><strong>{t("rebalanceSuggested")}</strong> {t(gap > 0 ? "equityAboveTarget" : "portfolio.equityBelowTarget", { gap: Math.abs(gap).toFixed(0), target: demoData.equityTargetPercent })}</p>
      ) : null}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="inv-stack" aria-busy="true">
      {[0, 1, 2].map((i) => <Skeleton key={i} height={84} radius={16} />)}
    </div>
  );
}

const VIEWS: Record<Section, () => ReactNode> = {
  holdings: Holdings,
  sips: Sips,
  orders: Orders,
  transactions: Transactions,
  allocation: Allocation,
};
const TITLES: Record<Section, string> = { holdings: "holdings", sips: "sips", orders: "orders", transactions: "transactions", allocation: "allocation" };

function PortfolioSection() {
  const { t } = useTranslation();
  const { section } = useParams();
  if (!(SECTIONS as readonly string[]).includes(section ?? "")) {
    return (
      <Page width={760}>
        <ScreenBar title={t("navPortfolio")} fallback="/investor/portfolio" />
        <EmptyState title={t("notFound.title")} description={t("notFound.body")} action={<Button to="/investor/portfolio">{t("navPortfolio")}</Button>} />
      </Page>
    );
  }
  const key = section as Section;
  const View = VIEWS[key];
  const demoOnly = PORTFOLIO_DEMO_MODE && (key === "holdings" || key === "transactions" || key === "allocation");
  return (
    <Page width={760}>
      <ScreenBar title={t(TITLES[key])} fallback="/investor/portfolio" actions={demoOnly ? <SampleBadge /> : undefined} />
      {demoOnly ? <div className="inv-gap-sm"><DemoNote compact>{t("demo.portfolio")}</DemoNote></div> : null}
      <div className="inv-gap-md"><View /></div>
    </Page>
  );
}

export default function PortfolioSectionPage() {
  return (
    <RequireAuth>
      <PortfolioSection />
    </RequireAuth>
  );
}
