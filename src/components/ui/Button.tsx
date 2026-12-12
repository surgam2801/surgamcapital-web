import type { LucideIcon } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { cn } from "@/lib/cn";
import { Spinner } from "./Feedback";

export type ButtonVariant = "primary" | "filled" | "outlined" | "text" | "hero" | "heroOutline" | "heroAccentOutline" | "danger";

type CommonProps = {
  variant?: ButtonVariant;
  /** Stretch to the container width (the mobile app's default). */
  block?: boolean;
  /** Shows a spinner in place of the label and disables the button. */
  loading?: boolean;
  /** Leading lucide icon. */
  icon?: LucideIcon;
  children?: ReactNode;
  className?: string;
};

export type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { to?: undefined };
export type LinkButtonProps = CommonProps & Omit<LinkProps, "className" | "children"> & { to: LinkProps["to"] };

/**
 * Button (variants from spec 1.6): primary = elevated action (48px), filled = 14px radius bold,
 * outlined, text (40px pill), hero/heroOutline/heroAccentOutline for use on `hero` panels.
 * Pass `to` to render a router link styled as a button.
 */
export function Button(props: ButtonProps | LinkButtonProps) {
  const { variant = "primary", block, loading, icon: Icon, children, className } = props;
  const cls = cn("ui-btn", `ui-btn--${variant}`, block && "ui-btn--block", loading && "is-loading", className);
  const content = (
    <>
      {loading ? <Spinner size={22} className="ui-btn__spinner" label="" /> : Icon ? <Icon size={18} aria-hidden="true" /> : null}
      <span className={cn("ui-btn__label", loading && "ui-btn__label--hidden")}>{children}</span>
    </>
  );
  if (props.to !== undefined) {
    const { to, variant: _v, block: _b, loading: _l, icon: _i, children: _c, className: _cn, ...rest } = props;
    return (
      <Link to={to} className={cls} {...rest}>
        {content}
      </Link>
    );
  }
  const { variant: _v, block: _b, loading: _l, icon: _i, children: _c, className: _cn, type = "button", disabled, ...rest } = props;
  return (
    <button type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  );
}

export type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: LucideIcon;
  /** Accessible name (also used as tooltip). Required. */
  label: string;
  iconSize?: number;
};

/** 44x44 icon-only button. */
export function IconButton({ icon: Icon, label, iconSize = 22, className, type = "button", ...rest }: IconButtonProps) {
  return (
    <button type={type} className={cn("ui-iconbtn", className)} aria-label={label} title={label} {...rest}>
      <Icon size={iconSize} aria-hidden="true" />
    </button>
  );
}
