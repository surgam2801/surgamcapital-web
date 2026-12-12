import { useId, useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useTranslation } from "react-i18next";

export type ChartPoint = { label: string; y: number };
export type ChartSeries = { id: string; name: string; points: ChartPoint[]; color: string; dashed?: boolean };

type Props = {
  series: ChartSeries[];
  /** Plain-language description read by screen readers, e.g. "NAV from 1 Dec 2025 to 1 Dec 2026, up 12%". */
  summary: string;
  formatY: (y: number) => string;
  formatX?: (label: string) => string;
  height?: number;
};

const W = 600;
const PAD = 6;

/**
 * Minimal line chart as an accessible SVG: `role="img"` with a text summary, no axes or grid (the
 * mobile app draws none), and a keyboard/pointer cursor that reads out the value at a point. All
 * series share one min-max scale and are evenly spaced in x.
 */
export function LineChart({ series, summary, formatY, formatX = (s) => s, height = 150 }: Props) {
  const { t } = useTranslation();
  const descId = useId();
  const main = series[0];
  const n = main?.points.length ?? 0;
  const [cursor, setCursor] = useState<number | null>(null);

  const { paths, min, max } = useMemo(() => {
    const ys = series.flatMap((s) => s.points.map((p) => p.y));
    const lo = Math.min(...ys);
    const hi = Math.max(...ys);
    const span = hi - lo || 1;
    const x = (i: number, len: number) => PAD + (len <= 1 ? 0 : (i / (len - 1)) * (W - PAD * 2));
    const y = (v: number) => PAD + (1 - (v - lo) / span) * (height - PAD * 2);
    return {
      min: lo,
      max: hi,
      paths: series.map((s) => ({ id: s.id, d: s.points.map((p, i) => `${i ? "L" : "M"}${x(i, s.points.length).toFixed(1)} ${y(p.y).toFixed(1)}`).join(" ") })),
    };
  }, [series, height]);

  if (n < 2) return null;

  const xAt = (i: number) => PAD + (i / (n - 1)) * (W - PAD * 2);
  const yAt = (v: number) => PAD + (1 - (v - min) / (max - min || 1)) * (height - PAD * 2);

  function onPointer(e: PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    setCursor(Math.round(ratio * (n - 1)));
  }
  function onKey(e: KeyboardEvent<SVGSVGElement>) {
    const cur = cursor ?? n - 1;
    const step = e.shiftKey ? 10 : 1;
    if (e.key === "ArrowLeft") setCursor(Math.max(0, cur - step));
    else if (e.key === "ArrowRight") setCursor(Math.min(n - 1, cur + step));
    else if (e.key === "Home") setCursor(0);
    else if (e.key === "End") setCursor(n - 1);
    else if (e.key === "Escape") setCursor(null);
    else return;
    e.preventDefault();
  }

  const shown = cursor == null ? null : series.map((s) => ({ s, p: s.points[Math.min(cursor, s.points.length - 1)] }));

  return (
    <figure className="inv-chart">
      <svg
        viewBox={`0 0 ${W} ${height}`}
        width="100%"
        height={height}
        preserveAspectRatio="none"
        role="img"
        aria-label={summary}
        aria-describedby={descId}
        tabIndex={0}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={() => setCursor(null)}
        onKeyDown={onKey}
        onBlur={() => setCursor(null)}
        className="inv-chart__svg"
      >
        {paths.map((p, i) => (
          <path
            key={p.id}
            d={p.d}
            fill="none"
            stroke={series[i].color}
            strokeWidth={series[i].dashed ? 2 : 2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={series[i].dashed ? "4 4" : undefined}
            strokeOpacity={series[i].dashed ? 0.7 : 1}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {cursor != null ? (
          <g>
            <line x1={xAt(cursor)} x2={xAt(cursor)} y1={0} y2={height} stroke="var(--color-border)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <circle cx={xAt(cursor)} cy={yAt(main.points[cursor].y)} r={4} fill={main.color} stroke="var(--color-surface)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          </g>
        ) : null}
      </svg>
      <figcaption id={descId} className="inv-chart__readout t-body-s t-muted" aria-live="polite">
        {shown ? shown.map(({ s, p }) => `${s.name}: ${formatY(p.y)}`).join(" · ") + ` · ${formatX(shown[0].p.label)}` : t("chart.hint")}
      </figcaption>
    </figure>
  );
}
