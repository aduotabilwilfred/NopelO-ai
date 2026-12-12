"use client";

import { useRef, useState } from "react";
import { TRUE_MEAN, draw, mulberry32, runningMeans, type SampleKind } from "@/lib/probMath";

const W = 560, H = 320, L = 40, R = 16, T = 16, B = 28, MAX = 5000;

/** Flip coins or roll dice with a seeded generator and watch the running mean settle on the true mean. */
export function Sampling({ kind, seed, caption }: { kind: SampleKind; seed: number; caption?: string }) {
  const rand = useRef(mulberry32(seed));
  const [samples, setSamples] = useState<number[]>([]);
  const mu = TRUE_MEAN[kind];
  const [ylo, yhi] = kind === "coin" ? [0, 1] : [1, 6];
  const n = samples.length;
  const means = runningMeans(samples);
  const last = n ? means[n - 1] : null;

  // Draw the random numbers here, outside the state updater, so a strict-mode double call cannot consume them twice.
  const add = (k: number) => {
    const extra = Array.from({ length: Math.min(k, MAX - n) }, () => draw(kind, rand.current));
    setSamples((s) => [...s, ...extra]);
  };
  const reset = () => { rand.current = mulberry32(seed); setSamples([]); };

  const sx = (i: number) => L + (i / Math.max(n - 1, 1)) * (W - L - R);
  const sy = (v: number) => H - B - ((v - ylo) / (yhi - ylo)) * (H - T - B);
  const step = Math.max(1, Math.floor(n / 300));
  const pts = means.map((v, i) => [i, v] as const).filter(([i]) => i % step === 0 || i === n - 1).map(([i, v]) => `${sx(i)},${sy(v)}`).join(" ");

  const readouts: [string, string][] = [
    ["samples n", String(n)],
    ["running mean", last === null ? "—" : last.toFixed(3)],
    ["true mean", String(mu)],
    ["gap", last === null ? "—" : Math.abs(last - mu).toFixed(3)],
  ];
  return (
    <figure className="card" style={{ padding: 20, margin: 0, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }} data-testid="figure">
      <div>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", background: "var(--sunk)", borderRadius: 16 }} role="img" aria-label={`Running mean of ${kind === "coin" ? "coin flips" : "die rolls"}`}>
          <line x1={L} x2={W - R} y1={sy(mu)} y2={sy(mu)} stroke="var(--mint)" strokeWidth={2.5} strokeDasharray="7 6" />
          <line x1={L} x2={L} y1={T} y2={H - B} stroke="var(--muted)" />
          <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="var(--muted)" />
          <text x={6} y={sy(mu) + 4} fontSize={12} fill="var(--muted)">{mu}</text>
          {n > 1 && <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth={2.5} data-testid="running-mean-line" />}
        </svg>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
          {[1, 10, 100, 1000].map((k) => (
            <button key={k} type="button" className="btn btn-primary btn-sm" onClick={() => add(k)} data-testid={`add-${k}`}>{kind === "coin" ? "Flip" : "Roll"} ×{k}</button>
          ))}
          <span style={{ flex: 1 }} />
          <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>Reset</button>
        </div>
        <figcaption className="muted" style={{ fontSize: 14, marginTop: 10 }}>{caption ?? "The yellow line is the average so far. It jumps around at first, then settles on the dashed true mean. The same seed gives the same run every time."}</figcaption>
      </div>
      <div aria-live="polite" data-testid="readout" style={{ display: "grid", gap: 10, alignContent: "start" }}>
        {readouts.map(([k, v]) => (
          <div key={k} className="well" style={{ padding: "8px 12px", display: "flex", justifyContent: "space-between", gap: 8 }}>
            <span className="math" style={{ fontStyle: "italic" }}>{k}</span>
            <span className="mono" data-k={k}>{v}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
