"use client";

import { useState } from "react";
import { bayesCounts, posteriorFromCounts } from "@/lib/probMath";

const TOTAL = 1000, COLS = 40, ROWS = 25;
const pct = (v: number) => `${Math.round(v * 1000) / 10}%`;

/** 1000 people, coloured by their test result and whether they are really sick. */
export function BayesDots({ prior, sensitivity, falsePositive, caption }: { prior: number; sensitivity: number; falsePositive: number; caption?: string }) {
  const [p, setP] = useState(prior);
  const [s, setS] = useState(sensitivity);
  const [f, setF] = useState(falsePositive);
  const c = bayesCounts(TOTAL, p, s, f);
  const post = posteriorFromCounts(c);

  const colors = [
    ...Array(c.truePos).fill("var(--grape)"),
    ...Array(c.falseNeg).fill("var(--peach)"),
    ...Array(c.falsePos).fill("var(--accent)"),
    ...Array(c.trueNeg).fill("var(--outline)"),
  ];
  const positives = c.truePos + c.falsePos;
  const slider = (label: string, value: number, set: (v: number) => void, max: number, step: number, id: string) => (
    <label style={{ display: "grid", gap: 4 }}>
      <span style={{ display: "flex", justifyContent: "space-between" }}><span className="muted" style={{ fontSize: 14 }}>{label}</span><span className="mono" data-k={id}>{pct(value)}</span></span>
      <input type="range" min={0} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} aria-label={label} data-testid={`slider-${id}`} />
    </label>
  );

  return (
    <figure className="card" style={{ padding: 20, margin: 0, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }} data-testid="figure">
      <div>
        <svg viewBox={`0 0 ${COLS * 14} ${ROWS * 14}`} style={{ width: "100%", height: "auto", background: "var(--sunk)", borderRadius: 16 }} role="img" aria-label="1000 people coloured by test result">
          {colors.map((col, i) => (
            <circle key={i} cx={(i % COLS) * 14 + 9} cy={Math.floor(i / COLS) * 14 + 9} r={4.6} fill={col} fillOpacity={col === "var(--outline)" ? 0.28 : 1} />
          ))}
        </svg>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 10, fontSize: 13 }} className="muted">
          <span><b style={{ color: "var(--grape)" }}>●</b> sick, test positive</span>
          <span><b style={{ color: "var(--peach)" }}>●</b> sick, test negative</span>
          <span><b style={{ color: "var(--accent)" }}>●</b> healthy, test positive</span>
          <span><b style={{ opacity: 0.4 }}>●</b> healthy, test negative</span>
        </div>
        <figcaption className="muted" style={{ fontSize: 14, marginTop: 10 }}>{caption ?? "Each dot is a person. Look only at the purple and yellow dots: they all tested positive. What share of them are purple?"}</figcaption>
      </div>
      <div aria-live="polite" data-testid="readout" style={{ display: "grid", gap: 12, alignContent: "start" }}>
        {slider("Share who are sick", p, setP, 0.5, 0.005, "prior")}
        {slider("Test catches the sick", s, setS, 1, 0.01, "sensitivity")}
        {slider("Healthy flagged by mistake", f, setF, 0.5, 0.01, "falsePositive")}
        {([["people who test positive", String(positives)], ["of them really sick", String(c.truePos)], ["P(sick | positive)", post === null ? "—" : pct(post)]] as [string, string][]).map(([k, v]) => (
          <div key={k} className="well" style={{ padding: "8px 12px", display: "flex", justifyContent: "space-between", gap: 8 }}>
            <span className="math" style={{ fontStyle: "italic" }}>{k}</span>
            <span className="mono" data-k={k}>{v}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
