import { useId } from "react";
import { cn } from "@/lib/cn";

export type LineSeries = {
  key: string;
  label: string;
  /** CSS colour, normally a token such as `var(--color-blue)`. */
  color: string;
  dashed?: boolean;
  points: { x: number; y: number }[];
};

const W = 600;
const PAD_X = 12;
const PAD_Y = 10;

/**
 * Simple multi-series line chart in SVG. The drawing is hidden from assistive tech; `summary`
 * is the accessible name and the caller provides a data table next to it.
 */
export function LineChart({ series, height = 200, summary, className }: { series: LineSeries[]; height?: number; summary: string; className?: string }) {
  const all = series.flatMap((s) => s.points);
  const maxX = Math.max(...all.map((p) => p.x), 1);
  const maxY = Math.max(...all.map((p) => p.y), 1);
  const x = (v: number) => PAD_X + (v / maxX) * (W - PAD_X * 2);
  const y = (v: number) => height - PAD_Y - (v / maxY) * (height - PAD_Y * 2);
  return (
    <div className={cn("pub-chart", className)}>
      <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={summary} className="pub-chart__svg" preserveAspectRatio="xMidYMid meet">
        {[0, 1, 2, 3].map((k) => {
          const gy = PAD_Y + (k * (height - PAD_Y * 2)) / 3;
          return <line key={k} x1={0} x2={W} y1={gy} y2={gy} className="pub-chart__grid" />;
        })}
        {series.map((s) => (
          <g key={s.key} stroke={s.color} fill={s.color}>
            <polyline
              fill="none"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={s.dashed ? "7 7" : undefined}
              points={s.points.map((p) => `${x(p.x).toFixed(1)},${y(p.y).toFixed(1)}`).join(" ")}
            />
            {s.points.length <= 31 ? s.points.map((p) => <circle key={p.x} cx={x(p.x)} cy={y(p.y)} r={2.5} stroke="none" />) : null}
          </g>
        ))}
      </svg>
    </div>
  );
}

export function Legend({ items }: { items: { label: string; color: string; dashed?: boolean }[] }) {
  return (
    <ul className="pub-legend">
      {items.map((it) => (
        <li key={it.label} className="t-body-s">
          <span className={cn("pub-legend__dot", it.dashed && "is-dashed")} style={{ background: it.color }} aria-hidden="true" />
          {it.label}
        </li>
      ))}
    </ul>
  );
}

/** Ring split: base = invested, arc from 12 o'clock = share of gains. */
export function Donut({ share, centre, size = 124, summary }: { share: number; centre: string; size?: number; summary: string }) {
  const stroke = size * 0.2;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const s = Math.min(1, Math.max(0, share));
  return (
    <div className="pub-donut" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label={summary}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-navy)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-blue)"
          strokeWidth={stroke}
          strokeDasharray={`${c * s} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="pub-donut__centre" aria-hidden="true">
        {centre}
      </span>
    </div>
  );
}

/** Horizontal bars as a list: label, value, proportional bar. Negative values use the error colour. */
export function Bars({ rows, format = (v: number) => String(v), label }: { rows: { label: string; value: number }[]; format?: (v: number) => string; label: string }) {
  const max = Math.max(...rows.map((r) => Math.abs(r.value)), 1);
  return (
    <ul className="pub-bars" aria-label={label}>
      {rows.map((r) => (
        <li key={r.label}>
          <div className="pub-bars__row">
            <span className="t-body-m pub-bars__label">{r.label}</span>
            <span className="t-label-l t-num">{format(r.value)}</span>
          </div>
          <div className="pub-bars__track" aria-hidden="true">
            <div className={cn("pub-bars__fill", r.value < 0 && "is-neg")} style={{ width: `${(Math.abs(r.value) / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** NAV history area chart. */
export function NavChart({ points, height = 180, summary }: { points: { date: string; nav: number }[]; height?: number; summary: string }) {
  const gid = useId();
  const values = points.map((p) => p.nav);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.08 || 1;
  const lo = min - pad;
  const hi = max + pad;
  const x = (i: number) => (i / (points.length - 1)) * W;
  const y = (v: number) => height - ((v - lo) / (hi - lo)) * height;
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.nav).toFixed(1)}`).join(" ");
  const up = values[values.length - 1] >= values[0];
  const stroke = up ? "var(--color-success)" : "var(--color-error)";
  return (
    <div className="pub-chart">
      <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={summary} className="pub-chart__svg" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={stroke} stopOpacity={0.18} />
            <stop offset="1" stopColor={stroke} stopOpacity={0} />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={0} x2={W} y1={height * f} y2={height * f} className="pub-chart__grid" />
        ))}
        <path d={`${line} L${W},${height} L0,${height} Z`} fill={`url(#${gid})`} />
        <path d={line} stroke={stroke} strokeWidth={2.4} fill="none" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
