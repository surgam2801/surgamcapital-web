import { ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { EmptyState, ErrorState, GainText, Skeleton, StatusBadge } from "@/components/ui";
import { formatNav } from "@/lib/format";
import type { SchemeWithReturns } from "@/shared/mf/types";

function Ret({ label, value }: { label: string; value: number | null | undefined }) {
  return (
    <div className="pub-fund__ret">
      <dt className="t-label-s t-muted">{label}</dt>
      <dd className="t-label-l">
        <GainText value={value} digits={1} />
      </dd>
    </div>
  );
}

/** One fund. `linked={false}` shows it without a link, for sample funds that have no detail page. */
export function FundRow({ fund, rank, linked = true }: { fund: SchemeWithReturns; rank?: number; linked?: boolean }) {
  const { t } = useTranslation();
  const r = fund.returns;
  const body = (
    <>
      <span className="pub-fund__lead" aria-hidden="true">
        {rank ?? fund.amc.slice(0, 1)}
      </span>
      <span className="pub-fund__main">
        <span className="t-title-s pub-fund__name">{fund.name}</span>
        <span className="pub-fund__meta">
          <StatusBadge tone="neutral" label={fund.subCategory} />
          <span className="t-label-s t-muted">{fund.amc}</span>
        </span>
      </span>
      <dl className="pub-fund__rets t-num">
        <div className="pub-fund__ret">
          <dt className="t-label-s t-muted">{t("mf.fund.nav")}</dt>
          <dd className="t-label-l">{formatNav(fund.nav)}</dd>
        </div>
        {r !== undefined ? (
          <>
            <Ret label={t("mf.fund.r1y")} value={r?.r1y} />
            <Ret label={t("mf.fund.r3y")} value={r?.r3y} />
            <Ret label={t("mf.fund.r5y")} value={r?.r5y} />
          </>
        ) : null}
      </dl>
      {linked ? <ChevronRight size={18} aria-hidden="true" className="pub-fund__chev" /> : null}
    </>
  );
  return (
    <li>
      {linked ? (
        <Link to={`/investor/funds/${fund.code}`} className="ui-card pub-fund" aria-label={t("mf.fund.open", { name: fund.name })}>
          {body}
        </Link>
      ) : (
        <div className="ui-card pub-fund pub-fund--static">{body}</div>
      )}
    </li>
  );
}

/** Fund rows with loading, error (retry) and empty states. */
export function FundList({ items, loading, error, onRetry, ranked, emptyText }: { items?: SchemeWithReturns[]; loading?: boolean; error?: boolean; onRetry?: () => void; ranked?: boolean; emptyText?: string }) {
  const { t } = useTranslation();
  if (loading)
    return (
      <div className="pub-stack" aria-busy="true" aria-label={t("common.loading")}>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} height={76} radius="var(--radius-lg)" />
        ))}
      </div>
    );
  if (error) return <ErrorState title={t("mf.list.errorTitle")} description={t("mf.list.errorBody")} onRetry={onRetry} />;
  if (!items || items.length === 0) return <EmptyState title={emptyText ?? t("mf.list.empty")} />;
  return (
    <ul className="pub-stack pub-list">
      {items.map((f, i) => (
        <FundRow key={f.code} fund={f} rank={ranked ? i + 1 : undefined} />
      ))}
    </ul>
  );
}

