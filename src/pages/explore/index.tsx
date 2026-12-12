import { Calculator, ChartColumn, ChartLine, Factory, Flag, Leaf, Megaphone, Search, ShieldCheck, TrendingUp, type LucideIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { ActionTile, ErrorState, EmptyState, FundCardSummary, LinkCard, PageColumn, PageHeader, SectionHeading, Skeleton } from "@/components/ui";
import { fundMeta } from "@/features/public/fund-meta";
import { EXPLORE_TOOL_SLUGS } from "@/features/public/catalog";
import { trpc } from "@/lib/trpc";
import "@/features/public/public.css";

const TOOL_ICONS: Record<string, LucideIcon> = {
  performance: ChartColumn,
  nfo: Megaphone,
  "return-analyzer": TrendingUp,
  "industry-analyzer": Factory,
  "debt-analyzer": ShieldCheck,
  "goal-planning": Flag,
  "tax-harvesting": Leaf,
};

function Featured() {
  const { t } = useTranslation();
  const q = trpc.mf.topList.useQuery({ slug: "top-equity", limit: 3 }, { retry: false });
  const items = q.data?.items ?? [];
  return (
    <section aria-labelledby="featured-title" className="pub-section">
      <SectionHeading id="featured-title" title={t("featured.title")} />
      {q.isLoading ? (
        <div className="pub-featured" aria-busy="true" aria-label={t("featured.loading")}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={100} radius="var(--radius-md)" />
          ))}
        </div>
      ) : q.error ? (
        <ErrorState title={t("featured.error")} onRetry={() => void q.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState title={t("featured.empty")} />
      ) : (
        <>
          <p className="t-body-s t-muted">{t("featured.noteGeneric")}</p>
          <ul className="pub-featured">
            {items.map((f) => {
              const m = fundMeta(f.name);
              return (
                <li key={f.code}>
                  <Link to={`/investor/funds/${f.code}`} className="ui-card pub-featured__card" aria-label={t("mf.fund.open", { name: f.name })}>
                    <FundCardSummary
                      name={f.name}
                      planLabel={t(m.plan === "direct" ? "fund.plan.direct" : "fund.plan.regular")}
                      optionLabel={m.option}
                      riskLabel="—"
                      cagr3y={f.returns?.r3y}
                      cagr5y={f.returns?.r5y}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

export default function ExploreHubPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = q.trim();
    if (text) navigate(`/investor/funds?q=${encodeURIComponent(text)}`);
  };
  return (
    <PageColumn max={1050}>
      <div className="pub-page">
        <PageHeader title={t("explore.title")} subtitle={t("explore.subtitle")} />
        <form role="search" onSubmit={submit} className="pub-search">
          <Search size={20} aria-hidden="true" />
          <input type="search" className="pub-search__input" aria-label={t("explore.searchHint")} placeholder={t("explore.searchHint")} value={q} onChange={(e) => setQ(e.target.value)} enterKeyHint="search" />
        </form>

        <section aria-labelledby="options-title" className="pub-section">
          <SectionHeading id="options-title" title={t("explore.optionsTitle")} />
          <div className="pub-tiles">
            <ActionTile compact title={t("explore.mutualFunds")} icon={ChartLine} to="/investor/funds?group=Equity" />
            <ActionTile compact title={t("explore.waysTitle")} icon={Search} to="/mutual-funds" />
            <ActionTile compact title={t("explore.calculators")} icon={Calculator} to="/calculators" />
          </div>
        </section>

        <section aria-labelledby="tools-title" className="pub-section">
          <SectionHeading id="tools-title" title={t("explore.toolsTitle")} subtitle={t("explore.toolsSubtitle")} />
          <ul className="pub-grid pub-grid--3">
            {EXPLORE_TOOL_SLUGS.map((slug) => (
              <li key={slug}>
                <LinkCard icon={TOOL_ICONS[slug]} title={t(`explore.tool.${slug}.title`)} subtitle={t(`explore.tool.${slug}.blurb`)} to={`/explore/${slug}`} />
              </li>
            ))}
          </ul>
        </section>

        <Featured />
      </div>
    </PageColumn>
  );
}
