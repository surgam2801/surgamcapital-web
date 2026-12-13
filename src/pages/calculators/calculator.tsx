import { ArrowLeft, RotateCcw } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button, Disclaimer, EmptyState, FactRow, PageColumn, Panel, PillTab, RecordCard, Tabs, useToast } from "@/components/ui";
import { ALL_TOOLS, CALC_INPUTS, GOAL_TOOLS, INVESTMENT_TOOLS, type CalcInput } from "@/features/public/catalog";
import { Donut, Legend, LineChart } from "@/features/public/charts";
import { NumberSlider } from "@/features/public/NumberSlider";
import { goalProjection, lumpsumProjection, sampleRows, sipProjection, type Projection } from "@/features/public/projection";
import { useAuth, loginPath } from "@/lib/auth";
import { formatInr, formatInrShort, percent } from "@/lib/format";
import { useAddGoal } from "@/features/investor/repos/goals";
import "@/features/public/public.css";

type Kind = "goal" | "sip" | "lumpsum";

const input = (list: CalcInput[], key: string) => list.find((i) => i.key === key)!;

type View = {
  label: string;
  value: string;
  line?: string;
  years: number;
  rate: number;
  main: Projection;
  regular?: Projection;
  funding?: { goalToday: number; futureCost: number; monthlySip: number; corpus: number };
  stepCompare: boolean;
};

function Inputs({ id, kind, children }: { id: string; kind: Kind; children: (view: View | null, save: SaveData | null) => ReactNode }) {
  const { t } = useTranslation();
  const goal = CALC_INPUTS.goal;
  const sip = CALC_INPUTS.sip;
  const lump = CALC_INPUTS.lumpsum;
  const d = (list: CalcInput[], k: string) => input(list, k).default as number;

  const [goalAmount, setGoalAmount] = useState(d(goal, "amount"));
  const [goalYears, setGoalYears] = useState(d(goal, "years"));
  const [goalRate, setGoalRate] = useState(d(goal, "rate"));
  const [inflation, setInflation] = useState(d(goal, "inflation"));

  const [targetMode, setTargetMode] = useState(false);
  const [sipAmount, setSipAmount] = useState(d(sip, "amount"));
  const [sipYears, setSipYears] = useState(d(sip, "years"));
  const [sipRate, setSipRate] = useState(d(sip, "rate"));
  const [stepOn, setStepOn] = useState(id === "step-up-sip");
  const [stepUp, setStepUp] = useState(d(sip, "stepUp"));

  const [lumpAmount, setLumpAmount] = useState(d(lump, "amount"));
  const [lumpYears, setLumpYears] = useState(d(lump, "years"));
  const [lumpRate, setLumpRate] = useState(d(lump, "rate"));

  const amountInput = input(sip, "amount");
  const view = useMemo<View | null>(() => {
    try {
      if (kind === "goal") {
        const g = goalProjection(goalAmount, goalYears, goalRate, inflation);
        return {
          label: t("calc.labelGoal"),
          value: formatInr(g.futureCost),
          line: t("calc.monthlySipNeeded", { amount: formatInr(g.monthlySip) }),
          years: goalYears,
          rate: goalRate,
          main: g,
          funding: { goalToday: g.goalToday, futureCost: g.futureCost, monthlySip: g.monthlySip, corpus: g.value },
          stepCompare: false,
        };
      }
      if (kind === "lumpsum") {
        const p = lumpsumProjection(lumpAmount, lumpRate, lumpYears);
        return { label: t("calc.labelLumpsum"), value: formatInr(p.value), years: lumpYears, rate: lumpRate, main: p, stepCompare: false };
      }
      const step = stepOn ? stepUp : 0;
      let monthly = sipAmount;
      if (targetMode) {
        const unit = sipProjection(1, sipRate, sipYears, step).value;
        monthly = unit > 0 ? sipAmount / unit : 0;
      }
      const main = sipProjection(monthly, sipRate, sipYears, step);
      const regular = stepOn ? sipProjection(monthly, sipRate, sipYears, 0) : undefined;
      return targetMode
        ? { label: t("calc.labelRequiredSip"), value: formatInr(monthly), years: sipYears, rate: sipRate, main, regular, stepCompare: stepOn }
        : { label: t("calc.labelMaturity"), value: formatInr(main.value), line: t("calc.monthlySipLine", { amount: formatInr(monthly) }), years: sipYears, rate: sipRate, main, regular, stepCompare: stepOn };
    } catch {
      return null;
    }
  }, [kind, goalAmount, goalYears, goalRate, inflation, lumpAmount, lumpYears, lumpRate, sipAmount, sipYears, sipRate, stepOn, stepUp, targetMode, t]);

  const save = useMemo<SaveData | null>(() => (kind === "goal" && view?.funding ? { targetToday: goalAmount, years: goalYears, inflationPct: Math.min(inflation, 20), returnPct: Math.min(goalRate, 25), futureCost: view.funding.futureCost } : null), [kind, view, goalAmount, goalYears, inflation, goalRate]);

  return (
    <>
    <Panel padding={18} className="pub-inputs">
      {kind === "goal" ? (
        <div className="pub-inputs__stack">
          <NumberSlider label={t("calc.goalAmountToday")} prefix="₹" value={goalAmount} min={10000} max={100000000} step={10000} onChange={setGoalAmount} />
          <NumberSlider label={t("calc.timeHorizon")} suffix={t("calc.yearsSuffix")} value={goalYears} min={1} max={50} onChange={(v) => setGoalYears(Math.round(v))} />
          <NumberSlider label={t("calc.expectedReturn")} suffix="%" decimals={1} value={goalRate} min={0} max={30} step={0.5} onChange={setGoalRate} />
          <NumberSlider label={t("calc.expectedInflation")} suffix="%" decimals={1} value={inflation} min={0} max={15} step={0.5} onChange={setInflation} />
        </div>
      ) : (
        <>
          <h2 className="t-title-m">{t("calc.yourAssumptions")}</h2>
          <div className="pub-inputs__stack">
            {kind === "sip" ? (
              <>
                <Tabs
                  ariaLabel={t("calc.yourAssumptions")}
                  value={targetMode ? "target" : "monthly"}
                  onChange={(v) => {
                    const target = v === "target";
                    setTargetMode(target);
                    setSipAmount(target ? (amountInput.defaultTargetMode ?? 5000000) : d(sip, "amount"));
                  }}
                  tabs={[
                    { id: "monthly", label: t("calc.modeMonthly") },
                    { id: "target", label: t("calc.modeTarget") },
                  ]}
                />
                <NumberSlider
                  label={targetMode ? t("calc.targetCorpus") : t("calc.monthlySip")}
                  prefix="₹"
                  value={sipAmount}
                  min={targetMode ? (amountInput.minTargetMode ?? 100000) : (amountInput.min ?? 500)}
                  max={targetMode ? (amountInput.maxTargetMode ?? 50000000) : (amountInput.max ?? 200000)}
                  step={targetMode ? 50000 : 500}
                  onChange={setSipAmount}
                />
                <div className="pub-inputs__pair">
                  <NumberSlider label={t("calc.timeHorizon")} suffix={t("calc.yearsSuffix")} value={sipYears} min={1} max={50} onChange={(v) => setSipYears(Math.round(v))} />
                  <NumberSlider label={t("calc.expectedReturn")} suffix="%" decimals={1} value={sipRate} min={0} max={30} step={0.5} onChange={setSipRate} />
                </div>
                <label className="pub-switch">
                  <input type="checkbox" role="switch" checked={stepOn} onChange={(e) => setStepOn(e.target.checked)} />
                  <span>
                    <span className="t-label-l">{t("calc.stepUpToggle")}</span>
                    <span className="t-body-s t-muted pub-block">{t("calc.stepUpToggleSubtitle")}</span>
                  </span>
                </label>
                {stepOn ? <NumberSlider label={t("calc.annualStepUp")} suffix="%" decimals={1} value={stepUp} min={0} max={50} step={1} onChange={setStepUp} /> : null}
                <p className="t-body-s t-muted">{t("calc.noteSip")}</p>
              </>
            ) : (
              <>
                <NumberSlider label={t("calc.initialInvestment")} prefix="₹" value={lumpAmount} min={10000} max={10000000} step={10000} onChange={setLumpAmount} />
                <div className="pub-inputs__pair">
                  <NumberSlider label={t("calc.timeHorizon")} suffix={t("calc.yearsSuffix")} value={lumpYears} min={1} max={50} onChange={(v) => setLumpYears(Math.round(v))} />
                  <NumberSlider label={t("calc.expectedReturn")} suffix="%" decimals={1} value={lumpRate} min={0} max={30} step={0.5} onChange={setLumpRate} />
                </div>
                <p className="t-body-s t-muted">{t("calc.noteLumpsum")}</p>
              </>
            )}
          </div>
        </>
      )}
    </Panel>
    {children(view, save)}
    </>
  );
}

type SaveData = { targetToday: number; years: number; inflationPct: number; returnPct: number; futureCost: number };

function Results({ view, isGoal, onBuild, building }: { view: View | null; isGoal: boolean; onBuild: () => void; building: boolean }) {
  const { t } = useTranslation();
  if (!view)
    return (
      <Panel padding={18}>
        <h2 className="t-title-m">{t("calc.projection")}</h2>
        <p className="t-body-m t-muted" role="alert">
          {t("calc.invalid")}
        </p>
      </Panel>
    );
  const { main, regular } = view;
  const share = main.value > 0 ? Math.max(0, main.gains) / main.value : 0;
  const rows = sampleRows(main.points.slice(1));
  const series = [
    { key: "value", label: t("calc.legendValue"), color: "var(--color-blue)", points: main.points.map((p) => ({ x: p.year, y: p.value })) },
    { key: "invested", label: t("calc.legendInvested"), color: "var(--color-navy)", points: main.points.map((p) => ({ x: p.year, y: p.invested })) },
    ...(regular ? [{ key: "regular", label: t("calc.legendRegular"), color: "var(--color-teal)", dashed: true, points: regular.points.map((p) => ({ x: p.year, y: p.value })) }] : []),
  ];
  const summary = t("calc.chartSummary", { years: view.years, invested: formatInrShort(main.invested), value: formatInrShort(main.value) });
  return (
    <div className="pub-results">
      <section className="pub-result-card" aria-labelledby="calc-result-label" aria-live="polite">
        <p id="calc-result-label" className="pub-result-card__label">
          {view.label}
        </p>
        <p className="pub-result-card__value t-num">{view.value}</p>
        {view.line ? <p className="pub-result-card__line t-num">{view.line}</p> : null}
        <p className="pub-result-card__note">{t("calc.illustration", { years: view.years, rate: view.rate.toFixed(1) })}</p>
      </section>

      <dl className="pub-chips">
        {[
          [t("calc.invested"), formatInr(main.invested), "var(--color-navy)"],
          [t("calc.estimatedGains"), formatInr(main.gains), "var(--color-blue)"],
          [t("calc.projectedCorpus"), formatInr(main.value), "var(--color-info)"],
        ].map(([k, v, c]) => (
          <div key={k} className="pub-chip">
            <dt className="t-body-s t-muted">{k}</dt>
            <dd className="t-num" style={{ color: c }}>
              {v}
            </dd>
          </div>
        ))}
      </dl>

      <Panel padding={18}>
        <h2 className="t-title-m">{t("calc.breakdownTitle")}</h2>
        <div className="pub-breakdown">
          <Donut share={share} centre={t("calc.estimate")} summary={t("calc.donutSummary", { gains: percent(share * 100, 0) })} />
          <RecordCard as="dl" className="pub-breakdown__rows">
            <FactRow label={t("calc.invested")} value={formatInr(main.invested)} />
            <FactRow label={t("calc.estimatedReturns")} value={formatInr(main.gains)} />
            <FactRow label={t("calc.projectedCorpus")} value={<strong>{formatInr(main.value)}</strong>} />
          </RecordCard>
        </div>
      </Panel>

      {view.funding ? (
        <Panel padding={18}>
          <h2 className="t-title-m">{t("calc.fundingTitle")}</h2>
          <RecordCard as="dl">
            <FactRow label={t("calc.goalToday")} value={formatInr(view.funding.goalToday)} />
            <FactRow label={t("calc.futureCost")} value={formatInr(view.funding.futureCost)} />
            <FactRow label={t("calc.requiredSip")} value={formatInr(view.funding.monthlySip)} />
            <FactRow label={t("calc.finalCorpus")} value={formatInr(view.funding.corpus)} />
          </RecordCard>
        </Panel>
      ) : null}

      <Panel padding={18}>
        <div className="pub-panel-head">
          <h2 className="t-title-m">{t("calc.growthTitle")}</h2>
          {view.stepCompare ? <span className="t-label-m t-muted">{t("calc.stepVsRegular")}</span> : null}
        </div>
        <LineChart series={series} summary={summary} height={200} />
        <Legend
          items={[
            { label: t("calc.legendValue"), color: "var(--color-blue)" },
            { label: t("calc.legendInvested"), color: "var(--color-navy)" },
            { label: t("calc.legendRegular"), color: "var(--color-teal)", dashed: true },
          ]}
        />
      </Panel>

      <Panel padding={18}>
        <table className="pub-table t-num">
          <caption className="t-title-m">{t("calc.yearWiseTitle")}</caption>
          <thead>
            <tr>
              <th scope="col">{t("calc.colYear")}</th>
              <th scope="col">{t("calc.colInvested")}</th>
              <th scope="col">{t("calc.colValue")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.year}>
                <th scope="row">{r.year}</th>
                <td>{formatInr(r.invested)}</td>
                <td>{formatInr(r.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      {isGoal ? (
        <div className="pub-actions">
          <Button variant="outlined" to="/contact">
            {t("calc.askAdvisor")}
          </Button>
          <Button onClick={onBuild} loading={building}>
            {t("calc.buildPlan")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export default function CalculatorPage() {
  const { type = "" } = useParams();
  const { t } = useTranslation();
  const tool = ALL_TOOLS.find((x) => x.id === type);
  const [resetKey, setResetKey] = useState(0);
  const navigate = useNavigate();
  if (!tool)
    return (
      <PageColumn>
        <EmptyState title={t("calc.notFound")} description={t("calc.notFoundBody")} action={<Button to="/calculators">{t("calc.backTooltip")}</Button>} />
      </PageColumn>
    );
  const kind: Kind = GOAL_TOOLS.some((g) => g.id === tool.id) ? "goal" : tool.id === "lumpsum" ? "lumpsum" : "sip";
  return (
    <PageColumn>
      <div className="pub-page">
        <div className="pub-toolbar">
          <Link to="/calculators" className="pub-back t-label-l" aria-label={t("calc.backTooltip")}>
            <ArrowLeft size={20} aria-hidden="true" />
            <span>{t("calc.backTooltip")}</span>
          </Link>
          <Button variant="text" icon={RotateCcw} onClick={() => setResetKey((k) => k + 1)}>
            {t("calc.reset")}
          </Button>
        </div>
        <h1 className="t-headline-m">{kind === "goal" ? t("calc.titleGoal") : t("calc.titleInvestment")}</h1>
        <nav aria-label={t("navGoals")} className="pub-pilltabs">
          {GOAL_TOOLS.map((x) => (
            <PillTab key={x.id} label={t(`calc.tab.${x.id}`)} selected={x.id === tool.id} onClick={() => navigate(`/calculators/${x.id}`, { replace: true })} />
          ))}
          <span className="pub-pilltabs__sep" aria-hidden="true" />
          {INVESTMENT_TOOLS.map((x) => (
            <PillTab key={x.id} label={t(`calc.tab.${x.id}`)} selected={x.id === tool.id} onClick={() => navigate(`/calculators/${x.id}`, { replace: true })} />
          ))}
        </nav>
        <ToolBody key={`${tool.id}-${resetKey}`} id={tool.id} title={t(`calc.tool.${tool.id}.title`)} kind={kind} />
      </div>
    </PageColumn>
  );
}

function ToolBody({ id, title, kind }: { id: string; title: string; kind: Kind }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const { isAuthenticated } = useAuth();
  const add = useAddGoal();
  const build = (save: SaveData | null) => {
    if (!isAuthenticated) {
      toast.show(t("calc.signInToSave"));
      navigate(loginPath(`/calculators/${id}`));
      return;
    }
    if (!save) {
      toast.show(t("calc.checkValues"), { tone: "error" });
      return;
    }
    add.mutate(
      { name: title, goalType: id, targetToday: save.targetToday, years: save.years, inflationPct: save.inflationPct, returnPct: save.returnPct },
      {
        onSuccess: () => {
          toast.show(t("calc.goalAdded", { title }));
          navigate("/investor/portfolio");
        },
        onError: () => toast.show(t("calc.saveFailed"), { tone: "error" }),
      },
    );
  };

  return (
    <>
      <p className="t-body-l t-muted">{t("calc.intro")}</p>
      <div className="pub-calc">
        <Inputs id={id} kind={kind}>
          {(view, save) => <Results view={view} isGoal={kind === "goal"} onBuild={() => build(save)} building={add.isPending} />}
        </Inputs>
      </div>
      <Disclaimer>{t("calc.disclaimer")}</Disclaimer>
    </>
  );
}
