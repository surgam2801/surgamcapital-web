import { Bookmark, BookmarkCheck, CircleCheck, CirclePlus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { FundCardSummary } from "@/components/ui";
import { formatInr } from "@/lib/format";
import { riskText, type SchemeRow } from "../schemes";

/** Labels for the plan/option/risk line shared by cards and the detail page. */
export function useSchemeLabels() {
  const { t } = useTranslation();
  return {
    plan: (r: Pick<SchemeRow, "plan">) => (r.plan === "Regular" ? t("fund.plan.regular") : r.plan === "Direct" ? t("fund.plan.direct") : t("common.noValue")),
    option: (r: Pick<SchemeRow, "option">) => (r.option === "IDCW" ? t("funds.idcw") : r.option === "Growth" ? t("funds.growth") : t("common.noValue")),
    risk: (r: Pick<SchemeRow, "risk">) => (r.risk ? t("fund.riskSuffix", { risk: riskText(r.risk) }) : t("fund.riskUnavailable")),
  };
}

type Props = {
  row: SchemeRow;
  inCompare: boolean;
  watched: boolean;
  onToggleCompare: () => void;
  onToggleWatch: () => void;
};

/** One scheme in a list: the card links to the detail page, the two toggles sit beside it (not inside the link). */
export function SchemeCard({ row, inCompare, watched, onToggleCompare, onToggleWatch }: Props) {
  const { t } = useTranslation();
  const l = useSchemeLabels();
  return (
    <li className="inv-scheme">
      <Link to={`/investor/funds/${row.code}`} className="inv-scheme__link" aria-label={row.name}>
        {row.sample ? <span className="inv-scheme__demo">{t("funds.demoTag")}</span> : null}
        <FundCardSummary name={row.name} planLabel={l.plan(row)} optionLabel={l.option(row)} riskLabel={l.risk(row)} cagr3y={row.r3y} cagr5y={row.r5y} expense={row.expense} minSip={row.minSip != null ? formatInr(row.minSip) : undefined} />
      </Link>
      <div className="inv-scheme__actions">
        <button type="button" className="inv-iconbtn" onClick={onToggleCompare} aria-pressed={inCompare} aria-label={inCompare ? t("funds.removeFromComparison") : t("funds.compare")} title={inCompare ? t("funds.removeFromComparison") : t("funds.compare")}>
          {inCompare ? <CircleCheck size={20} aria-hidden="true" color="var(--color-blue)" /> : <CirclePlus size={20} aria-hidden="true" />}
        </button>
        <button type="button" className="inv-iconbtn" onClick={onToggleWatch} aria-pressed={watched} aria-label={watched ? t("fund.removeFromWatchlist") : t("funds.addToWatchlist")} title={watched ? t("fund.removeFromWatchlist") : t("funds.addToWatchlist")}>
          {watched ? <BookmarkCheck size={20} aria-hidden="true" color="var(--color-blue)" /> : <Bookmark size={20} aria-hidden="true" />}
        </button>
      </div>
    </li>
  );
}
