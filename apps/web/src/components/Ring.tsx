/** A circular mastery gauge with the percentage in the middle. */
export function Ring({ percent, size = 72, label }: { percent: number; size?: number; label: string }) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <span role="img" aria-label={label} style={{ position: "relative", width: size, height: size, display: "inline-grid", placeItems: "center", flex: "none" }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" style={{ position: "absolute", transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth="7" />
        <circle
          className="ringfill"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--success)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          style={{ ["--c" as string]: c }}
        />
      </svg>
      <span style={{ fontWeight: 800, fontSize: size > 60 ? 15 : 12 }}>{pct}%</span>
    </span>
  );
}
