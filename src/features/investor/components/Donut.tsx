import { demoData, type AssetSlice } from "../repos/demo-portfolio";
import { formatInr } from "@/lib/format";

const COLORS = demoData.chartColors;

/** Donut chart as SVG; the legend beside it carries the same numbers as text so colour is not the only cue. */
export function Donut({ slices, label }: { slices: AssetSlice[]; label: string }) {
  const R = 42;
  const C = 2 * Math.PI * R;
  const starts = slices.map((_, i) => slices.slice(0, i).reduce((a, s) => a + (s.pct / 100) * C, 0));
  const summary = `${label}: ${slices.map((s) => `${s.assetClass} ${s.pct.toFixed(0)}%`).join(", ")}`;
  return (
    <div className="inv-donut">
      <svg viewBox="0 0 100 100" width="132" height="132" role="img" aria-label={summary}>
        <circle cx="50" cy="50" r={R} fill="none" stroke="var(--color-track)" strokeWidth="14" />
        {slices.map((s, i) => {
          const len = (s.pct / 100) * C;
          return <circle key={s.assetClass} cx="50" cy="50" r={R} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="14" strokeDasharray={`${Math.max(0, len - 1)} ${C}`} strokeDashoffset={-starts[i]} transform="rotate(-90 50 50)" />;
        })}
      </svg>
      <ul className="inv-donut__legend">
        {slices.map((s, i) => (
          <li key={s.assetClass}>
            <span className="inv-legend__sw" style={{ background: COLORS[i % COLORS.length] }} aria-hidden="true" />
            <span className="t-body-m">{s.assetClass}</span>
            <span className="t-body-m t-num inv-strong">{s.pct.toFixed(0)}%</span>
            <span className="t-body-s t-muted t-num">{formatInr(s.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
