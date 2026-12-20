/*
 * Illustrations for "Why Surgam Capital" on the landing page. Decorative, so hidden from screen readers.
 * Colours come from the il-* classes in landing.css and follow the theme. No words, so nothing to translate.
 */

/** A list of funds with one row under a magnifying glass and a "checked" badge. */
export function FundDataIllustration() {
  const rows = [
    { y: 138, name: 92, trend: "M318 152 l12 -5 l12 3 l12 -9 l12 -4" },
    { y: 180, name: 116, trend: "M318 196 l12 -8 l12 2 l12 -10 l12 -7" },
    { y: 222, name: 78, trend: "M318 234 l12 -2 l12 -6 l12 3 l12 -7" },
  ];
  return (
    <svg viewBox="0 0 480 300" className="il" aria-hidden="true" focusable="false">
      <rect x="118" y="22" width="276" height="240" rx="16" className="il-tint" transform="rotate(5 256 142)" />
      <rect x="98" y="28" width="292" height="240" rx="16" className="il-paper" />
      <path d="M98 44 a16 16 0 0 1 16 -16 h260 a16 16 0 0 1 16 16 v62 h-292 z" className="il-ink" />
      <path d="M122 88 L158 76 L190 82 L226 60 L262 66 L300 46 L336 52 L366 40" className="il-line-gold" />
      <circle cx="366" cy="40" r="5" className="il-gold" />
      {rows.map((r, i) => (
        <g key={r.y}>
          {i === 1 ? <rect x="108" y={r.y - 12} width="272" height="40" rx="8" className="il-tint" /> : null}
          <circle cx="132" cy={r.y + 8} r="11" className={i === 1 ? "il-ink" : "il-mute"} />
          <rect x="154" y={r.y} width={r.name} height="7" rx="3.5" className={i === 1 ? "il-ink" : "il-mute"} />
          <rect x="154" y={r.y + 12} width={r.name * 0.6} height="5" rx="2.5" className="il-mute" />
          <path d={r.trend} className={i === 1 ? "il-line" : "il-line-mute"} />
        </g>
      ))}
      <path d="M102 240 L64 278" className="il-handle" />
      <circle cx="130" cy="212" r="38" className="il-lens" />
      <path d="M108 206 a24 24 0 0 1 18 -17" className="il-line-mute" />
      <circle cx="390" cy="248" r="27" className="il-gold il-ring" />
      <path d="M378 249 l8.5 8.5 l16 -17" className="il-line il-check" />
    </svg>
  );
}

/** An open book with a light bulb above it. */
export function PlainWordsIllustration() {
  return (
    <svg viewBox="0 0 200 180" className="il" aria-hidden="true" focusable="false">
      <path d="M18 92 q42 -14 82 8 q40 -22 82 -8 v66 q-42 -12 -82 10 q-40 -22 -82 -10 z" className="il-ink" />
      <path d="M26 84 q40 -12 74 10 v64 q-34 -20 -74 -10 z" className="il-paper" />
      <path d="M174 84 q-40 -12 -74 10 v64 q34 -20 74 -10 z" className="il-paper" />
      <path d="M40 100 q24 -4 46 7 M40 115 q24 -4 46 7 M40 130 q14 -2 28 2" className="il-line-mute" />
      <path d="M160 100 q-24 -4 -46 7 M160 115 q-24 -4 -46 7 M160 130 q-14 -2 -28 2" className="il-line-mute" />
      <path d="M100 14 a23 23 0 0 1 13 42 q-4 3 -4 8 h-18 q0 -5 -4 -8 a23 23 0 0 1 13 -42 z" className="il-gold" />
      <path d="M92 70 h16 M95 76 h10" className="il-line" />
      <path d="M93 40 l7 6 l7 -6 M100 46 v16" className="il-line il-thin" />
      <path d="M62 36 h-9 M147 36 h-9 M72 13 l-6 -6 M128 13 l6 -6" className="il-line-gold" />
    </svg>
  );
}

/** Coin stacks growing towards a flag. */
export function GoalNumberIllustration() {
  const stacks = [
    { x: 14, n: 2 },
    { x: 60, n: 4 },
    { x: 106, n: 6 },
  ];
  return (
    <svg viewBox="0 0 200 180" className="il" aria-hidden="true" focusable="false">
      <path d="M8 158 h184" className="il-line" />
      {stacks.map((s) =>
        Array.from({ length: s.n }, (_, i) => <rect key={`${s.x}-${i}`} x={s.x} y={144 - i * 13} width="38" height="12" rx="5" className={i === s.n - 1 ? "il-gold" : "il-ink"} />),
      )}
      <path d="M22 106 Q70 92 118 50" className="il-line-mute il-dash" />
      <path d="M168 158 V32" className="il-line" />
      <path d="M168 34 q-14 -8 -26 0 q-8 5 -18 1 v28 q10 4 18 -1 q12 -8 26 0 z" className="il-gold" />
      <circle cx="168" cy="29" r="4" className="il-ink" />
    </svg>
  );
}
