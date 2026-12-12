import { useId, useState } from "react";
import { clamp, parseNumber } from "./projection";

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  onChange: (v: number) => void;
};

/** Label + editable number on one row, range slider below (mobile calculator input). */
export function NumberSlider({ label, value, min, max, step = 1, prefix = "", suffix = "", decimals = 0, onChange }: Props) {
  const id = useId();
  const fmt = (v: number) => (decimals ? String(Number(v.toFixed(decimals))) : Math.round(v).toLocaleString("en-IN"));
  const [draft, setDraft] = useState<string | null>(null);
  const pct = max > min ? ((clamp(value, min, max) - min) / (max - min)) * 100 : 0;
  return (
    <div className="pub-numslider">
      <div className="pub-numslider__head">
        <label htmlFor={`${id}-n`} className="t-label-l">
          {label}
        </label>
        <span className="pub-numslider__field">
          {prefix ? <span aria-hidden="true">{prefix}</span> : null}
          <input
            id={`${id}-n`}
            type="text"
            inputMode="decimal"
            className="pub-numslider__input t-num"
            value={draft ?? fmt(value)}
            aria-describedby={`${id}-r`}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              setDraft(e.target.value);
              onChange(clamp(parseNumber(e.target.value, value), min, max));
            }}
            onBlur={() => setDraft(null)}
          />
          {suffix ? <span aria-hidden="true">{suffix}</span> : null}
        </span>
      </div>
      <input
        id={`${id}-r`}
        type="range"
        className="ui-slider__input"
        min={min}
        max={max}
        step={step}
        value={clamp(value, min, max)}
        aria-label={label}
        aria-valuetext={`${prefix}${fmt(value)}${suffix}`}
        style={{ "--pct": `${pct}%` } as React.CSSProperties}
        onChange={(e) => {
          setDraft(null);
          onChange(Number(e.target.value));
        }}
      />
    </div>
  );
}
