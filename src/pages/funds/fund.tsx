import { Heart } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { Button, ErrorState, FactRow, MetricTile, Panel, RecordCard, SectionHeading, Skeleton, SourceNote, Tabs, useToast } from "@/components/ui";
import { formatDate, formatInr, formatNav } from "@/lib/format";
import { friendlyError } from "@/lib/mf/errors";
import { DemoNote, Page, ScreenBar } from "@/features/investor/components/Sections";
import { useKycGate } from "@/features/investor/components/KycGate";
import { LineChart } from "@/features/investor/components/LineChart";
import { useSchemeLabels } from "@/features/investor/components/SchemeCard";
import { FUND_SAMPLE_MODE } from "@/features/investor/config";
import { useDataSource, useNavHistory, useScheme } from "@/features/investor/hooks";
import { investRequestStore, type InvestRequest } from "@/features/investor/repos/invest";
import { isWatched, toggleWatchlist, useWatchlist } from "@/features/investor/repos/watchlist";
import { advisorNoteFor, browseSubOf, changePct, DATA_SOURCE_LABEL, exitLoadFor, RANGES, riskText, type Range, type SchemeRow } from "@/features/investor/schemes";

const dayLabel = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : formatDate(d);
};

export default function FundPage() {
  const { t } = useTranslation();
  const { code } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const labels = useSchemeLabels();
  const scheme = useScheme(code);
  const watchlist = useWatchlist();
  const source = useDataSource();
  const [range, setRange] = useState<Range>("1Y");
  const history = useNavHistory(scheme.data, range);
  const { gate, checking, sheet } = useKycGate();
  const row = scheme.data;

  const change = useMemo(() => changePct(history.data?.fund ?? []), [history.data]);

  function invest(mode: "SIP" | "LUMPSUM", r: SchemeRow) {
    const request: InvestRequest = {
      mode,
      amount: mode === "SIP" ? Math.max(5000, r.minSip ?? 0) : 25000,
      lines: [{ code: r.code, schemeName: r.name, assetClass: r.category, share: 1 }],
    };
    void gate(() => {
      investRequestStore.set(request);
      navigate("/investor/invest", { state: request });
    });
  }

  if (scheme.isPending) {
    return (
      <Page width={720}>
        <ScreenBar title={t("fund.loadingTitle")} fallback="/investor/funds" />
        <div className="inv-stack inv-gap-md" aria-busy="true">
          <Skeleton height={40} width="60%" />
          <Skeleton height={190} radius={16} />
          <Skeleton height={240} radius={16} />
        </div>
      </Page>
    );
  }
  if (scheme.isError || !row) {
    return (
      <Page width={720}>
        <ScreenBar title={t("fund.loadingTitle")} fallback="/investor/funds" />
        <ErrorState title={t("fund.loadError")} description={friendlyError(scheme.error)} onRetry={() => void scheme.refetch()} />
      </Page>
    );
  }

  const watched = isWatched(watchlist, row.code);
  const note = advisorNoteFor(browseSubOf(row));
  const planWord = row.plan ? row.plan.toLowerCase() : "";
  const fundPts = history.data?.fund ?? [];
  const bench = history.data?.benchmark ?? null;
  const dataSource = FUND_SAMPLE_MODE ? DATA_SOURCE_LABEL : source ? (source.source === "amfi" ? "AMFI" : t("fund.sampleSource")) : null;
  const mockStats = row.demoMetrics;
  const rangeTabs = RANGES.map((r) => ({ id: r, label: r }));

  return (
    <Page width={720} className="inv-pad-bottom">
      <ScreenBar
        title={row.name}
        subtitle={t("fund.subtitle", { plan: labels.plan(row), option: labels.option(row) })}
        fallback="/investor/funds"
        actions={
          <button
            type="button"
            className="inv-iconbtn inv-iconbtn--outlined"
            aria-pressed={watched}
            aria-label={watched ? t("fund.removeFromWatchlist") : t("fund.addToWatchlist")}
            title={watched ? t("fund.removeFromWatchlist") : t("fund.addToWatchlist")}
            onClick={() => toast.show(toggleWatchlist(row) ? t("fund.addedToast") : t("fund.removedToast"))}
          >
            <Heart size={20} aria-hidden="true" fill={watched ? "var(--color-error)" : "none"} color={watched ? "var(--color-error)" : "currentColor"} />
          </button>
        }
      />

      <div className="inv-gap-sm">
        <p className="t-body-s t-muted">{FUND_SAMPLE_MODE ? t("fund.navSample") : t("fund.nav")}</p>
        <div className="inv-navhead">
          <span className="t-headline-m inv-strong t-num">{formatNav(row.nav)}</span>
          {change != null ? (
            <span className={`t-title-s t-num ${change >= 0 ? "inv-up" : "inv-down"}`}>
              {t("fund.changeInRange", { sign: change >= 0 ? "+" : "", change: change.toFixed(1), range })}
            </span>
          ) : null}
        </div>
      </div>

      <Panel padding={14} className="inv-gap-sm">
        {history.isPending ? (
          <Skeleton height={150} radius={12} />
        ) : fundPts.length < 2 ? (
          <p className="inv-chart__empty t-body-m t-muted">{history.isError ? friendlyError(history.error, t("fund.historyUnavailable")) : t("fund.historyUnavailable")}</p>
        ) : (
          <LineChart
            summary={t("fund.chartSummary", { name: row.name, from: dayLabel(fundPts[0].date), to: dayLabel(fundPts[fundPts.length - 1].date), start: formatNav(fundPts[0].nav), end: formatNav(fundPts[fundPts.length - 1].nav), change: `${(change ?? 0) >= 0 ? "+" : ""}${(change ?? 0).toFixed(1)}%` })}
            formatY={formatNav}
            formatX={dayLabel}
            series={[
              { id: "fund", name: t("fund.legendFund"), color: "var(--color-blue)", points: fundPts.map((p) => ({ label: p.date, y: p.nav })) },
              ...(bench && bench.length > 1 ? [{ id: "bench", name: t("fund.legendBenchmark"), color: "var(--color-secondary-text)", dashed: true, points: bench.map((p) => ({ label: p.date, y: p.nav })) }] : []),
            ]}
          />
        )}
        <div className="inv-chartfoot">
          <Tabs tabs={rangeTabs} value={range} onChange={setRange} ariaLabel={t("fund.rangeLabel")} />
          <ul className="inv-legend t-label-s" aria-hidden="true">
            <li><span className="inv-legend__sw" style={{ background: "var(--color-blue)" }} />{t("fund.legendFund")}</li>
            {bench ? <li><span className="inv-legend__sw" style={{ background: "var(--color-secondary-text)" }} />{t("fund.legendBenchmark")}</li> : null}
          </ul>
        </div>
      </Panel>

      <section className="inv-gap-md" aria-labelledby="returns-h">
        <SectionHeading id="returns-h" as="h2" title={t("fund.returnsTitle")} subtitle={t("fund.returnsNote")} />
        <div className="inv-metrics inv-gap-sm">
          <MetricTile label="1Y" value={pct(row.r1y)} />
          <MetricTile label="3Y" value={pct(row.r3y)} />
          <MetricTile label="5Y" value={pct(row.r5y)} />
        </div>
      </section>

      {note ? (
        <aside className="inv-advisor inv-gap-md">
          <h2 className="t-title-s">{t("fund.advisorWhy")}</h2>
          <p className="t-body-m">{note}</p>
        </aside>
      ) : null}

      <div className="inv-gap-md">
        <RecordCard as="dl">
          <FactRow label={t("fund.riskLevel")} value={riskText(row.risk) ?? t("common.noValue")} />
          <FactRow label={t("fund.expenseRatio", { plan: planWord })} value={row.expense != null ? `${row.expense.toFixed(2)}%` : t("common.noValue")} />
          <FactRow label={t("fund.advisorShare")} value={t("fund.advisorShareDefault")} />
          <FactRow label={t("fund.exitLoad")} value={exitLoadFor(browseSubOf(row))} />
          <FactRow label={t("fund.minimumSip")} value={row.minSip != null ? formatInr(row.minSip) : t("common.noValue")} />
          <FactRow label={t("fund.fundHouse")} value={row.amc} />
          <FactRow label={t("fund.category")} value={row.subCategory} />
        </RecordCard>
      </div>
      {mockStats ? (
        <div className="inv-gap-xs">
          <DemoNote compact>{t("demo.fundMetrics")}</DemoNote>
        </div>
      ) : null}

      <div className="inv-gap-md">
        <SourceNote
          tone={mockStats ? "warning" : "info"}
          source={dataSource ?? t("fund.sourceUnavailable")}
          caption={t("fund.sourceCaption", { date: row.navDate ?? t("common.noValue"), sampleNote: mockStats ? t("fund.sampleNote") : "" })}
        />
      </div>

      <div className="inv-actionbar">
        <div className="inv-actionbar__inner">
          <Button variant="outlined" block loading={checking} onClick={() => invest("LUMPSUM", row)}>
            {t("fund.lumpSum")}
          </Button>
          <Button block loading={checking} onClick={() => invest("SIP", row)}>
            {t("fund.startSip")}
          </Button>
        </div>
      </div>
      {sheet}
    </Page>
  );
}

const pct = (v: number | null) => (v == null ? "—" : `${v.toFixed(1)}%`);
