import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";

export type BrandProps = {
  /** 36px tall when compact, else 56px. */
  compact?: boolean;
  /** Mark only (square icon). Use where the logo does not fit. */
  markOnly?: boolean;
  /** Wrap in a link to this path (e.g. "/"). */
  to?: string;
  className?: string;
};

/**
 * Surgam Capital logo. The PNG logo is navy on transparent, so in the Dark theme it sits on a
 * white plate (10px radius, 6px padding), exactly like the mobile app. Light and Rose: no plate.
 */
export function Brand({ compact, markOnly, to, className }: BrandProps) {
  const { t } = useTranslation();
  const h = compact ? 36 : 56;
  // Inside a link the link carries the accessible name, so the image is decorative.
  const alt = to ? "" : t("app.name");
  const img = markOnly ? (
    <img src={`${import.meta.env.BASE_URL}brand/surgam-mark.png`} alt={alt} width={h} height={h} style={{ height: h, width: h }} decoding="async" />
  ) : (
    <img src={`${import.meta.env.BASE_URL}brand/surgam-logo.png`} alt={alt} width={Math.round(h * 3.315)} height={h} style={{ height: h, width: "auto" }} decoding="async" />
  );
  const cls = cn("ui-brand", !markOnly && "ui-brand--plate", className);
  if (to) {
    return (
      <Link to={to} className={cls} aria-label={t("shell.goHome")}>
        {img}
      </Link>
    );
  }
  return <span className={cls}>{img}</span>;
}
