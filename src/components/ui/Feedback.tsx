import { CircleAlert, Inbox, type LucideIcon } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/cn";
import { Button } from "./Button";

/** Circular spinner (blue on track). Announces `label` (default "Loading…"); pass "" when decorative. */
export function Spinner({ size = 24, label, className }: { size?: number; label?: string; className?: string }) {
  const { t } = useTranslation();
  const text = label ?? t("common.loading");
  return (
    <span className={cn("ui-spinner", className)} role={text ? "status" : undefined} aria-label={text || undefined} style={{ width: size, height: size }}>
      <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="none" stroke="var(--color-track)" strokeWidth="2.5" />
        <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="20 60" />
      </svg>
    </span>
  );
}

/** Placeholder block while content loads. Size with width/height or className. */
export function Skeleton({ width, height = 16, radius, className, style }: { width?: number | string; height?: number | string; radius?: number | string; className?: string; style?: CSSProperties }) {
  return <span className={cn("ui-skeleton", className)} aria-hidden="true" style={{ width, height, borderRadius: radius, ...style }} />;
}

/** Skeleton paragraph: `lines` bars, the last one shorter. */
export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <div className="ui-skeleton-text" role="status" aria-busy="true">
      <span className="visually-hidden">Loading…</span>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} height={14} width={i === lines - 1 ? "60%" : "100%"} />
      ))}
    </div>
  );
}

export type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
};

/** Nothing-to-show state: icon, title, one line of help, optional action. */
export function EmptyState({ title, description, icon: Icon = Inbox, action, className }: EmptyStateProps) {
  return (
    <div className={cn("ui-state", className)}>
      <span className="ui-state__icon" aria-hidden="true">
        <Icon size={28} />
      </span>
      <h2 className="t-title-m">{title}</h2>
      {description ? <p className="t-body-m t-muted">{description}</p> : null}
      {action ? <div className="ui-state__action">{action}</div> : null}
    </div>
  );
}

export type ErrorStateProps = {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
};

/** Failed-to-load state with an optional retry. Uses role="alert". */
export function ErrorState({ title, description, onRetry, className }: ErrorStateProps) {
  const { t } = useTranslation();
  return (
    <div className={cn("ui-state ui-state--error", className)} role="alert">
      <span className="ui-state__icon" aria-hidden="true">
        <CircleAlert size={28} />
      </span>
      <h2 className="t-title-m">{title ?? t("common.errorTitle")}</h2>
      <p className="t-body-m t-muted">{description ?? t("common.errorBody")}</p>
      {onRetry ? (
        <div className="ui-state__action">
          <Button variant="outlined" onClick={onRetry}>
            {t("common.retry")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Warning-tinted disclaimer box (warningSurface, 14px radius). Used for the calculator and
 * risk disclaimers. Pass `title` for an optional bold lead-in.
 */
export function Disclaimer({ children, title, className }: { children: ReactNode; title?: string; className?: string }) {
  return (
    <div className={cn("ui-disclaimer", className)} role="note">
      {title ? <strong>{title} </strong> : null}
      {children}
    </div>
  );
}
