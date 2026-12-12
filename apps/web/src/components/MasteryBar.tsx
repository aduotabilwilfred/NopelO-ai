/** A thin progress bar with a text label, for concept and module mastery. */
export function MasteryBar({ percent, label, width = 120 }: { percent: number; label: string; width?: number }) {
  const pct = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <span data-testid="mastery" data-pct={pct} style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12 }}>
      <span role="img" aria-label={`${label}: ${pct}%`} style={{ width, height: 8, borderRadius: 4, background: "var(--line)", overflow: "hidden", display: "inline-block" }}>
        <span style={{ display: "block", height: "100%", width: `${pct}%`, background: "var(--success)" }} />
      </span>
      <span className="muted" aria-hidden="true">{pct}% mastered</span>
    </span>
  );
}
