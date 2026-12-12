import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Card, Disclaimer, EmptyState, IconButton, Input } from "@/components/ui";
import { Stat, ToolPage } from "@/features/public/ToolPage";
import { formatINR, LTCG_EXEMPTION, LTCG_RATE_PCT, planHarvest, type HarvestHolding } from "@/shared/mf/calc";

const blank = (): HarvestHolding => ({ name: "", units: 100, avgCost: 50, nav: 80, heldMonths: 18 });
const num = (v: string) => (Number.isFinite(Number(v)) && v !== "" ? Math.max(0, Number(v)) : 0);

export default function TaxHarvestingPage() {
  const { t } = useTranslation();
  const [holdings, setHoldings] = useState<HarvestHolding[]>([
    { name: "Equity fund A", units: 2000, avgCost: 40, nav: 95, heldMonths: 30 },
    { name: "Equity fund B", units: 1500, avgCost: 60, nav: 82, heldMonths: 20 },
  ]);
  const [booked, setBooked] = useState(0);
  const plan = planHarvest(holdings, booked);
  const update = (i: number, patch: Partial<HarvestHolding>) => setHoldings((h) => h.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <ToolPage title={t("explore.tool.tax-harvesting.title")} subtitle={t("explore.tax.subtitle", { limit: formatINR(LTCG_EXEMPTION) })}>
      <div className="pub-split pub-split--wide-left">
        <div className="pub-stack">
          <Card className="pub-pad">
            <Input label={t("explore.tax.booked")} type="number" inputMode="numeric" min={0} step={5000} value={booked} onChange={(e) => setBooked(num(e.target.value))} />
          </Card>
          {holdings.map((h, i) => (
            <Card key={i} className="pub-pad pub-stack">
              <div className="pub-goal__head">
                <h2 className="t-title-s">{t("explore.tax.holding", { n: i + 1 })}</h2>
                <IconButton icon={Trash2} label={t("explore.tax.remove", { n: i + 1 })} onClick={() => setHoldings((x) => x.filter((_, j) => j !== i))} />
              </div>
              <Input label={t("explore.tax.fundName")} value={h.name} onChange={(e) => update(i, { name: e.target.value })} />
              <div className="pub-form-row pub-form-row--4">
                <Input label={t("explore.tax.units")} type="number" inputMode="decimal" min={0} value={h.units} onChange={(e) => update(i, { units: num(e.target.value) })} />
                <Input label={t("explore.tax.months")} type="number" inputMode="numeric" min={0} max={600} value={h.heldMonths} onChange={(e) => update(i, { heldMonths: Math.round(num(e.target.value)) })} />
                <Input label={t("explore.tax.avgCost")} type="number" inputMode="decimal" min={0} value={h.avgCost} onChange={(e) => update(i, { avgCost: num(e.target.value) })} />
                <Input label={t("explore.tax.nav")} type="number" inputMode="decimal" min={0} value={h.nav} onChange={(e) => update(i, { nav: num(e.target.value) })} />
              </div>
            </Card>
          ))}
          <Button variant="outlined" icon={Plus} onClick={() => setHoldings((x) => [...x, blank()])}>
            {t("explore.tax.add")}
          </Button>
        </div>
        <Card className="pub-pad pub-stack" aria-live="polite">
          <h2 className="t-title-l">{t("explore.tax.suggestion")}</h2>
          <dl className="pub-stats">
            <Stat label={t("explore.tax.gainsToBook")} value={formatINR(plan.harvested)} tone="pos" />
            <Stat label={t("explore.tax.taxSaved")} value={formatINR(plan.taxSaved)} tone="pos" />
          </dl>
          {plan.suggestions.length === 0 ? (
            <EmptyState title={t("explore.tax.emptyTitle")} description={t("explore.tax.emptyBody")} />
          ) : (
            <ul className="pub-stack">
              {plan.suggestions.map((sg, i) => (
                <li key={i} className="pub-goal">
                  <h3 className="t-title-s">{sg.name || t("explore.tax.unnamed")}</h3>
                  <p className="t-body-m">{t("explore.tax.redeem", { units: sg.units.toFixed(3), value: formatINR(sg.redeemValue) })}</p>
                  <p className="t-body-s t-muted">{t("explore.tax.books", { gain: formatINR(sg.gainBooked) })}</p>
                </li>
              ))}
            </ul>
          )}
          <Disclaimer>{t("explore.tax.note", { rate: LTCG_RATE_PCT, limit: formatINR(LTCG_EXEMPTION) })}</Disclaimer>
        </Card>
      </div>
    </ToolPage>
  );
}
