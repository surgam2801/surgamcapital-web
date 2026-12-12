import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Card, EmptyState, FactRow, GainText, RecordCard, SampleBadge, useToast } from "@/components/ui";
import { RequireAuth } from "@/lib/auth";
import { formatInr, formatNav } from "@/lib/format";
import { LineChart } from "@/features/investor/components/LineChart";
import { DemoNote, Page, ScreenBar } from "@/features/investor/components/Sections";
import { PORTFOLIO_DEMO_MODE } from "@/features/investor/config";
import { demoData, holdingSeries } from "@/features/investor/repos/demo-portfolio";

function Holding() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const h = PORTFOLIO_DEMO_MODE ? demoData.holdings.find((x) => x.id === id) : undefined;
  if (!h) {
    return (
      <Page width={760}>
        <ScreenBar title={t("holdings")} fallback="/investor/portfolio/holdings" />
        <EmptyState title={t("portfolio.holdingNotFound")} action={<Button to="/investor/portfolio/holdings">{t("holdings")}</Button>} />
      </Page>
    );
  }
  const gain = h.currentValue - h.invested;
  const series = holdingSeries(h);
  return (
    <Page width={760} className="inv-pad-bottom">
      <ScreenBar title={h.schemeName} subtitle={h.amcName} fallback="/investor/portfolio/holdings" actions={<SampleBadge />} />
      <div className="inv-gap-sm"><DemoNote compact>{t("demo.portfolio")}</DemoNote></div>
      <div className="inv-navhead inv-gap-sm">
        <span className="t-headline-m inv-strong t-num">{formatInr(h.currentValue)}</span>
        <span className="t-title-s"><GainText value={(gain / h.invested) * 100} /></span>
      </div>
      <Card className="inv-gap-sm inv-padcard">
        <LineChart
          summary={t("portfolio.holdingChartSummary", { name: h.schemeName, invested: formatInr(h.invested), value: formatInr(h.currentValue) })}
          formatY={formatInr}
          series={[
            { id: "value", name: t("portfolio.valueLine"), color: "var(--color-blue)", points: series.map((p) => ({ label: p.label, y: p.value })) },
            { id: "invested", name: t("invested"), color: "var(--color-navy)", dashed: true, points: series.map((p) => ({ label: p.label, y: p.invested })) },
          ]}
        />
      </Card>
      <div className="inv-gap-md">
        <RecordCard as="dl">
          <FactRow label={t("invested")} value={formatInr(h.invested)} />
          <FactRow label={t("portfolio.currentValue")} value={formatInr(h.currentValue)} />
          <FactRow label={t("gain")} value={formatInr(gain)} />
          <FactRow label="XIRR*" value={`${h.xirr.toFixed(1)}%`} />
          <FactRow label={t("portfolio.unitsLabel")} value={String(h.units)} />
          <FactRow label={t("portfolio.avgNav")} value={formatNav(h.averagePurchaseNav)} />
          <FactRow label={t("fund.nav")} value={`${formatNav(h.latestNav)} · ${h.navDate}`} />
          <FactRow label={t("portfolio.folio")} value={h.folio} />
          <FactRow label={t("portfolio.planOption")} value={`${h.plan} / ${h.option}`} />
        </RecordCard>
      </div>
      <p className="t-body-s t-muted inv-gap-xs">{t("xirrNote")}</p>
      <div className="inv-actionbar">
        <div className="inv-actionbar__inner">
          <Button variant="outlined" block onClick={() => toast.show(t("portfolio.redeemDemo"))}>{t("redeem")}</Button>
          <Button block onClick={() => navigate("/investor/funds")}>{t("portfolio.investMore")}</Button>
        </div>
      </div>
    </Page>
  );
}

export default function HoldingPage() {
  return (
    <RequireAuth>
      <Holding />
    </RequireAuth>
  );
}
