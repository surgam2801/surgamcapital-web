import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Flat card: surface, 16px radius, 1px border, no shadow. */
export function Card({ as: Tag = "div", className, children, ...rest }: HTMLAttributes<HTMLElement> & { as?: ElementType }) {
  return (
    <Tag className={cn("ui-card", className)} {...rest}>
      {children}
    </Tag>
  );
}

/** Card with uniform padding (default 20). */
export function Panel({ padding = 20, className, children, style, ...rest }: HTMLAttributes<HTMLDivElement> & { padding?: number }) {
  return (
    <div className={cn("ui-card ui-panel", className)} style={{ padding, ...style }} {...rest}>
      {children}
    </div>
  );
}

export type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  /** Heading level for the title (default h1). */
  as?: "h1" | "h2";
  className?: string;
};

/** Page title block: optional eyebrow, headline, subtitle, trailing action. */
export function PageHeader({ eyebrow, title, subtitle, trailing, as: H = "h1", className }: PageHeaderProps) {
  return (
    <header className={cn("ui-pageheader", className)}>
      <div className="ui-pageheader__text">
        {eyebrow ? <p className="t-eyebrow">{eyebrow}</p> : null}
        <H className="t-headline-m">{title}</H>
        {subtitle ? <p className="t-body-l t-muted ui-pageheader__sub">{subtitle}</p> : null}
      </div>
      {trailing ? <div className="ui-pageheader__trailing">{trailing}</div> : null}
    </header>
  );
}

export type SectionHeadingProps = {
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  as?: "h2" | "h3";
  id?: string;
  className?: string;
};

/** Section title (titleLarge) with optional subtitle and trailing "See all" link/button. */
export function SectionHeading({ title, subtitle, trailing, as: H = "h2", id, className }: SectionHeadingProps) {
  return (
    <div className={cn("ui-sectionheading", className)}>
      <div>
        <H id={id} className="t-title-l">
          {title}
        </H>
        {subtitle ? <p className="t-body-m t-muted ui-sectionheading__sub">{subtitle}</p> : null}
      </div>
      {trailing ? <div className="ui-sectionheading__trailing">{trailing}</div> : null}
    </div>
  );
}

/** Centred, width-limited page column (spec 1.8: 1120 default, 1050 explore, 720 detail, 440 auth). */
export function PageColumn({ max = 1120, className, children }: { max?: number; className?: string; children: ReactNode }) {
  return (
    <div className={cn("ui-column", className)} style={{ maxWidth: max }}>
      {children}
    </div>
  );
}
