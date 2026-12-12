import { CircleAlert, CircleCheck, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/cn";

export type ToastTone = "default" | "success" | "error";
type ToastItem = { id: number; message: string; tone: ToastTone };

type ToastApi = { show: (message: string, opts?: { tone?: ToastTone; durationMs?: number }) => void };
const ToastContext = createContext<ToastApi | null>(null);

/** `const toast = useToast(); toast.show("Saved")`. Needs <ToastProvider> (mounted in the app shell). */
export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within <ToastProvider>");
  return ctx;
}

let nextId = 1;

/** Floating hero-coloured snackbar, bottom-centre, 4s. Announced politely; Esc or the X dismisses. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [items, setItems] = useState<ToastItem[]>([]);
  const timers = useRef(new Map<number, number>());

  const dismiss = useCallback((id: number) => {
    window.clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setItems((xs) => xs.filter((x) => x.id !== id));
  }, []);

  const show = useCallback<ToastApi["show"]>(
    (message, opts) => {
      const id = nextId++;
      setItems((xs) => [...xs.slice(-2), { id, message, tone: opts?.tone ?? "default" }]);
      timers.current.set(id, window.setTimeout(() => dismiss(id), opts?.durationMs ?? 4000));
    },
    [dismiss],
  );

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((h) => window.clearTimeout(h));
  }, []);

  const api = useMemo(() => ({ show }), [show]);
  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="ui-toasts" role="region" aria-label="Notifications" aria-live="polite">
        {items.map((it) => (
          <div key={it.id} className={cn("ui-toast", `ui-toast--${it.tone}`)} role={it.tone === "error" ? "alert" : "status"}>
            {it.tone === "success" ? <CircleCheck size={18} aria-hidden="true" /> : it.tone === "error" ? <CircleAlert size={18} aria-hidden="true" /> : null}
            <span className="ui-toast__msg">{it.message}</span>
            <button type="button" className="ui-toast__x" onClick={() => dismiss(it.id)} aria-label={t("common.dismiss")}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
