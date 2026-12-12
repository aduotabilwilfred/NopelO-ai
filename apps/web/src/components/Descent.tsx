"use client";

import { useState } from "react";
import { descend, diverged, FUNS, type DescentFn } from "@/lib/descentMath";

const W = 560, H = 320, L = 44, R = 16, T = 16, B = 30;
/** Round chart coordinates so the server and the browser print identical numbers. */
const r2 = (v: number) => Math.round(v * 100) / 100;
const f3 = (v: number) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(3);

type Props = { fn: DescentFn; x: number; lr: number; caption?: string };

/** A point on a curve that steps downhill by `lr` times the slope each time you press a button. */
export function Descent({ fn, x: x0, lr: lr0, caption }: Props) {
  const { f, df, lo, hi, top } = FUNS[fn];
  const [start, setStart] = useState(x0);
  const [lr, setLr] = useState(lr0);
  const [steps, setSteps] = useState(0);
  const path = descend(fn, start, lr, steps);
  const x = path[path.length - 1];
  const blown = diverged(fn, x);
  const sx = (v: number) => r2(L + ((v - lo) / (hi - lo)) * (W - L - R));
  const sy = (v: number) => r2(H - B - (Math.min(Math.max(v, 0), top * 1.05) / (top * 1.05)) * (H - T - B));
  const xs = Array.from({ length: 241 }, (_, i) => lo + (i * (hi - lo)) / 240);
  const curve = xs.map((v, i) => `${i ? "L" : "M"}${sx(v)},${sy(f(v) - (fn === "bumpy" ? -1.8 : 0))}`).join(" ");
  const yOf = (v: number) => sy(f(v) - (fn === "bumpy" ? -1.8 : 0));
  const onChart = (v: number) => Number.isFinite(v) && v >= lo && v <= hi;
  const reset = () => setSteps(0);
  const slider = (name: string, value: number, set: (v: number) => void, min: number, max: number, step: number, id: string) => (
    <label style={{ display: "grid", gap: 4 }}>
      <span style={{ display: "flex", justifyContent: "space-between" }}><span className="muted" style={{ fontSize: 14 }}>{name}</span><span className="mono" data-k={`setting-${id}`}>{Math.round(value * 100) / 100}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => { set(Number(e.target.value)); reset(); }} aria-label={name} data-testid={`slider-${id}`} />
    </label>
  );
  const readouts: [string, string][] = [
    ["x", blown ? "off the chart" : f3(x)],
    ["f(x)", blown ? "huge" : f3(f(x))],
    ["slope f′(x)", blown ? "huge" : f3(df(x))],
    ["steps taken", String(steps)],
  ];
  return (
    <figure className="card" style={{ padding: 20, margin: 0, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }} data-testid="figure">
      <div>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", background: "var(--sunk)", borderRadius: 16 }} role="img" aria-label={`Gradient descent on ${fn === "bowl" ? "f(x) = x²" : "a curve with two valleys"}`}>
          <line x1={L} x2={L} y1={T} y2={H - B} stroke="var(--muted)" />
          <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="var(--muted)" />
          <path d={curve} fill="none" stroke="var(--outline)" strokeWidth={3} />
          {path.slice(0, -1).filter((v) => onChart(v)).map((v, i) => <circle key={i} cx={sx(v)} cy={yOf(v)} r={4} fill="var(--sky)" fillOpacity={0.7} />)}
          {onChart(x) ? <circle cx={sx(x)} cy={yOf(x)} r={8} fill="var(--accent)" stroke="var(--outline)" strokeWidth={2} /> : null}
        </svg>
        <figcaption className="muted" style={{ fontSize: 14, marginTop: 10 }}>{caption ?? "Press Step to move downhill. Change the learning rate and start again."}</figcaption>
      </div>
      <div aria-live="polite" data-testid="readout" style={{ display: "grid", gap: 12, alignContent: "start" }}>
        {slider("Learning rate", lr, setLr, 0.01, 1.2, 0.01, "lr")}
        {slider("Start x", start, setStart, lo + 0.5, hi - 0.5, 0.1, "x")}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="btn btn-primary btn-sm" data-testid="btn-step" onClick={() => setSteps((s) => s + 1)}>Step</button>
          <button type="button" className="btn btn-primary btn-sm" data-testid="btn-run" onClick={() => setSteps((s) => s + 10)}>Run 10</button>
          <button type="button" className="btn btn-ghost btn-sm" data-testid="btn-reset" onClick={reset}>Reset</button>
        </div>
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
