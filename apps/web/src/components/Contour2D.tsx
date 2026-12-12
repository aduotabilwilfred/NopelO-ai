"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { LIMIT, SURFACES, bandParity, clampPoint, stepDownhill, type SurfaceName } from "@/lib/surfaceMath";

const S = 440, CELLS = 72;
/** Round chart coordinates so the server and the browser print identical numbers. */
const r2 = (v: number) => Math.round(v * 100) / 100;
const sx = (v: number) => r2(((v + LIMIT) / (2 * LIMIT)) * S);
const sy = (v: number) => r2(S - ((v + LIMIT) / (2 * LIMIT)) * S);
const n3 = (v: number) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(2);

function arrow(x: number, y: number, dx: number, dy: number, color: string, label: string) {
  const len = Math.hypot(dx, dy);
  if (len < 1e-9) return null;
  const k = Math.min(len * 0.4, 2.2) / len;
  const x1 = sx(x), y1 = sy(y), x2 = sx(x + dx * k), y2 = sy(y + dy * k);
  const a = Math.atan2(y2 - y1, x2 - x1);
  const head = (o: number) => `${x2 - 11 * Math.cos(a + o)},${y2 - 11 * Math.sin(a + o)}`;
  return (
    <g stroke={color} fill={color} strokeWidth={3} strokeLinecap="round">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <polygon points={`${x2},${y2} ${head(0.4)} ${head(-0.4)}`} stroke="none" />
      <text x={x2 + 8} y={y2 - 8} stroke="none" fontSize={16} fontStyle="italic" fontFamily="'STIX Two Text',serif">{label}</text>
    </g>
  );
}

/** A top-down view of a surface. Shaded bands are level curves. The arrows show the gradient and the downhill direction. */
export function Contour2D({ fn, x: x0, y: y0, caption }: { fn: SurfaceName; x: number; y: number; caption?: string }) {
  const s = SURFACES[fn];
  const [p, setP] = useState<[number, number]>([clampPoint(x0), clampPoint(y0)]);
  const [steps, setSteps] = useState(0);
  const ref = useRef<SVGSVGElement>(null);
  const [x, y] = p;
  const [gx, gy] = s.grad(x, y);

  const move = (ev: { clientX: number; clientY: number }) => {
    const r = ref.current!.getBoundingClientRect();
    setP([clampPoint(((ev.clientX - r.left) / r.width) * 2 * LIMIT - LIMIT), clampPoint(LIMIT - ((ev.clientY - r.top) / r.height) * 2 * LIMIT)]);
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
    const d = ({ ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, 0.25], ArrowDown: [0, -0.25] } as Record<string, number[]>)[e.key];
    if (!d) return;
    e.preventDefault();
    setP(([a, b]) => [clampPoint(a + d[0]), clampPoint(b + d[1])]);
  };

  const cell = (2 * LIMIT) / CELLS;
  const rects = [];
  for (let i = 0; i < CELLS; i++) for (let j = 0; j < CELLS; j++) {
    const cx = -LIMIT + (i + 0.5) * cell, cy = -LIMIT + (j + 0.5) * cell;
    rects.push(<rect key={`${i}-${j}`} x={sx(cx - cell / 2)} y={sy(cy + cell / 2)} width={S / CELLS + 0.5} height={S / CELLS + 0.5} fill="var(--outline)" fillOpacity={bandParity(s.f(cx, cy), s.band) ? 0.13 : 0.05} />);
  }

  const readouts: [string, string][] = [
    ["x", n3(x)], ["y", n3(y)], ["f(x, y)", n3(s.f(x, y))],
    ["∂f/∂x", n3(gx)], ["∂f/∂y", n3(gy)], ["steps taken", String(steps)],
  ];

  return (
    <figure className="card" style={{ padding: 20, margin: 0, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }} data-testid="figure">
      <div>
        <svg ref={ref} viewBox={`0 0 ${S} ${S}`} style={{ width: "100%", height: "auto", background: "var(--sunk)", borderRadius: 16, touchAction: "none" }} role="img" aria-label={`A top-down view of ${s.label} with its gradient and the downhill direction`}>
          {rects}
          <line x1={sx(-LIMIT)} x2={sx(LIMIT)} y1={sy(0)} y2={sy(0)} stroke="var(--muted)" strokeWidth={1.5} />
          <line x1={sx(0)} x2={sx(0)} y1={sy(-LIMIT)} y2={sy(LIMIT)} stroke="var(--muted)" strokeWidth={1.5} />
          {arrow(x, y, -gx, -gy, "var(--peach)", "−∇f")}
          {arrow(x, y, gx, gy, "var(--mint)", "∇f")}
          <circle cx={sx(x)} cy={sy(y)} r={11} fill="var(--accent)" stroke="var(--outline)" strokeWidth={2.5} tabIndex={0} role="slider" aria-label="Point on the surface" aria-valuetext={`(${n3(x)}, ${n3(y)})`} style={{ cursor: "grab", touchAction: "none" }} onPointerDown={down} onKeyDown={key} data-testid="surface-point" />
        </svg>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => { setP(([a, b]) => stepDownhill(fn, a, b)); setSteps((n) => n + 1); }} data-testid="step-downhill">Step downhill</button>
          <span style={{ flex: 1 }} />
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setP([clampPoint(x0), clampPoint(y0)]); setSteps(0); }}>Reset</button>
        </div>
        <figcaption className="muted" style={{ fontSize: 14, marginTop: 10 }}>
          {caption ?? "Drag the yellow point. The green arrow is the gradient, pointing straight uphill. Shaded bands are level curves: the gradient always crosses them at a right angle."}
        </figcaption>
      </div>
      <div aria-live="polite" data-testid="readout" style={{ display: "grid", gap: 10, alignContent: "start" }}>
        <div className="well math" style={{ padding: "8px 12px" }}>{s.label}</div>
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
