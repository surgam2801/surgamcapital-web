import type { LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";

export type MenuItem = {
  id: string;
  label: string;
  icon?: LucideIcon;
  to?: string;
  onSelect?: () => void;
  /** Renders as a radio item (menuitemradio). */
  checked?: boolean;
  /** Leading decoration (e.g. colour swatch). */
  leading?: ReactNode;
};

/**
 * Popup menu: button + role="menu". Arrow keys / Home / End move, Esc and outside click close,
 * focus returns to the button. Items are links (`to`) or actions (`onSelect`).
 */
export function Menu({ trigger, label, items, align = "end", triggerClassName }: { trigger: ReactNode; label: string; items: MenuItem[]; align?: "start" | "end"; triggerClassName?: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const radio = items.some((i) => i.checked !== undefined);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    if (open) (root.current?.querySelector<HTMLElement>('[aria-checked="true"]') ?? root.current?.querySelector<HTMLElement>('[role^="menuitem"]'))?.focus();
  }, [open]);

  function close(refocus = true) {
    setOpen(false);
    if (refocus) btn.current?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const els = Array.from(root.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? []);
    const i = els.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      els[(i + 1) % els.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      els[(i - 1 + els.length) % els.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      els[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      els[els.length - 1]?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  }

  return (
    <div className="shell-menu" ref={root} onKeyDown={open ? onKeyDown : undefined}>
      <button ref={btn} type="button" className={cn("shell-menu__btn", triggerClassName)} aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined} onClick={() => setOpen((o) => !o)}>
        {trigger}
      </button>
      {open ? (
        <div id={menuId} role="menu" aria-label={label} className={cn("shell-menu__list", align === "start" && "shell-menu__list--start")}>
          {items.map((it) => {
            const Icon = it.icon;
            const inner = (
              <>
                {it.leading}
                {Icon ? <Icon size={18} aria-hidden="true" /> : null}
                <span className="shell-menu__label">{it.label}</span>
                {it.checked ? <span className="shell-menu__dot" aria-hidden="true" /> : null}
              </>
            );
            const role = radio ? "menuitemradio" : "menuitem";
            if (it.to) {
              return (
                <Link key={it.id} to={it.to} role={role} aria-checked={radio ? !!it.checked : undefined} className="shell-menu__item" tabIndex={-1} onClick={() => close(false)}>
                  {inner}
                </Link>
              );
            }
            return (
              <button
                key={it.id}
                type="button"
                role={role}
                aria-checked={radio ? !!it.checked : undefined}
                className="shell-menu__item"
                tabIndex={-1}
                onClick={() => {
                  it.onSelect?.();
                  close();
                }}
              >
                {inner}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
