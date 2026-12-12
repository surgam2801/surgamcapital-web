import { ArrowRight, ChevronRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";

type Clickable = { onClick?: () => void; to?: string };

function Interactive({ onClick, to, className, children, label }: Clickable & { className: string; children: ReactNode; label?: string }) {
  if (to) {
    return (
      <Link to={to} className={className} aria-label={label}>
        {children}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick} aria-label={label}>
        {children}
      </button>
    );
  }
  // Disabled tile (no action): not focusable, announced as unavailable.
  return (
    <div className={cn(className, "is-disabled")} aria-disabled="true">
      {children}
    </div>
  );
}

export type ActionTileProps = Clickable & {
  title: string;
  icon: LucideIcon;
  status?: string;
  showArrow?: boolean;
  /** Dense grid variant (10px radius, circular icon). */
  compact?: boolean;
};

/** Tappable tile with icon + title (+ status). Without onClick/to it renders disabled. */
export function ActionTile({ title, icon: Icon, status, showArrow, compact, onClick, to }: ActionTileProps) {
  return (
    <Interactive onClick={onClick} to={to} className={cn("ui-tile", compact && "ui-tile--compact")}>
      <span className="ui-tile__icon" aria-hidden="true">
        <Icon size={compact ? 17 : 20} />
      </span>
      <span className="ui-tile__text">
        <span className="t-label-l ui-tile__title">{title}</span>
        {status ? <span className="t-label-s ui-tile__status">{status}</span> : null}
      </span>
      {showArrow ? <ArrowRight size={16} aria-hidden="true" className="ui-tile__arrow" /> : null}
    </Interactive>
  );
}

/** Card row with leading icon, title, subtitle and chevron. */
export function LinkCard({ icon: Icon, title, subtitle, onClick, to }: Clickable & { icon: LucideIcon; title: string; subtitle?: string }) {
  return (
    <Interactive onClick={onClick} to={to} className="ui-linkcard">
      <Icon size={24} aria-hidden="true" className="ui-linkcard__icon" />
      <span className="ui-linkcard__text">
        <span className="t-title-s">{title}</span>
        {subtitle ? <span className="t-body-m t-muted ui-linkcard__sub">{subtitle}</span> : null}
      </span>
      <ChevronRight size={22} aria-hidden="true" className="ui-linkcard__chev" />
    </Interactive>
  );
}

export type SpotlightPanelProps = {
  eyebrow: string;
  title: string;
  description?: string;
  icon: LucideIcon;
  trailing?: ReactNode;
  compact?: boolean;
};

/** Dark feature panel (hero colour) with eyebrow, headline, description and actions. */
export function SpotlightPanel({ eyebrow, title, description, icon: Icon, trailing, compact }: SpotlightPanelProps) {
  return (
    <section className={cn("ui-spot", compact && "ui-spot--compact")}>
      <div className="ui-spot__body">
        <p className="ui-spot__eyebrow">
          <span className="ui-spot__eyebrowicon" aria-hidden="true">
            <Icon size={16} />
          </span>
          {eyebrow}
        </p>
        <h2 className="ui-spot__title">{title}</h2>
        {description ? <p className="ui-spot__desc">{description}</p> : null}
        {trailing ? <div className="ui-spot__actions">{trailing}</div> : null}
      </div>
      {!compact ? (
        <span className="ui-spot__art" aria-hidden="true">
          <Icon size={30} />
        </span>
      ) : null}
    </section>
  );
}
