import { X } from "lucide-react";
import { useId, useRef, type InputHTMLAttributes, type KeyboardEvent, type ReactNode, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  /** Receives the ids to wire onto your control. */
  children: (a11y: { id: string; "aria-describedby"?: string; "aria-invalid"?: true }) => ReactNode;
  className?: string;
};

/** Label + control + hint/error wrapper. The error is announced and takes precedence over the hint. */
export function Field({ label, hint, error, children, className }: FieldProps) {
  const id = useId();
  const descId = error || hint ? `${id}-desc` : undefined;
  return (
    <div className={cn("ui-field", className)}>
      <label className="ui-field__label t-label-l" htmlFor={id}>
        {label}
      </label>
      {children({ id, "aria-describedby": descId, "aria-invalid": error ? true : undefined })}
      {error ? (
        <p id={descId} className="ui-field__msg ui-field__msg--error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={descId} className="ui-field__msg">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & { label: string; hint?: string; error?: string; fieldClassName?: string };

/** Filled text input, 48px, 12px radius, 1.5px blue focus border. */
export function Input({ label, hint, error, fieldClassName, className, ...rest }: InputProps) {
  return (
    <Field label={label} hint={hint} error={error} className={fieldClassName}>
      {(a11y) => <input className={cn("ui-input", className)} {...a11y} {...rest} />}
    </Field>
  );
}

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label: string; hint?: string; error?: string; fieldClassName?: string };

/** Native select styled like Input (keeps OS pickers on mobile). */
export function Select({ label, hint, error, fieldClassName, className, children, ...rest }: SelectProps) {
  return (
    <Field label={label} hint={hint} error={error} className={fieldClassName}>
      {(a11y) => (
        <select className={cn("ui-input ui-select", className)} {...a11y} {...rest}>
          {children}
        </select>
      )}
    </Field>
  );
}

export type SliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  /** Text shown before/after the value in the readout, e.g. "₹" / " yrs". */
  prefix?: string;
  suffix?: string;
  /** Custom readout (e.g. formatInr). Overrides prefix/suffix. */
  format?: (value: number) => string;
  className?: string;
};

/** Labelled range slider (4px track, blue thumb) with a live readout. Native input: arrow keys, Home/End, PageUp/Down. */
export function Slider({ label, value, min, max, step = 1, onChange, prefix = "", suffix = "", format, className }: SliderProps) {
  const id = useId();
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  const shown = format ? format(value) : `${prefix}${value}${suffix}`;
  return (
    <div className={cn("ui-slider", className)}>
      <div className="ui-slider__head">
        <label htmlFor={id} className="t-label-l">
          {label}
        </label>
        <output htmlFor={id} className="ui-slider__value t-num">
          {shown}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="ui-slider__input"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={shown}
        style={{ "--pct": `${pct}%` } as React.CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export type ChipProps = {
  label: string;
  selected?: boolean;
  onClick?: () => void;
  /** Shows a trailing remove (X) button. */
  onRemove?: () => void;
  removeLabel?: string;
};

/** 32px-tall filter chip (toggle via aria-pressed). The hit area extends to 44px. */
export function Chip({ label, selected, onClick, onRemove, removeLabel = "Remove" }: ChipProps) {
  return (
    <span className={cn("ui-chip", selected && "is-selected")}>
      <button type="button" className="ui-chip__main" aria-pressed={onClick ? !!selected : undefined} onClick={onClick}>
        {label}
      </button>
      {onRemove ? (
        <button type="button" className="ui-chip__x" onClick={onRemove} aria-label={`${removeLabel} ${label}`}>
          <X size={14} aria-hidden="true" />
        </button>
      ) : null}
    </span>
  );
}

export type PillTabProps = { label: string; selected?: boolean; onClick?: () => void; ariaLabel?: string };

/** Stadium pill toggle (spec 4.5). No onClick = disabled. */
export function PillTab({ label, selected, onClick, ariaLabel }: PillTabProps) {
  return (
    <button type="button" className={cn("ui-pill", selected && "is-selected")} aria-pressed={!!selected} aria-label={ariaLabel} disabled={!onClick} onClick={onClick}>
      {label}
    </button>
  );
}

export type TabItem<T extends string = string> = { id: T; label: string };

/**
 * Tablist of pills with roving tabindex and arrow/Home/End keys. Render the panel yourself with
 * role="tabpanel" and aria-labelledby={`${tabId(id)}`} if you need panel semantics.
 */
export function Tabs<T extends string>({ tabs, value, onChange, ariaLabel, className }: { tabs: ReadonlyArray<TabItem<T>>; value: T; onChange: (id: T) => void; ariaLabel: string; className?: string }) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const base = useId();
  function onKey(e: KeyboardEvent, i: number) {
    let next = i;
    if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    else return;
    e.preventDefault();
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  }
  return (
    <div role="tablist" aria-label={ariaLabel} className={cn("ui-tabs", className)}>
      {tabs.map((tab, i) => (
        <button
          key={tab.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          id={`${base}-${tab.id}`}
          type="button"
          role="tab"
          aria-selected={tab.id === value}
          tabIndex={tab.id === value ? 0 : -1}
          className={cn("ui-pill", tab.id === value && "is-selected")}
          onClick={() => onChange(tab.id)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
