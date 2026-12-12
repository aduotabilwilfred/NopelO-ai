"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { angleDeg, cosine, dot, norm, place, project, unit, X_RANGE, Y_RANGE, type Vec } from "@/lib/vectorMath";

type Variant = "dot" | "cosine" | "length" | "unit";

const OX = 100;
const OY = 320;
const U = 44;
const W = 520;
const H = 400;
const sx = (v: number) => OX + v * U;
const sy = (v: number) => OY - v * U;
const f1 = (v: number) => (Math.round(v * 10) / 10).toFixed(1);
const f2 = (v: number) => (Math.round(v * 100) / 100).toFixed(2);
const vtext = (v: Vec) => `(${f1(v.x)}, ${f1(v.y)})`;

const STEPS = ["Ready", "Step 1 of 3: multiply the x parts", "Step 2 of 3: multiply the y parts", "Step 3 of 3: add them"];

function Arrow({ from, to, color, label, dashed }: { from: Vec; to: Vec; color: string; label?: string; dashed?: boolean }) {
  const x1 = sx(from.x), y1 = sy(from.y), x2 = sx(to.x), y2 = sy(to.y);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const head = (a: number) => `${x2 - 12 * Math.cos(ang + a)},${y2 - 12 * Math.sin(ang + a)}`;
  return (
    <g stroke={color} fill={color} strokeWidth={3} strokeLinecap="round">
      <line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={dashed ? "6 5" : undefined} />
      <polygon points={`${x2},${y2} ${head(0.4)} ${head(-0.4)}`} stroke="none" />
      {label ? (
        <text x={x2 + 12} y={y2 - 10} stroke="none" fontSize={18} fontStyle="italic" fontFamily="'STIX Two Text',serif">
          {label}
        </text>
      ) : null}
    </g>
  );
}

/**
 * The interactive figure for explainers: drag the round tips (or use the arrow keys) and the readouts follow.
 * Everything is drawn from two vectors in state; the maths lives in lib/vectorMath so it can be tested.
 */
export function Vectors2D({ variant, a0, b0, caption }: { variant: Variant; a0: [number, number]; b0?: [number, number]; caption?: string }) {
  const start = { a: { x: a0[0], y: a0[1] }, b: b0 ? { x: b0[0], y: b0[1] } : { x: 2, y: 3 } };
  const [a, setA] = useState<Vec>(start.a);
  const [b, setB] = useState<Vec>(start.b);
  const [snap, setSnap] = useState(true);
  const [showProj, setShowProj] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(0);
  const svgRef = useRef<SVGSVGElement>(null);
  const two = variant === "dot" || variant === "cosine";

  // Play swings b slowly round a so the sign of the dot product visibly flips.
  useEffect(() => {
    if (!playing || !two) return;
    const len = norm(start.b) || 3;
    const t0 = performance.now();
    const base = Math.atan2(start.b.y, start.b.x);
    const id = setInterval(() => {
      const ang = base + ((performance.now() - t0) / 1000) * 0.7;
      setB({ x: Math.max(X_RANGE[0], Math.min(X_RANGE[1], len * Math.cos(ang))), y: Math.max(Y_RANGE[0], Math.min(Y_RANGE[1], len * Math.sin(ang))) });
    }, 40);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, two]);

  const toPoint = (ev: { clientX: number; clientY: number }): Vec => {
    const r = svgRef.current!.getBoundingClientRect();
    const px = ((ev.clientX - r.left) / r.width) * W;
    const py = ((ev.clientY - r.top) / r.height) * H;
    return place({ x: (px - OX) / U, y: (OY - py) / U }, snap);
  };

  const startDrag = (set: (v: Vec) => void) => (e: PointerEvent<SVGElement>) => {
    e.preventDefault();
    setPlaying(false);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const move = (ev: globalThis.PointerEvent) => {
      const p = toPoint(ev);
      if (p.x !== 0 || p.y !== 0) set(p);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const nudge = (v: Vec, set: (v: Vec) => void) => (e: KeyboardEvent) => {
    const d = ({ ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, 0.5], ArrowDown: [0, -0.5] } as Record<string, number[]>)[e.key];
    if (!d) return;
    e.preventDefault();
    const n = place({ x: v.x + d[0], y: v.y + d[1] }, true);
    if (n.x !== 0 || n.y !== 0) set(n);
  };

  const reset = () => {
    setPlaying(false);
    setA(start.a);
    setB(start.b);
    setStep(0);
  };

  const d = dot(a, b);
  const la = norm(a), lb = norm(b);
  const cos = cosine(a, b);
  const proj = project(b, a);
  const u = unit(a);

  // Angle arc between a and b.
  const angA = Math.atan2(a.y, a.x), angB = Math.atan2(b.y, b.x);
  let diff = angB - angA;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  const R = 38;
  const arc = `M${OX} ${OY} L${OX + R * Math.cos(angA)} ${OY - R * Math.sin(angA)} A${R} ${R} 0 0 ${diff > 0 ? 0 : 1} ${OX + R * Math.cos(angB)} ${OY - R * Math.sin(angB)} Z`;

  const ticks: number[] = [];
  for (let i = Math.ceil(X_RANGE[0]); i <= X_RANGE[1]; i++) ticks.push(i);

  const readouts: [string, string][] =
    variant === "dot"
      ? [["a", vtext(a)], ["b", vtext(b)], ["a · b", f1(d)], ["|a| |b|", f2(la * lb)], ["cos θ", f2(cos)], ["θ", `${Math.round(angleDeg(a, b))}°`]]
      : variant === "cosine"
        ? [["a", vtext(a)], ["b", vtext(b)], ["a · b", f1(d)], ["|a| |b|", f2(la * lb)], ["cos θ", f2(cos)], ["θ", `${Math.round(angleDeg(a, b))}°`]]
        : variant === "length"
          ? [["v", vtext(a)], ["v₁²", f2(a.x * a.x)], ["v₂²", f2(a.y * a.y)], ["sum", f2(a.x * a.x + a.y * a.y)], ["|v|", f2(la)]]
          : [["v", vtext(a)], ["|v|", f2(la)], ["v̂", u ? `(${f2(u.x)}, ${f2(u.y)})` : "—"], ["|v̂|", u ? "1.00" : "—"]];

  const aName = two ? "a" : "v";
  const handle = (v: Vec, set: (v: Vec) => void, name: string, color: string) => (
    <circle
      cx={sx(v.x)}
      cy={sy(v.y)}
      r={11}
      fill={color}
      stroke="var(--outline)"
      strokeWidth={2.5}
      tabIndex={0}
      role="slider"
      aria-label={`Tip of vector ${name}`}
      aria-valuetext={vtext(v)}
      style={{ cursor: "grab", touchAction: "none" }}
      onPointerDown={startDrag(set)}
      onKeyDown={nudge(v, set)}
      data-testid={`tip-${name}`}
    />
  );

  return (
    <figure className="card" style={{ padding: 20, margin: 0, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }} data-testid="figure">
      <div>
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", background: "var(--sunk)", borderRadius: 16, touchAction: "none" }} role="img" aria-label="A plane with vector arrows you can drag">
          {ticks.map((t) => (
            <g key={t} stroke="var(--outline)" strokeOpacity={0.15}>
              <line x1={sx(t)} y1={sy(Y_RANGE[0])} x2={sx(t)} y2={sy(Y_RANGE[1])} />
            </g>
          ))}
          {[-1, 0, 1, 2, 3, 4, 5, 6, 7].map((t) => (
            <line key={t} x1={sx(X_RANGE[0])} x2={sx(X_RANGE[1])} y1={sy(t)} y2={sy(t)} stroke="var(--outline)" strokeOpacity={0.15} />
          ))}
          <line x1={sx(X_RANGE[0])} x2={sx(X_RANGE[1])} y1={OY} y2={OY} stroke="var(--muted)" strokeWidth={1.5} />
          <line x1={OX} x2={OX} y1={sy(Y_RANGE[0])} y2={sy(Y_RANGE[1])} stroke="var(--muted)" strokeWidth={1.5} />

          {two && la > 0 && showProj ? (
            <g>
              <line x1={sx(b.x)} y1={sy(b.y)} x2={sx(proj.x)} y2={sy(proj.y)} stroke="var(--muted)" strokeDasharray="5 5" />
              <line x1={OX} y1={OY} x2={sx(proj.x)} y2={sy(proj.y)} stroke="var(--mint)" strokeWidth={6} strokeLinecap="round" strokeOpacity={0.8} />
            </g>
          ) : null}
          {two && la > 0 && lb > 0 ? <path d={arc} fill="var(--peach)" fillOpacity={0.45} stroke="none" /> : null}
          {variant === "length" ? (
            <g stroke="var(--muted)" strokeDasharray="5 5" fill="none">
              <line x1={OX} y1={OY} x2={sx(a.x)} y2={OY} />
              <line x1={sx(a.x)} y1={OY} x2={sx(a.x)} y2={sy(a.y)} />
            </g>
          ) : null}
          {variant === "unit" ? <circle cx={OX} cy={OY} r={U} fill="none" stroke="var(--muted)" strokeDasharray="5 5" /> : null}

          <Arrow from={{ x: 0, y: 0 }} to={a} color="var(--sky)" label={aName} />
          {two ? <Arrow from={{ x: 0, y: 0 }} to={b} color="var(--grape)" label="b" /> : null}
          {variant === "unit" && u ? <Arrow from={{ x: 0, y: 0 }} to={u} color="var(--mint)" label="v̂" /> : null}
          {handle(a, setA, aName, "var(--sky)")}
          {two ? handle(b, setB, "b", "var(--grape)") : null}
        </svg>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, marginTop: 12 }}>
          {two ? (
            <button type="button" className="btn btn-accent btn-sm" aria-pressed={playing} onClick={() => setPlaying((p) => !p)}>
              {playing ? "Pause" : "Play"}
            </button>
          ) : null}
          <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
            Reset
          </button>
          <span style={{ flex: 1 }} />
          {two ? (
            <span className="check">
              <button type="button" className="toggle" role="switch" aria-checked={showProj} aria-label="Show projection" onClick={() => setShowProj((s) => !s)} />
              Projection
            </span>
          ) : null}
          <span className="check">
            <button type="button" className="toggle" role="switch" aria-checked={snap} aria-label="Snap to grid" onClick={() => setSnap((s) => !s)} />
            Snap
          </span>
        </div>
        <figcaption className="muted" style={{ fontSize: 14, marginTop: 10 }}>
          {caption ?? "Drag the round tips, or focus one and use the arrow keys."}
        </figcaption>
      </div>

      <div style={{ display: "grid", gap: 14, alignContent: "start" }}>
        <div aria-live="polite" data-testid="readout" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {readouts.map(([k, v]) => (
            <div key={k} className="well" style={{ padding: "8px 12px", display: "flex", justifyContent: "space-between", gap: 8 }}>
              <span className="math" style={{ fontStyle: "italic" }}>{k}</span>
              <span className="mono" data-k={k}>{v}</span>
            </div>
          ))}
        </div>
        {variant === "dot" ? (
          <div className="well" style={{ padding: 14, display: "grid", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <strong>Step through the sum</strong>
              <span className="mono muted" style={{ fontSize: 13 }} data-testid="step-label">{STEPS[step]}</span>
            </div>
            <div className="mono" style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
              <span style={{ background: step === 1 ? "var(--accent)" : undefined, color: step === 1 ? "#1a1a2e" : undefined, borderRadius: 8, padding: "2px 6px" }}>
                {f1(a.x)} × {f1(b.x)}
              </span>
              <span>+</span>
              <span style={{ background: step === 2 ? "var(--accent)" : undefined, color: step === 2 ? "#1a1a2e" : undefined, borderRadius: 8, padding: "2px 6px" }}>
                {f1(a.y)} × {f1(b.y)}
              </span>
              <span>=</span>
              <span style={{ background: step === 3 ? "var(--accent)" : undefined, color: step === 3 ? "#1a1a2e" : undefined, borderRadius: 8, padding: "2px 6px" }}>{f1(d)}</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="btn btn-secondary btn-sm" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
                Back
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setStep((s) => (s + 1) % 4)}>
                Step
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </figure>
  );
}
