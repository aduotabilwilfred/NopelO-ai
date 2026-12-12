"use client";

import { useMemo, useState } from "react";
import { makePoints, runKMeans } from "@/lib/kmeansMath";

const W = 560, H = 360, PAD = 18, LIM = 4.2;
const r2 = (v: number) => Math.round(v * 100) / 100;
const COLORS = ["var(--sky)", "var(--mint)", "var(--pink)", "var(--grape)", "var(--peach)", "var(--accent)"];
const sx = (x: number) => r2(PAD + ((x + LIM) / (2 * LIM)) * (W - 2 * PAD));
const sy = (y: number) => r2(H - PAD - ((y + LIM) / (2 * LIM)) * (H - 2 * PAD));

type Props = { k: number; seed: number; caption?: string };

/** Watch k-means find clusters: press Step to assign every point to its nearest centroid, then move the centroids to the middle of their points. */
export function KMeans({ k: k0, seed, caption }: Props) {
  const [k, setK] = useState(k0);
  const [iteration, setIteration] = useState(0);
  const points = useMemo(() => makePoints(seed), [seed]);
  const state = useMemo(() => runKMeans(points, k, iteration), [points, k, iteration]);
  const converged = iteration > 0 && state.reassigned === 0;
  const readouts: [string, string][] = [
    ["iteration", String(iteration)],
    ["inertia", state.inertia.toFixed(1)],
    ["points reassigned", iteration === 0 ? "–" : String(state.reassigned)],
    ["converged", converged ? "yes" : "no"],
  ];
  return (
    <figure className="card" style={{ padding: 20, margin: 0, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }} data-testid="figure">
      <div>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", background: "var(--sunk)", borderRadius: 16 }} role="img" aria-label="Points grouped into clusters">
          {points.map((p, i) => (
            <circle key={i} cx={sx(p[0])} cy={sy(p[1])} r={5} fill={COLORS[state.labels[i]! % COLORS.length]} fillOpacity={0.85} />
          ))}
          {state.centroids.map((c, i) => (
            <g key={i}>
              <circle cx={sx(c[0])} cy={sy(c[1])} r={11} fill={COLORS[i % COLORS.length]} stroke="var(--ink)" strokeWidth={2.5} />
              <text x={sx(c[0])} y={r2(sy(c[1]) + 4)} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)">{i + 1}</text>
            </g>
          ))}
        </svg>
        <figcaption className="muted" style={{ fontSize: 14, marginTop: 10 }}>{caption ?? "Big circles are centroids. They start on the first k points. Each Step assigns every point to its nearest centroid, then moves each centroid to the mean of its points."}</figcaption>
      </div>
      <div aria-live="polite" data-testid="readout" style={{ display: "grid", gap: 12, alignContent: "start" }}>
        <label style={{ display: "grid", gap: 4 }}>
          <span style={{ display: "flex", justifyContent: "space-between" }}><span className="muted" style={{ fontSize: 14 }}>Clusters (k)</span><span className="mono" data-k="setting-k">{k}</span></span>
          <input type="range" min={1} max={6} step={1} value={k} onChange={(e) => { setK(Number(e.target.value)); setIteration(0); }} aria-label="Clusters (k)" data-testid="slider-k" />
        </label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="btn btn-primary btn-sm" data-testid="btn-step" onClick={() => setIteration((v) => v + 1)}>Step</button>
          <button type="button" className="btn btn-secondary btn-sm" data-testid="btn-run" onClick={() => setIteration(30)}>Run to the end</button>
          <button type="button" className="btn btn-ghost btn-sm" data-testid="btn-reset" onClick={() => setIteration(0)}>Reset</button>
        </div>
        {readouts.map(([name, v]) => (
          <div key={name} className="well" style={{ padding: "8px 12px", display: "flex", justifyContent: "space-between", gap: 8 }}>
            <span className="math" style={{ fontStyle: "italic" }}>{name}</span>
            <span className="mono" data-k={name}>{v}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
