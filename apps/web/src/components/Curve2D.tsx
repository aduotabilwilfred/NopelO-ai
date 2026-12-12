"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { CURVES, clampX, secantSlope, type CurveName } from "@/lib/curveMath";

const W = 560, H = 380, L = 44, R = 20, T = 20, B = 30;
const STEPS = [1, 0.5, 0.1, 0.01];
/** Round chart coordinates so the server and the browser print identical numbers. */
const r2 = (v: number) => Math.round(v * 100) / 100;
const num = (v: number) => (Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(3));

/** Drag a point along a curve. A secant through the point and its neighbour at distance h turns into the tangent as h shrinks. */
export function Curve2D({ fn, x: x0, h: h0, caption }: { fn: CurveName; x: number; h: number; caption?: string }) {
  const c = CURVES[fn];
  const [x, setX] = useState(clampX(fn, x0));
  const [h, setH] = useState(h0);
  const ref = useRef<SVGSVGElement>(null);
  const [xlo, xhi] = c.xr, [ylo, yhi] = c.yr;
  const sx = (v: number) => r2(L + ((v - xlo) / (xhi - xlo)) * (W - L - R));
  const sy = (v: number) => r2(H - B - ((v - ylo) / (yhi - ylo)) * (H - T - B));
  const fx = c.f(x), slope = secantSlope(c.f, x, h), exact = c.df(x);
  const inside = (v: number) => Number.isFinite(v) && v >= ylo - 50 && v <= yhi + 50;

  const path = Array.from({ length: 241 }, (_, i) => xlo + ((xhi - xlo) * i) / 240)
    .filter((v) => Number.isFinite(c.f(v)) && c.f(v) >= ylo - 1 && c.f(v) <= yhi + 1)
    .map((v, i) => `${i ? "L" : "M"}${sx(v)},${sy(c.f(v))}`).join(" ");
  const line = (m: number) => ({ x1: sx(xlo), y1: sy(fx + m * (xlo - x)), x2: sx(xhi), y2: sy(fx + m * (xhi - x)) });

  const move = (ev: { clientX: number }) => {
    const r = ref.current!.getBoundingClientRect();
    const px = ((ev.clientX - r.left) / r.width) * W;
    setX(clampX(fn, xlo + ((px - L) / (W - L - R)) * (xhi - xlo)));
  };
  const down = (e: PointerEvent<SVGElement>) => {
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const m = (ev: globalThis.PointerEvent) => move(ev);
    const up = () => { window.removeEventListener("pointermove", m); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", m);
    window.addEventListener("pointerup", up);
  };
  const key = (e: KeyboardEvent) => {
    const d = ({ ArrowLeft: -1, ArrowRight: 1 } as Record<string, number>)[e.key];
    if (!d) return;
    e.preventDefault();
    setX((v) => clampX(fn, v + (d * (xhi - xlo)) / 48));
  };

  const readouts: [string, string][] = [
    ["x", num(x)],
    ["f(x)", num(fx)],
    ["step h", String(h)],
    ["secant slope", num(slope)],
    ["true slope f′(x)", num(exact)],
    ["gap", num(Math.abs(slope - exact))],
  ];

  return (
    <figure className="card" style={{ padding: 20, margin: 0, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }} data-testid="figure">
      <div>
        <svg ref={ref} viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", background: "var(--sunk)", borderRadius: 16, touchAction: "none" }} role="img" aria-label={`The curve ${c.label} with a secant and the tangent line`}>
          {xlo <= 0 && xhi >= 0 && <line x1={sx(0)} x2={sx(0)} y1={T} y2={H - B} stroke="var(--muted)" strokeWidth={1.5} />}
          {ylo <= 0 && yhi >= 0 && <line x1={L} x2={W - R} y1={sy(0)} y2={sy(0)} stroke="var(--muted)" strokeWidth={1.5} />}
          <path d={path} fill="none" stroke="var(--outline)" strokeWidth={3} />
          <line {...line(exact)} stroke="var(--mint)" strokeWidth={2.5} strokeDasharray="7 6" data-testid="tangent" clipPath="url(#plot)" />
          {inside(c.f(x + h)) && <line {...line(slope)} stroke="var(--grape)" strokeWidth={3} data-testid="secant" clipPath="url(#plot)" />}
          <clipPath id="plot"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
          {x + h <= xhi && inside(c.f(x + h)) && <circle cx={sx(x + h)} cy={sy(c.f(x + h))} r={6} fill="var(--grape)" stroke="var(--outline)" strokeWidth={2} />}
          <circle cx={sx(x)} cy={sy(fx)} r={11} fill="var(--accent)" stroke="var(--outline)" strokeWidth={2.5} tabIndex={0} role="slider" aria-label="Point on the curve" aria-valuetext={`x = ${num(x)}`} style={{ cursor: "grab", touchAction: "none" }} onPointerDown={down} onKeyDown={key} data-testid="curve-point" />
        </svg>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
          <span className="muted" style={{ fontSize: 14 }}>Step h</span>
          {STEPS.map((s) => (
            <button key={s} type="button" className={`btn btn-sm ${s === h ? "btn-primary" : "btn-ghost"}`} aria-pressed={s === h} onClick={() => setH(s)} data-testid={`h-${s}`}>{s}</button>
          ))}
          <span style={{ flex: 1 }} />
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setX(clampX(fn, x0)); setH(h0); }}>Reset</button>
        </div>
        <figcaption className="muted" style={{ fontSize: 14, marginTop: 10 }}>
          {caption ?? "Drag the yellow point along the curve. The purple line joins it to a neighbour h away; the dashed green line is the tangent."}
        </figcaption>
      </div>
      <div aria-live="polite" data-testid="readout" style={{ display: "grid", gap: 10, alignContent: "start" }}>
        <div className="well math" style={{ padding: "8px 12px" }}>{c.label}</div>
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
