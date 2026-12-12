import { ArrowRight, Calculator } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Card, Disclaimer, PageColumn, SectionHeading, Skeleton, SpotlightPanel } from "@/components/ui";
import { GOAL_TOOLS, INVESTMENT_TOOLS, type CalculatorTool } from "@/features/public/catalog";
import { Glyph } from "@/features/public/icons";
import { goalProjection } from "@/features/public/projection";
import { useAuth } from "@/lib/auth";
import { formatInr, formatInrShort } from "@/lib/format";
import { trpc } from "@/lib/trpc";
import "@/features/public/public.css";

function Tile({ tool }: { tool: CalculatorTool }) {
  const { t } = useTranslation();
  return (
    <li>
      <Link to={`/calculators/${tool.id}`} className="ui-card pub-calctile">
        <span className="pub-calctile__icon" aria-hidden="true">
          <Glyph name={tool.lucide} />
        </span>
        <span className="pub-calctile__text">
          <span className="t-label-l pub-calctile__title">{t(`calc.tool.${tool.id}.title`)}</span>
          <span className="t-body-s t-muted pub-calctile__desc">{t(`calc.tool.${tool.id}.description`)}</span>
          <span className="t-label-m pub-calctile__cta">
            {t("goals.calculate")} <ArrowRight size={16} aria-hidden="true" />
          </span>
        </span>
      </Link>
    </li>
  );
}

function YourGoals() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const q = trpc.goals.list.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  if (!isAuthenticated) return null;
  const goals = q.data ?? [];
  if (q.isLoading) return <Skeleton height={96} radius="var(--radius-lg)" />;
  if (q.error || goals.length === 0) return null;
  return (
    <section aria-labelledby="your-goals" className="pub-section">
      <SectionHeading id="your-goals" title={t("yourGoals")} />
      <ul className="pub-carousel pub-carousel--goals" aria-labelledby="your-goals">
        {goals.map((g) => {
          const p = goalProjection(g.targetToday, g.years, Math.min(g.returnPct, 100), g.inflationPct);
          return (
            <li key={g.id}>
              <Card className="pub-goalcard">
                <Link to="/investor/portfolio" className="t-title-s pub-clamp1">
                  {g.name}
                </Link>
                <p className="t-body-s t-muted">{t("goals.goalMeta", { years: g.years, target: formatInrShort(p.futureCost) })}</p>
                <p className="t-label-l pub-accent t-num">{t("goals.goalSip", { amount: formatInr(p.monthlySip) })}</p>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function CalculatorsPage() {
  const { t } = useTranslation();
  return (
    <PageColumn>
      <div className="pub-page">
        <h1 className="pub-visually-hidden">{t("goals.appBar")}</h1>
        <SpotlightPanel compact eyebrow={t("goals.eyebrow")} title={t("goals.title")} description={t("goals.description")} icon={Calculator} />
        <YourGoals />
        <section aria-labelledby="goal-planning" className="pub-section">
          <SectionHeading id="goal-planning" title={t("goals.planningTitle")} subtitle={t("goals.planningSubtitle")} />
          <ul className="pub-grid pub-grid--3">
            {GOAL_TOOLS.map((tool) => (
              <Tile key={tool.id} tool={tool} />
            ))}
          </ul>
        </section>
        <section aria-labelledby="inv-calcs" className="pub-section">
          <SectionHeading id="inv-calcs" title={t("goals.calculatorsTitle")} />
          <ul className="pub-grid pub-grid--3">
            {INVESTMENT_TOOLS.map((tool) => (
              <Tile key={tool.id} tool={tool} />
            ))}
          </ul>
        </section>
        <Disclaimer>{t("goals.disclaimer")}</Disclaimer>
      </div>
    </PageColumn>
  );
}
