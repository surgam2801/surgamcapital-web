import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/cn";

export type OverlayProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Sticky footer, usually buttons. */
  footer?: ReactNode;
};

function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      opener.current = document.activeElement;
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && d.open) {
      d.close();
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const handleClose = () => {
      document.documentElement.style.overflow = "";
      if (opener.current instanceof HTMLElement) opener.current.focus();
      onClose();
    };
    d.addEventListener("close", handleClose);
    return () => d.removeEventListener("close", handleClose);
  }, [onClose]);
  return ref;
}

function Shell({ kind, open, onClose, title, children, footer }: OverlayProps & { kind: "modal" | "sheet" }) {
  const { t } = useTranslation();
  const ref = useDialog(open, onClose);
  const titleId = useId();
  return (
    <dialog
      ref={ref}
      className={cn("ui-dialog", `ui-dialog--${kind}`)}
      aria-labelledby={titleId}
      onClick={(e) => {
        // Click on the backdrop (the dialog element itself) closes.
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ui-dialog__panel">
        {kind === "sheet" ? <span className="ui-dialog__handle" aria-hidden="true" /> : null}
        <div className="ui-dialog__head">
          <h2 id={titleId} className="t-title-l">
            {title}
          </h2>
          <button type="button" className="ui-iconbtn" onClick={onClose} aria-label={t("common.close")}>
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <div className="ui-dialog__body">{children}</div>
        {footer ? <div className="ui-dialog__footer">{footer}</div> : null}
      </div>
    </dialog>
  );
}

/** Centred dialog (16px radius). Native <dialog>: focus trap, Esc to close, focus returns to the opener. */
export function Modal(props: OverlayProps) {
  return <Shell kind="modal" {...props} />;
}

/** Bottom sheet (20px top radius, handle) on small screens; centred dialog from 900px. Same behaviour as Modal. */
export function Sheet(props: OverlayProps) {
  return <Shell kind="sheet" {...props} />;
}
