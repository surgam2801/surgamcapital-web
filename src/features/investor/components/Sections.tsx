import { ArrowLeft, MessageCircle } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { Brand, IconButton, Panel, SourceNote } from "@/components/ui";
import { cn } from "@/lib/cn";
import "../i18n";
import "../investor.css";

/** Centred content column with the investor-area width presets (spec 1.8). */
export function Page({ width = 1040, children, className }: { width?: number; children: ReactNode; className?: string }) {
  return (
    <div className={cn("inv-page", className)} style={{ maxWidth: width }}>
      {children}
    </div>
  );
}

/** In-page "app bar": back button + title (+ subtitle) + trailing actions. Back goes to history, or `fallback`. */
export function ScreenBar({ title, subtitle, fallback = "/", backLabel, onBack, actions }: { title: string; subtitle?: string; fallback?: string; backLabel?: string; onBack?: () => void; actions?: ReactNode }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  function back() {
    if (onBack) return onBack();
    if (window.history.length > 1) navigate(-1);
    else navigate(fallback);
  }
  return (
    <div className="inv-bar">
      <IconButton icon={ArrowLeft} label={backLabel ?? t("common.back")} onClick={back} />
      <div className="inv-bar__title">
        <h1 className="t-title-l inv-bar__h1">{title}</h1>
        {subtitle ? <p className="t-body-s t-muted inv-bar__sub">{subtitle}</p> : null}
      </div>
      {actions ? <div className="inv-bar__actions">{actions}</div> : null}
    </div>
  );
}

/** Auth card (spec 5.2): back arrow, 440px panel, brand, then the form. */
export function AuthCard({ children, backTo }: { children: ReactNode; backTo?: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <Page width={440}>
      <div className="inv-authback">
        <IconButton icon={ArrowLeft} label={t("common.back")} onClick={() => (backTo ? navigate(backTo) : window.history.length > 1 ? navigate(-1) : navigate("/"))} />
      </div>
      <Panel padding={28} className="inv-authcard">
        <div className="inv-authcard__brand">
          <Brand to="/" />
        </div>
        {children}
      </Panel>
    </Page>
  );
}

/** Visible "demo data" marker for anything that is not backed by the API yet. */
export function DemoNote({ children, compact }: { children?: ReactNode; compact?: boolean }) {
  const { t } = useTranslation();
  return <SourceNote tone="warning" compact={compact} source={t("demo.label")} caption={typeof children === "string" ? children : t("demo.default")} />;
}

/** Floating Sakhi shortcut (spec 5.12). */
export function SakhiFab() {
  const { t } = useTranslation();
  return (
    <Link to="/assistant" className="inv-sakhi" aria-label={t("sakhiTooltip")} title={t("sakhiTooltip")}>
      <MessageCircle size={20} aria-hidden="true" />
      <span>{t("sakhiName")}</span>
    </Link>
  );
}
