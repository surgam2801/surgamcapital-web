import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, EmptyState, ErrorState, PillTab, Skeleton, Tabs } from "@/components/ui";
import { NavChart } from "@/features/public/charts";
import { FundPicker } from "@/features/public/FundPicker";
import { NumberSlider } from "@/features/public/NumberSlider";
import { Stat, ToolPage } from "@/features/public/ToolPage";
import { trpc } from "@/lib/trpc";
import { formatINR, formatPct } from "@/shared/mf/calc";
import type { Scheme } from "@/shared/mf/types";

const PERIODS = [
  { id: "1", months: 12, range: "1Y" },
  { id: "3", months: 36, range: "3Y" },
  { id: "5", months: 60, range: "5Y" },
  { id: "10", months: 120, range: "MAX" },
] as const;

export default function ReturnAnalyzerPage() {
  const { t } = useTranslation();
  const [fund, setFund] = useState<Scheme | null>(null);
  const [mode, setMode] = useState<"SIP" | "LUMPSUM">("SIP");
  const [amount, setAmount] = useState(5000);
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>(PERIODS[1]);
  const args = { code: fund?.code ?? "", mode, amount: Math.max(100, amount), months: period.months };
  const bt = trpc.mf.backtest.useQuery(args, { enabled: !!fund, retry: false });
  const hist = trpc.mf.history.useQuery({ code: fund?.code ?? "", range: period.range }, { enabled: !!fund, retry: false });
  const d = bt.data;
  return (
    <ToolPage title={t("explore.tool.return-analyzer.title")} subtitle={t("explore.analyzer.subtitle")}>
      <div className="pub-split">
        <Card className="pub-pad pub-stack">
          <FundPicker value={fund} onChange={setFund} />
          <Tabs
            ariaLabel={t("explore.analyzer.mode")}
            value={mode}
            onChange={setMode}
            tabs={[
              { id: "SIP", label: t("explore.analyzer.sip") },
              { id: "LUMPSUM", label: t("explore.analyzer.lumpsum") },
            ]}
          />
          <NumberSlider
            label={mode === "SIP" ? t("explore.analyzer.monthly") : t("explore.analyzer.invested")}
            prefix="₹"
            value={amount}
            min={100}
            max={mode === "SIP" ? 500000 : 10000000}
            step={mode === "SIP" ? 500 : 5000}
            onChange={setAmount}
          />
          <div className="pub-stack" role="group" aria-labelledby="period-label">
            <span id="period-label" className="t-label-l">
              {t("explore.analyzer.period")}
            </span>
            <div className="pub-chips-row">
              {PERIODS.map((p) => (
                <PillTab key={p.id} label={t("explore.analyzer.years", { count: Number(p.id) })} selected={p.id === period.id} onClick={() => setPeriod(p)} />
              ))}
            </div>
          </div>
        </Card>
        <Card className="pub-pad pub-stack" aria-live="polite">
          {!fund ? (
            <EmptyState title={t("explore.analyzer.pickTitle")} description={t("explore.analyzer.pickBody")} />
          ) : bt.isLoading ? (
            <Skeleton height={220} radius="var(--radius-md)" />
          ) : bt.error ? (
            <ErrorState onRetry={() => void bt.refetch()} />
          ) : !d ? (
            <EmptyState title={t("explore.analyzer.noHistoryTitle")} description={t("explore.analyzer.noHistoryBody")} />
          ) : (
            <>
              <dl className="pub-stats">
                <Stat label={t("explore.analyzer.youInvested")} value={formatINR(d.invested)} />
                <Stat label={t("explore.analyzer.worthToday")} value={formatINR(d.value)} tone={d.value >= d.invested ? "pos" : "neg"} />
                <Stat label={t("explore.analyzer.gain")} value={formatINR(d.gains)} tone={d.gains >= 0 ? "pos" : "neg"} />
                <Stat label={"cagrPct" in d ? t("explore.analyzer.annualised") : t("explore.analyzer.absolute")} value={formatPct("cagrPct" in d ? d.cagrPct : d.absolutePct)} />
              </dl>
              {hist.isLoading ? <Skeleton height={180} radius="var(--radius-md)" /> : null}
              {hist.data && hist.data.length > 1 ? (
                <NavChart points={hist.data} summary={t("explore.analyzer.chartSummary", { from: hist.data[0].date, to: hist.data[hist.data.length - 1].date })} />
              ) : null}
            </>
          )}
          <p className="t-body-s t-muted">{t("explore.analyzer.note")}</p>
        </Card>
      </div>
    </ToolPage>
  );
}
