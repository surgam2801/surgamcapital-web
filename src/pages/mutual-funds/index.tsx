import { CircleCheck, Layers, PieChart, Receipt, Repeat, Search, Sparkles, Zap, type LucideIcon, ArrowRight, Compass, ArrowLeftRight, FileText, UserRound, Globe } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Card, LinkCard, PageColumn, PillTab, SectionHeading } from "@/components/ui";
import { FundList } from "@/features/public/FundList";
import { GOAL_TOOLS, INVESTMENT_TOOLS } from "@/features/public/catalog";
import { iconFor } from "@/features/public/icons";
import { OFFERINGS, TOP_LISTS, WAYS_TO_INVEST } from "@/shared/mf/content";
import { trpc } from "@/lib/trpc";
import "@/features/public/public.css";

export const WAY_ICONS: Record<string, LucideIcon> = {
  "smart-combos": Layers,
  "asset-allocation": PieChart,
  sip: Repeat,
  elss: Receipt,
  instant: Zap,
  gold: Sparkles,
};

const OFFERING_ICONS: LucideIcon[] = [Compass, ArrowLeftRight, FileText, UserRound, Search, Globe];
const CATS = ["All", "Equity", "Debt", "Hybrid", "Index & ETF", "Solution", "Other"];

function FundFinder() {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const [cat, setCat] = useState("All");
  const q = useDeferredValue(text.trim());
  const res = trpc.mf.search.useQuery({ q: q || undefined, category: cat === "All" ? undefined : cat, limit: 12 }, { retry: false, placeholderData: (prev) => prev });
  return (
    <div className="pub-stack">
      <div className="pub-search">
        <Search size={20} aria-hidden="true" />
        <input type="search" className="pub-search__input" aria-label={t("mf.finder.search")} placeholder={t("mf.finder.placeholder")} value={text} onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="pub-chips-row" role="group" aria-label={t("mf.finder.categories")}>
        {CATS.map((c) => (
          <PillTab key={c} label={c === "All" ? t("mf.finder.all") : c} selected={cat === c} onClick={() => setCat(c)} />
        ))}
      </div>
      {res.data ? (
        <p className="t-body-s t-muted" aria-live="polite">
          {t("mf.finder.count", { total: res.data.total.toLocaleString("en-IN"), shown: res.data.items.length })}
        </p>
      ) : null}
      <FundList items={res.data?.items} loading={res.isLoading} error={!!res.error && !res.data} onRetry={() => void res.refetch()} emptyText={t("mf.finder.empty")} />
    </div>
  );
}

export default function MutualFundsPage() {
  const { t } = useTranslation();
  return (
    <div className="pub-page pub-page--wide">
      <section className="pub-hero pub-hero--single" aria-labelledby="mf-title">
        <div className="pub-hero__copy">
          <p className="pub-hero__eyebrow">{t("mf.hero.eyebrow")}</p>
          <h1 id="mf-title" className="pub-hero__title">
            {t("mf.hero.title")}
          </h1>
          <p className="pub-hero__sub">{t("mf.hero.subtitle")}</p>
          <div className="pub-hero__actions">
            <Button variant="hero" to="/register">
              {t("mf.hero.start")}
            </Button>
            <Button variant="heroOutline" to="/explore/performance">
              {t("mf.hero.compare")}
            </Button>
          </div>
        </div>
      </section>
      <PageColumn>
        <div className="pub-page">
          <section aria-labelledby="mf-ways" className="pub-section">
            <SectionHeading id="mf-ways" title={t("mf.ways.title")} subtitle={t("mf.ways.eyebrow")} />
            <ul className="pub-grid pub-grid--3">
              {WAYS_TO_INVEST.map((w) => (
                <li key={w.slug}>
                  <LinkCard icon={WAY_ICONS[w.slug] ?? Layers} title={w.title} subtitle={w.short} to={`/mutual-funds/${w.slug}`} />
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="mf-top" className="pub-section">
            <SectionHeading id="mf-top" title={t("mf.top.title")} subtitle={t("mf.top.subtitle")} />
            <ul className="pub-grid pub-grid--3">
              {TOP_LISTS.map((l) => (
                <li key={l.slug}>
                  <LinkCard icon={ArrowRight} title={l.title} subtitle={l.blurb} to={`/mutual-funds/top/${l.slug}`} />
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="mf-find" className="pub-section">
            <SectionHeading id="mf-find" title={t("mf.finder.title")} />
            <FundFinder />
          </section>

          <section aria-labelledby="mf-offer" className="pub-section">
            <SectionHeading id="mf-offer" title={t("mf.offer.title")} />
            <ul className="pub-grid pub-grid--3">
              {OFFERINGS.map((o, i) => {
                const Icon = OFFERING_ICONS[i] ?? CircleCheck;
                return (
                  <li key={o.title}>
                    <Card className="pub-infocard">
                      <h3 className="t-title-s pub-infocard__title">
                        <Icon size={22} aria-hidden="true" className="pub-accent" />
                        {o.title}
                      </h3>
                      <p className="t-body-m t-muted">{o.body}</p>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="mf-calc" className="pub-section">
            <SectionHeading id="mf-calc" title={t("mf.calc.title")} trailing={<Button variant="outlined" to="/calculators">{t("mf.calc.all")}</Button>} />
            <ul className="pub-grid pub-grid--3">
              {[...GOAL_TOOLS.slice(0, 2), ...INVESTMENT_TOOLS].map((tool) => (
                <li key={tool.id}>
                  <LinkCard icon={iconFor(tool.lucide)} title={t(`calc.tool.${tool.id}.title`)} subtitle={t(`calc.tool.${tool.id}.description`)} to={`/calculators/${tool.id}`} />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </PageColumn>
    </div>
  );
}
