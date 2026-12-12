import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Button, Card, EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { formatInr, formatNav } from "@/lib/format";
import { friendlyError } from "@/lib/mf/errors";
import { Page, ScreenBar } from "@/features/investor/components/Sections";
import { useSchemeLabels } from "@/features/investor/components/SchemeCard";
import { useSchemes } from "@/features/investor/hooks";
import { clearCompare, removeCompare, useCompareCodes } from "@/features/investor/repos/compare";
import { riskText, type SchemeRow } from "@/features/investor/schemes";

const dash = (s: string | null | undefined, na: string) => (s ? s : na);
const pct = (v: number | null, d: number, na: string) => (v == null ? na : `${v.toFixed(d)}%`);

export default function ComparePage() {
  const { t } = useTranslation();
  const labels = useSchemeLabels();
  const codes = useCompareCodes();
  const results = useSchemes(codes);
  const na = t("compare.unavailable");

  const rows: SchemeRow[] = results.flatMap((r) => (r.data ? [r.data] : []));
  const loading = results.some((r) => r.isPending);
  const failed = results.find((r) => r.isError);
  const mock = rows.some((r) => r.demoMetrics);
  const mixed = new Set(rows.map((r) => `${r.option}`)).size > 1 || new Set(rows.map((r) => r.subCategory)).size > 1;

  const lines: { label: string; value: (r: SchemeRow) => string }[] = [
    { label: t("compare.amc"), value: (r) => r.amc },
    { label: t("compare.category"), value: (r) => dash(r.subCategory, na) },
    { label: t("compare.planOption"), value: (r) => (r.plan && r.option ? `${labels.plan(r)} / ${labels.option(r)}` : na) },
    { label: t("compare.riskometer"), value: (r) => dash(riskText(r.risk), na) },
    { label: t("compare.latestNav"), value: (r) => (r.nav != null ? formatNav(r.nav) : na) },
    { label: t("compare.navDate"), value: (r) => dash(r.navDate, na) },
    { label: t("compare.expenseRatio"), value: (r) => pct(r.expense, 3, na) },
    { label: t("compare.benchmark"), value: () => na },
    { label: t("compare.periodReturn", { period: "1Y" }), value: (r) => pct(r.r1y, 2, na) },
    { label: t("compare.periodReturn", { period: "3Y" }), value: (r) => pct(r.r3y, 2, na) },
    { label: t("compare.periodReturn", { period: "5Y" }), value: (r) => pct(r.r5y, 2, na) },
    { label: t("compare.periodReturn", { period: "10Y" }), value: () => na },
    { label: t("fund.minimumSip"), value: (r) => (r.minSip != null ? formatInr(r.minSip) : na) },
  ];

  return (
    <Page width={1120}>
      <ScreenBar
        title={t("compare.title")}
        fallback="/investor/funds"
        actions={codes.length ? <Button variant="text" onClick={clearCompare}>{t("compare.clear")}</Button> : undefined}
      />
      <div className="inv-gap-md">
        {codes.length === 0 ? (
          <EmptyState title={t("compare.empty")} action={<Button to="/investor/funds">{t("compare.explore")}</Button>} />
        ) : loading ? (
          <div aria-busy="true"><Skeleton height={320} radius={16} /></div>
        ) : failed ? (
          <ErrorState title={t("compare.error", { error: friendlyError(failed.error) })} onRetry={() => results.forEach((r) => void r.refetch())} />
        ) : (
          <>
            {mock ? <p className="inv-callout inv-callout--warn t-body-m" role="note">{t("compare.sampleWarning")}</p> : null}
            {mixed ? <p className="inv-callout t-body-m inv-gap-xs" role="note">{t("compare.mixedWarning")}</p> : null}
            <Card className="inv-tablecard inv-gap-sm">
              <div className="inv-tablewrap" tabIndex={0} role="region" aria-label={t("compare.title")}>
                <table className="inv-table">
                  <caption className="visually-hidden">{t("compare.title")}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{t("compare.characteristic")}</th>
                      {rows.map((r) => (
                        <th scope="col" key={r.code}>
                          <span className="inv-table__name">{r.name}</span>
                          <button type="button" className="inv-link inv-table__remove" onClick={() => removeCompare(r.code)}>{t("compare.remove")}</button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lines.map((l) => (
                      <tr key={l.label}>
                        <th scope="row">{l.label}</th>
                        {rows.map((r) => <td key={r.code} className="t-num">{l.value(r)}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <p className="t-body-s t-muted inv-gap-sm">{mock ? t("compare.footMock") : t("compare.footReal")}</p>
            <div className="inv-wrap inv-gap-xs">
              {rows.map((r) => (
                <Link key={r.code} to={`/investor/funds/${r.code}`} className="inv-link">{t("compare.view", { name: r.name })}</Link>
              ))}
            </div>
          </>
        )}
      </div>
    </Page>
  );
}
