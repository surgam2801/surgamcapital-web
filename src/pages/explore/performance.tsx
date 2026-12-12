import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ErrorState, PillTab, Select, Skeleton } from "@/components/ui";
import { FundList } from "@/features/public/FundList";
import { ToolPage } from "@/features/public/ToolPage";
import { trpc } from "@/lib/trpc";

const SORTS = ["r1y", "r3y", "r5y"] as const;

export default function PerformancePage() {
  const { t } = useTranslation();
  const cats = trpc.mf.categories.useQuery(undefined, { retry: false });
  const [group, setGroup] = useState("Equity");
  const [sub, setSub] = useState<string | null>(null);
  const [sort, setSort] = useState<(typeof SORTS)[number]>("r3y");

  const groups = useMemo(() => [...new Set((cats.data ?? []).map((x) => x.category))], [cats.data]);
  const subs = useMemo(() => (cats.data ?? []).filter((x) => x.category === group), [cats.data, group]);
  const activeSub = sub ?? subs[0]?.subCategory ?? null;
  const perf = trpc.mf.performance.useQuery({ subCategory: activeSub ?? "" }, { enabled: !!activeSub, retry: false });
  const rows = useMemo(() => [...(perf.data ?? [])].sort((a, b) => (b.returns?.[sort] ?? -999) - (a.returns?.[sort] ?? -999)), [perf.data, sort]);

  return (
    <ToolPage title={t("explore.tool.performance.title")} subtitle={t("explore.performance.subtitle")}>
      {cats.isLoading ? (
        <Skeleton height={56} radius="var(--radius-md)" />
      ) : cats.error ? (
        <ErrorState title={t("mf.list.errorTitle")} description={t("mf.list.errorBody")} onRetry={() => void cats.refetch()} />
      ) : (
        <div className="pub-stack">
          <div className="pub-form-row">
            <Select
              label={t("explore.performance.fundType")}
              value={group}
              onChange={(e) => {
                setGroup(e.target.value);
                setSub(null);
              }}
            >
              {groups.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </Select>
            <Select label={t("explore.performance.category")} value={activeSub ?? ""} onChange={(e) => setSub(e.target.value)}>
              {subs.map((x) => (
                <option key={x.subCategory} value={x.subCategory}>
                  {t("explore.performance.categoryOption", { name: x.subCategory, count: x.count })}
                </option>
              ))}
            </Select>
          </div>
          <div className="pub-chips-row" role="group" aria-label={t("explore.performance.sortBy")}>
            <span className="t-label-l">{t("explore.performance.sortBy")}</span>
            {SORTS.map((k) => (
              <PillTab key={k} label={t(`mf.period.${k}Label`)} selected={sort === k} onClick={() => setSort(k)} />
            ))}
          </div>
          {perf.isLoading ? <p className="t-body-s t-muted">{t("explore.performance.working")}</p> : null}
          <FundList ranked items={rows} loading={perf.isLoading} error={!!perf.error} onRetry={() => void perf.refetch()} />
          <p className="t-body-s t-muted">{t("mf.returnsNote")}</p>
        </div>
      )}
    </ToolPage>
  );
}
