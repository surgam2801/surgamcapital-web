import { BadgeCheck, Check, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/cn";
import { Card } from "./Surfaces";

export type Tone = "success" | "warning" | "error" | "info" | "neutral";

/** Pill badge, tone colour at 10%. Status text must stay readable without colour (always has a label). */
export function StatusBadge({ label, icon: Icon, tone = "neutral", className }: { label: string; icon?: LucideIcon; tone?: Tone; className?: string }) {
  return (
    <span className={cn("ui-badge", `ui-badge--${tone}`, className)}>
      {Icon ? <Icon size={14} aria-hidden="true" /> : null}
      {label}
    </span>
  );
}

/** Portfolio status text -> tone (spec 4.10). Trailing " (demo)" is dropped from the label. */
export function statusTone(status: string): Tone {
  const s = status.toLowerCase();
  if (/(active|successful|confirmed)/.test(s)) return "success";
  if (/(upcoming|processing|pending)/.test(s)) return "info";
  if (/paused/.test(s)) return "warning";
  if (/failed/.test(s)) return "error";
  return "neutral";
}
export const statusLabel = (status: string) => status.replace(/\s*\(demo\)\s*$/i, "");

/** "SAMPLE" marker for fictional data. */
export function SampleBadge({ label }: { label?: string }) {
  const { t } = useTranslation();
  return <StatusBadge tone="warning" label={label ?? t("common.sample")} />;
}

/** Card with equal-width label/value columns. */
export function SummaryStrip({ items, className }: { items: ReadonlyArray<{ label: string; value: ReactNode }>; className?: string }) {
  return (
    <Card className={cn("ui-strip", className)}>
      <dl className="ui-strip__list">
        {items.map((it) => (
          <div key={it.label} className="ui-strip__item">
            <dt className="t-body-s">{it.label}</dt>
            <dd className="t-title-m ui-strip__value t-num">{it.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

/** Label left (muted), value right (bold). Use inside <RecordCard>. */
export function FactRow({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <div className="ui-fact">
      <dt className="t-body-m t-muted">{label}</dt>
      <dd className="ui-fact__value t-num">{value}</dd>
    </div>
  );
}

/** Card whose rows are separated by dividers. Children are <FactRow> (as="dl") or <RecordRow> (as="ul"). */
export function RecordCard({ children, as = "ul", empty, className }: { children?: ReactNode; as?: "ul" | "dl"; empty?: string; className?: string }) {
  const { t } = useTranslation();
  const Tag = as;
  const hasRows = Array.isArray(children) ? children.some(Boolean) : Boolean(children);
  return (
    <Card className={cn("ui-records", className)}>
      {hasRows ? <Tag className={cn("ui-records__list", as === "dl" && "ui-records__list--dl")}>{children}</Tag> : <p className="ui-records__empty t-body-m t-muted">{empty ?? t("common.nothingForFilter")}</p>}
    </Card>
  );
}

export type RecordRowProps = {
  title: string;
  subtitle?: string;
  amount?: ReactNode;
  below?: ReactNode;
  badge?: ReactNode;
  onClick?: () => void;
  href?: string;
};

/** Dense list row: title/subtitle left, amount/below/badge right. Clickable when onClick is set. */
export function RecordRow({ title, subtitle, amount, below, badge, onClick }: RecordRowProps) {
  const body = (
    <>
      <span className="ui-row__main">
        <span className="t-title-s ui-row__title">{title}</span>
        {subtitle ? <span className="t-body-m t-muted ui-row__sub">{subtitle}</span> : null}
      </span>
      <span className="ui-row__side">
        {amount != null ? <span className="t-title-s t-num">{amount}</span> : null}
        {below}
        {badge}
      </span>
    </>
  );
  return <li className="ui-row">{onClick ? <button type="button" className="ui-row__btn" onClick={onClick}>{body}</button> : <div className="ui-row__btn ui-row__btn--static">{body}</div>}</li>;
}

/** Gain/loss text: sign-aware colour plus an explicit sign so colour is never the only cue. */
export function GainText({ value, digits = 1, className }: { value: number | null | undefined; digits?: number; className?: string }) {
  if (value == null || !Number.isFinite(value)) return <span className={className}>—</span>;
  const tone = value > 0 ? "ui-gain--up" : value < 0 ? "ui-gain--down" : "";
  const sign = value > 0 ? "+" : "";
  return <span className={cn("ui-gain t-num", tone, className)}>{`${sign}${value.toFixed(digits)}%`}</span>;
}

export type MetricTileProps = { label: string; value: ReactNode; caption?: string; icon?: LucideIcon; accent?: boolean; className?: string };

/** Label (upper-case) + value + caption. `accent` = hero-coloured tile. */
export function MetricTile({ label, value, caption, icon: Icon, accent, className }: MetricTileProps) {
  return (
    <div className={cn("ui-metric", accent && "ui-metric--accent", className)}>
      <div className="ui-metric__head">
        <span className="ui-metric__label">{label}</span>
        {Icon ? <Icon size={16} aria-hidden="true" className="ui-metric__icon" /> : null}
      </div>
      <div className="ui-metric__value t-num">{value}</div>
      {caption ? <div className="ui-metric__caption">{caption}</div> : null}
    </div>
  );
}

/** Info/warning strip naming the data source: "AMFI  NAV as of …". */
export function SourceNote({ source, caption, tone = "info", compact, className }: { source: string; caption: string; tone?: "info" | "warning"; compact?: boolean; className?: string }) {
  return (
    <p className={cn("ui-source", `ui-source--${tone}`, compact && "ui-source--compact", className)}>
      <BadgeCheck size={compact ? 14 : 17} aria-hidden="true" />
      <span>
        <strong>{source}</strong>
        {"  "}
        {caption}
      </span>
    </p>
  );
}

/** Linear progress, 6px, blue (or warning when behind plan). Pass `label` for screen readers. */
export function ProgressBar({ value, tone = "blue", label }: { value: number; tone?: "blue" | "warning"; label: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="ui-progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
      <span className={cn("ui-progress__bar", tone === "warning" && "ui-progress__bar--warning")} style={{ width: `${pct}%` }} />
    </div>
  );
}

export type ProgressStepsProps = {
  labels: string[];
  /** 0-based current step. */
  current: number;
  /** Highest step reached (0-based). Defaults to current. */
  reached?: number;
  completed?: boolean;
  onStepTap?: (index: number) => void;
};

/** Horizontal stepper (spec 4.4). Reached steps are buttons when onStepTap is set. */
export function ProgressSteps({ labels, current, reached = current, completed, onStepTap }: ProgressStepsProps) {
  return (
    <ol className="ui-steps" aria-label="Progress">
      {labels.map((label, i) => {
        const done = completed || i <= reached;
        const check = (i < reached || completed) && i !== current;
        const inner = (
          <>
            <span className={cn("ui-steps__dot", done && "is-done")} aria-hidden="true">
              {check ? <Check size={15} /> : i + 1}
            </span>
            <span className={cn("ui-steps__label", i === current && "is-current")}>{label}</span>
          </>
        );
        const clickable = onStepTap && !completed && i <= reached;
        return (
          <li key={label} className="ui-steps__item" aria-current={i === current ? "step" : undefined}>
            {i > 0 ? <span className={cn("ui-steps__line", (i - 1 < reached || completed) && "is-done")} aria-hidden="true" /> : null}
            {clickable ? (
              <button type="button" className="ui-steps__btn" onClick={() => onStepTap(i)}>
                {inner}
              </button>
            ) : (
              <span className="ui-steps__btn ui-steps__btn--static">{inner}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export type FundCardSummaryProps = {
  name: string;
  planLabel: string;
  optionLabel: string;
  riskLabel: string;
  cagr3y?: number | null;
  cagr5y?: number | null;
  expense?: number | null;
  minSip?: string;
  /** Static tag like "Core Pick". */
  tag?: string;
  trailing?: ReactNode;
};

/** Fund row summary (spec 4.14): name + tag, meta line, 4 compact metrics. Labels come from the caller (i18n). */
export function FundCardSummary({ name, planLabel, optionLabel, riskLabel, cagr3y, cagr5y, expense, minSip, tag, trailing }: FundCardSummaryProps) {
  const pct = (v?: number | null) => (v == null || !Number.isFinite(v) ? "—" : `${v.toFixed(1)}%`);
  return (
    <div className="ui-fund">
      <div className="ui-fund__main">
        <div className="ui-fund__head">
          <span className="ui-fund__name">{name}</span>
          {tag ? <span className="ui-fund__tag">{tag}</span> : null}
        </div>
        <p className="t-label-s ui-fund__meta">{`${planLabel} · ${optionLabel} · ${riskLabel}`}</p>
        <dl className="ui-fund__metrics t-num">
          {[
            ["3Y", pct(cagr3y)],
            ["5Y", pct(cagr5y)],
            ["Expense", pct(expense)],
            ["Min SIP", minSip ?? "—"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      {trailing}
    </div>
  );
}
