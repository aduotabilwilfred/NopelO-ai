"use client";

import { useState } from "react";
import { blownUp, loss, simulate, type Opt, type Pt } from "@/lib/optimMath";

const W = 560, H = 320, X0 = 5, Y0 = 2.45;
const sx = (v: number) => ((v + X0) / (2 * X0)) * W;
const sy = (v: number) => H / 2 - (v / Y0) * (H / 2);
const f3 = (v: number) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(3);
const LOOK: { kind: Opt; name: string; color: string }[] = [
  { kind: "gd", name: "gradient descent", color: "var(--sky)" },
  { kind: "momentum", name: "momentum", color: "var(--mint)" },
  { kind: "adam", name: "Adam", color: "var(--pink)" },
];

type Props = { lr: number; beta: number; caption?: string };

/** Three optimisers race down the same narrow valley from the same start. */
export function Optimisers({ lr: lr0, beta: beta0, caption }: Props) {
  const [lr, setLr] = useState(lr0), [beta, setBeta] = useState(beta0), [steps, setSteps] = useState(0);
  const runs = LOOK.map((o) => ({ ...o, path: simulate(o.kind, lr, beta, steps) }));
  const reset = () => setSteps(0);
  const slider = (name: string, value: number, set: (v: number) => void, min: number, max: number, step: number, id: string) => (
    <label style={{ display: "grid", gap: 4 }}>
      <span style={{ display: "flex", justifyContent: "space-between" }}><span className="muted" style={{ fontSize: 14 }}>{name}</span><span className="mono" data-k={`setting-${id}`}>{Math.round(value * 100) / 100}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => { set(Number(e.target.value)); reset(); }} aria-label={name} data-testid={`slider-${id}`} />
    </label>
  );
  return (
    <figure className="card" style={{ padding: 20, margin: 0, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }} data-testid="figure">
      <div>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", background: "var(--sunk)", borderRadius: 16 }} role="img" aria-label="Three optimisers racing down a narrow valley">
          {[1, 4, 9, 16].map((c) => <ellipse key={c} cx={sx(0)} cy={sy(0)} rx={(Math.sqrt(2 * c) / (2 * X0)) * W} ry={(Math.sqrt((2 * c) / 10) / Y0) * (H / 2)} fill="none" stroke="var(--line)" strokeWidth={1.5} />)}
          {runs.map((r) => {
            const pts = r.path.filter((p: Pt) => Math.abs(p[0]) < 60 && Math.abs(p[1]) < 60);
            const end = r.path[r.path.length - 1];
            return (
              <g key={r.kind}>
                <polyline points={pts.map((p) => `${sx(p[0])},${sy(p[1])}`).join(" ")} fill="none" stroke={r.color} strokeWidth={2.5} strokeOpacity={0.85} />
                {!blownUp(end) ? <circle cx={sx(end[0])} cy={sy(end[1])} r={6} fill={r.color} stroke="var(--outline)" strokeWidth={2} /> : null}
              </g>
            );
          })}
          <circle cx={sx(0)} cy={sy(0)} r={4} fill="var(--ink)" />
        </svg>
        <figcaption className="muted" style={{ fontSize: 14, marginTop: 10 }}>{caption ?? "All three start at the same point. Press Run 10 and watch which reaches the middle first."}</figcaption>
      </div>
      <div aria-live="polite" data-testid="readout" style={{ display: "grid", gap: 12, alignContent: "start" }}>
        {slider("Learning rate", lr, setLr, 0.01, 0.25, 0.01, "lr")}
        {slider("Momentum β", beta, setBeta, 0, 0.99, 0.01, "beta")}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="btn btn-primary btn-sm" data-testid="btn-step" onClick={() => setSteps((s) => s + 1)}>Step</button>
          <button type="button" className="btn btn-primary btn-sm" data-testid="btn-run" onClick={() => setSteps((s) => s + 10)}>Run 10</button>
          <button type="button" className="btn btn-ghost btn-sm" data-testid="btn-reset" onClick={reset}>Reset</button>
        </div>
        {runs.map((r) => {
          const end = r.path[r.path.length - 1];
          return (
            <div key={r.kind} className="well" style={{ padding: "8px 12px", display: "flex", justifyContent: "space-between", gap: 8 }}>
              <span className="math" style={{ fontStyle: "italic" }}><span style={{ color: r.color }}>●</span> {r.name} loss</span>
              <span className="mono" data-k={`${r.kind} loss`}>{blownUp(end) ? "blown up" : f3(loss(end))}</span>
            </div>
          );
        })}
        <div className="well" style={{ padding: "8px 12px", display: "flex", justifyContent: "space-between" }}>
          <span className="math" style={{ fontStyle: "italic" }}>steps taken</span><span className="mono" data-k="steps taken">{steps}</span>
        </div>
      </div>
    </figure>
  );
}
