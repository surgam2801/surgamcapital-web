import { ArrowLeft, ArrowRight, ArrowUpDown, Bookmark, ChartColumn, ChartPie, ChartSpline, CircleDollarSign, FlaskConical, Globe, Landmark, Layers, LayoutGrid, Lock, PiggyBank, Scale, Scroll, Search, SearchX, Sprout, TrendingUp, X, type LucideIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ActionTile, Button, Chip, EmptyState, ErrorState, IconButton, PillTab, SectionHeading, Select, Sheet, Skeleton, SourceNote, useToast } from "@/components/ui";
import { friendlyError } from "@/lib/mf/errors";
import { DemoNote, Page, SakhiFab, ScreenBar } from "@/features/investor/components/Sections";
import { SchemeCard } from "@/features/investor/components/SchemeCard";
import { FUND_SAMPLE_MODE } from "@/features/investor/config";
import { useSchemeList } from "@/features/investor/hooks";
import { addCompare, removeCompare, useCompareCodes } from "@/features/investor/repos/compare";
import { isWatched, toggleWatchlist, useWatchlist } from "@/features/investor/repos/watchlist";
import { COMING_SOON_GROUPS, GROUPS, SUBCATEGORIES, groupOfSub, type SchemeRow } from "@/features/investor/schemes";

const ICONS: Record<string, LucideIcon> = {
  Equity: TrendingUp,
  "Large Cap": TrendingUp,
  "Mid Cap": ChartColumn,
  "Small Cap": Sprout,
  "Multi Cap": LayoutGrid,
  "Flexi Cap": Layers,
  "Large & Mid Cap": Scale,
  Debt: Landmark,
  Hybrid: ChartPie,
  SIF: ChartSpline,
  Other: LayoutGrid,
  "Other Equity": LayoutGrid,
  ELSS: PiggyBank,
  Index: Lock,
  Gold: CircleDollarSign,
  International: Globe,
};

type SortKey = "nameAsc" | "nameDesc" | "navDate";
const SORTS: SortKey[] = ["nameAsc", "nameDesc", "navDate"];
const SORT_KEY: Record<SortKey, string> = { nameAsc: "funds.sortNameAsc", nameDesc: "funds.sortNameDesc", navDate: "funds.sortNavDate" };
const PAGE_SIZE = 20;

function sortRows(rows: SchemeRow[], sort: SortKey) {
  const out = [...rows];
  if (sort === "nameDesc") out.sort((a, b) => b.name.localeCompare(a.name));
  else if (sort === "navDate") out.sort((a, b) => (b.navDate ?? "").localeCompare(a.navDate ?? "") || a.name.localeCompare(b.name));
  else out.sort((a, b) => a.name.localeCompare(b.name));
  return out;
}

export default function FundsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const group = params.get("group");
  const sub = params.get("sub");
  const q = params.get("q") ?? "";
  const amcs = useMemo(() => (params.get("amc") ? (params.get("amc") as string).split("|") : []), [params]);
  const plan = params.get("plan");
  const option = params.get("option");
  const sort = (SORTS as string[]).includes(params.get("sort") ?? "") ? (params.get("sort") as SortKey) : "nameAsc";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const activeGroup = group ?? (sub ? groupOfSub(sub) : null);

  const patch = (changes: Record<string, string | null>, replace = false) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (!("page" in changes)) next.delete("page");
    setParams(next, { replace });
  };

  // Search box: debounce 350ms into the URL; typing starts a search across all schemes.
  const [text, setText] = useState(q);
  const [prevQ, setPrevQ] = useState(q);
  if (q !== prevQ) {
    setPrevQ(q);
    setText(q);
  }
  useEffect(() => {
    if (text.trim() === q.trim()) return;
    const id = window.setTimeout(() => patch({ q: text.trim() || null, sub: text.trim() ? null : sub }, true), 350);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const searching = q.trim().length > 0;
  const resultsView = !!sub || searching;
  const list = useSchemeList({ sub, q });
  const compare = useCompareCodes();
  const watchlist = useWatchlist();
  const [amcOpen, setAmcOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const title = searching ? t("funds.titleSearch") : sub ? sub : group ? (group === "Other" ? t("funds.titleOther") : t("funds.titleGroup", { group })) : t("funds.titleAll");

  function back() {
    if (sub) patch({ sub: null, q: null });
    else if (group) patch({ group: null });
    else if (window.history.length > 1) navigate(-1);
    else navigate("/explore");
  }

  const rows = useMemo(() => list.data?.rows ?? [], [list.data]);
  const allAmcs = useMemo(() => [...new Set(rows.map((r) => r.amc))].sort(), [rows]);
  const filtered = useMemo(() => {
    const f = rows.filter((r) => (!amcs.length || amcs.includes(r.amc)) && (!plan || r.plan === plan) && (!option || r.option === option));
    return sortRows(f, sort);
  }, [rows, amcs, plan, option, sort]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const shown = filtered.slice((Math.min(page, pages) - 1) * PAGE_SIZE, Math.min(page, pages) * PAGE_SIZE);
  const filterCount = (plan ? 1 : 0) + (option ? 1 : 0);

  function toggleCompare(code: string) {
    if (compare.includes(code)) removeCompare(code);
    else if (!addCompare(code)) toast.show(t("funds.compareMax"));
  }
  function toggleWatch(row: SchemeRow) {
    toast.show(toggleWatchlist(row) ? t("funds.addedToWatchlist") : t("fund.removedToast"));
  }

  const actions = (
    <>
      {sub ? (
        <>
          <IconButton icon={Bookmark} label={t("funds.watchlist")} onClick={() => navigate("/investor/watchlist")} />
          <span className="inv-badged">
            <IconButton icon={Scale} label={t("funds.compareSchemes")} onClick={() => navigate("/investor/compare")} disabled={!compare.length} />
            {compare.length ? <span className="inv-badged__n" aria-hidden="true">{compare.length}</span> : null}
          </span>
        </>
      ) : null}
    </>
  );

  const tabs = sub && activeGroup && SUBCATEGORIES[activeGroup] ? SUBCATEGORIES[activeGroup] : null;

  return (
    <Page width={1050}>
      <ScreenBar title={title} onBack={back} backLabel={t("funds.back")} actions={actions} />
      <div className="inv-gap-sm">
        {FUND_SAMPLE_MODE ? <SourceNote compact source={t("funds.sourceNoteSource")} caption={t("funds.sourceNoteCaption")} /> : <DemoNote compact>{t("demo.fundMetrics")}</DemoNote>}
      </div>

      <form className="inv-search inv-gap-sm" role="search" onSubmit={(e) => e.preventDefault()}>
        <Search size={20} aria-hidden="true" className="inv-search__icon" />
        <input type="search" className="inv-search__input" aria-label={t("funds.searchHint")} placeholder={t("funds.searchHint")} value={text} onChange={(e) => setText(e.target.value)} enterKeyHint="search" autoComplete="off" />
        {text ? (
          <button type="button" className="inv-iconbtn" aria-label={t("funds.clear")} onClick={() => { setText(""); patch({ q: null }); }}>
            <X size={18} aria-hidden="true" />
          </button>
        ) : null}
      </form>

      <div className="inv-pills inv-gap-sm" role="group" aria-label={t("funds.titleAll")}>
        {tabs
          ? tabs.map((s) => <PillTab key={s} label={s} selected={s === sub} onClick={() => patch({ sub: s, q: null })} />)
          : activeGroup
            ? GROUPS.map((g) => <PillTab key={g} label={g} selected={g === activeGroup} onClick={() => patch({ group: g, sub: null, q: null })} />)
            : <PillTab label={t("funds.titleAll")} selected onClick={() => patch({ group: null })} />}
      </div>

      {!resultsView ? (
        <section className="inv-gap-md" aria-labelledby="funds-browse">
          <SectionHeading id="funds-browse" title={group ? t("funds.groupCategories", { group }) : t("funds.browseTitle")} />
          {group && COMING_SOON_GROUPS.includes(group) ? (
            <p className="inv-callout t-body-s t-muted inv-gap-sm">{t("funds.groupComingSoon", { group })}</p>
          ) : (
            <div className="inv-tiles inv-gap-sm">
              {(group ? (SUBCATEGORIES[group] ?? []) : [...GROUPS]).map((name) => {
                const soon = !group && COMING_SOON_GROUPS.includes(name);
                const onClick = soon ? undefined : group ? () => patch({ sub: name, q: null }) : () => patch({ group: name });
                return <ActionTile key={name} compact title={name} icon={ICONS[name] ?? Layers} status={soon ? t("funds.comingSoon") : undefined} onClick={onClick} />;
              })}
            </div>
          )}
          <p className="t-body-s t-muted inv-gap-md">
            <Link to="/explore" className="inv-link">{t("funds.moreTools")}</Link>
          </p>
        </section>
      ) : (
        <section className="inv-gap-sm" aria-live="polite">
          <div className="inv-filterbar" role="group" aria-label={t("funds.filters")}>
            <Chip label={amcs.length ? t("funds.amcsCount", { count: amcs.length }) : t("funds.allAmcs")} selected={amcs.length > 0} onClick={() => setAmcOpen(true)} />
            <Chip label={filterCount ? t("funds.filtersCount", { count: filterCount }) : t("funds.filters")} selected={filterCount > 0} onClick={() => setFilterOpen(true)} />
            <label className="inv-sort">
              <ArrowUpDown size={16} aria-hidden="true" />
              <span className="visually-hidden">{t("funds.sort")}</span>
              <select value={sort} onChange={(e) => patch({ sort: e.target.value === "nameAsc" ? null : e.target.value })}>
                {SORTS.map((s) => <option key={s} value={s}>{t(SORT_KEY[s])}</option>)}
              </select>
            </label>
          </div>
          {amcs.length || plan || option ? (
            <div className="inv-filterbar inv-gap-xs">
              {amcs.length ? <Chip selected label={t("funds.amcsCount", { count: amcs.length })} onRemove={() => patch({ amc: null })} removeLabel={t("funds.clear")} /> : null}
              {plan ? <Chip selected label={t("funds.chipPlan", { plan: plan.toUpperCase() })} onRemove={() => patch({ plan: null })} removeLabel={t("funds.clear")} /> : null}
              {option ? <Chip selected label={option === "IDCW" ? t("funds.idcw") : t("funds.growth")} onRemove={() => patch({ option: null })} removeLabel={t("funds.clear")} /> : null}
            </div>
          ) : null}

          {compare.length ? (
            <div className="inv-banner inv-gap-xs" role="status">
              <span className="t-body-m">{t("funds.compareBanner", { count: compare.length })}</span>
              <Button variant="text" to="/investor/compare">{t("funds.compare")}</Button>
            </div>
          ) : null}

          <div className="inv-gap-xs">
            {list.isPending ? (
              <ul className="inv-list" aria-busy="true" aria-label={t("common.loading")}>
                {Array.from({ length: 5 }, (_, i) => <li key={i}><Skeleton height={92} radius={16} /></li>)}
              </ul>
            ) : list.isError ? (
              <ErrorState title={t("funds.errorLoad")} description={friendlyError(list.error)} onRetry={() => void list.refetch()} />
            ) : filtered.length === 0 ? (
              <EmptyState icon={SearchX} title={t("funds.empty")} action={filterCount || amcs.length ? <Button variant="outlined" onClick={() => patch({ amc: null, plan: null, option: null })}>{t("funds.clearFilters")}</Button> : undefined} />
            ) : (
              <>
                <ul className="inv-list">
                  {shown.map((r) => (
                    <SchemeCard key={r.code} row={r} inCompare={compare.includes(r.code)} watched={isWatched(watchlist, r.code)} onToggleCompare={() => toggleCompare(r.code)} onToggleWatch={() => toggleWatch(r)} />
                  ))}
                </ul>
                <div className="inv-pager">
                  <span className="t-body-m t-muted">{t("funds.count", { count: filtered.length })}</span>
                  <span className="inv-pager__nav">
                    <IconButton icon={ArrowLeft} label={t("funds.prevPage")} disabled={page <= 1} onClick={() => patch({ page: String(page - 1) })} />
                    <IconButton icon={ArrowRight} label={t("funds.nextPage")} disabled={page >= pages} onClick={() => patch({ page: String(page + 1) })} />
                  </span>
                </div>
                {FUND_SAMPLE_MODE ? (
                  <p className="inv-callout t-body-s inv-gap-xs"><FlaskConical size={16} aria-hidden="true" /> {t("funds.demoBanner")}</p>
                ) : null}
              </>
            )}
          </div>
        </section>
      )}

      <AmcSheet key={`amc-${amcOpen}`} open={amcOpen} onClose={() => setAmcOpen(false)} all={allAmcs} selected={amcs} onApply={(v) => { patch({ amc: v.length ? v.join("|") : null }); setAmcOpen(false); }} />
      <FilterSheet key={`flt-${filterOpen}`} open={filterOpen} onClose={() => setFilterOpen(false)} plan={plan} option={option} onApply={(p, o) => { patch({ plan: p, option: o }); setFilterOpen(false); }} />
      <SakhiFab />
    </Page>
  );
}

function AmcSheet({ open, onClose, all, selected, onApply }: { open: boolean; onClose: () => void; all: string[]; selected: string[]; onApply: (v: string[]) => void }) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<string[]>(selected);
  const label = draft.length === 0 ? t("funds.showAllAmcs") : draft.length === 1 ? t("funds.applyOneAmc") : t("funds.applyAmcs", { count: draft.length });
  return (
    <Sheet open={open} onClose={onClose} title={t("funds.amcSheetTitle")} footer={<Button block onClick={() => onApply(draft)}>{label}</Button>}>
      <div className="inv-right">
        <Button variant="text" onClick={() => setDraft([])} disabled={!draft.length}>{t("funds.clear")}</Button>
      </div>
      {all.length === 0 ? <p className="t-body-m t-muted">{t("funds.empty")}</p> : (
        <ul className="inv-checklist">
          {all.map((a) => (
            <li key={a}>
              <label className="inv-check">
                <input type="checkbox" checked={draft.includes(a)} onChange={(e) => setDraft(e.target.checked ? [...draft, a] : draft.filter((x) => x !== a))} />
                <span className="t-body-m">{a}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}

function FilterSheet({ open, onClose, plan, option, onApply }: { open: boolean; onClose: () => void; plan: string | null; option: string | null; onApply: (p: string | null, o: string | null) => void }) {
  const { t } = useTranslation();
  const [p, setP] = useState(plan ?? "");
  const [o, setO] = useState(option ?? "");
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t("funds.filterTitle")}
      footer={
        <div className="inv-row">
          <Button variant="outlined" block onClick={() => { setP(""); setO(""); onApply(null, null); }}>{t("funds.clearFilters")}</Button>
          <Button variant="filled" block onClick={() => onApply(p || null, o || null)}>{t("funds.applyFilters")}</Button>
        </div>
      }
    >
      <p className="t-body-m t-muted"><Scroll size={14} aria-hidden="true" /> {t("funds.sampleNoRisk")}</p>
      <div className="inv-form inv-gap-sm">
        <Select label={t("funds.plan")} value={p} onChange={(e) => setP(e.target.value)}>
          <option value="">{t("funds.anyPlan")}</option>
          <option value="Direct">{t("funds.direct")}</option>
          <option value="Regular">{t("funds.regular")}</option>
        </Select>
        <Select label={t("funds.option")} value={o} onChange={(e) => setO(e.target.value)}>
          <option value="">{t("funds.anyOption")}</option>
          <option value="Growth">{t("funds.growth")}</option>
          <option value="IDCW">{t("funds.idcw")}</option>
        </Select>
      </div>
    </Sheet>
  );
}
