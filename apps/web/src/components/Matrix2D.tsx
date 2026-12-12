"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { applyMatrix, determinant, place, X_RANGE, Y_RANGE, type Vec } from "@/lib/vectorMath";

const OX = 100, OY = 320, U = 44, W = 520, H = 400;
const sx = (v: number) => OX + v * U;
const sy = (v: number) => OY - v * U;
const f1 = (v: number) => (Math.round(v * 10) / 10).toFixed(1).replace(/^-0\.0$/, "0.0");
const pt = (v: Vec) => `${sx(v.x)},${sy(v.y)}`;

function arrow(from: Vec, to: Vec, color: string, label: string) {
  const x1 = sx(from.x), y1 = sy(from.y), x2 = sx(to.x), y2 = sy(to.y);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const head = (a: number) => `${x2 - 12 * Math.cos(ang + a)},${y2 - 12 * Math.sin(ang + a)}`;
  return (
    <g stroke={color} fill={color} strokeWidth={3} strokeLinecap="round">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <polygon points={`${x2},${y2} ${head(0.4)} ${head(-0.4)}`} stroke="none" />
      <text x={x2 + 12} y={y2 - 10} stroke="none" fontSize={17} fontStyle="italic" fontFamily="'STIX Two Text',serif">{label}</text>
    </g>
  );
}

/** Drag the two columns of a 2 by 2 matrix. The unit square becomes a parallelogram and Ax follows. */
export function Matrix2D({ matrix, x, dragX = false, caption }: { matrix: [[number, number], [number, number]]; x: [number, number]; dragX?: boolean; caption?: string }) {
  const start = { c1: { x: matrix[0][0], y: matrix[1][0] }, c2: { x: matrix[0][1], y: matrix[1][1] } };
  const [c1, setC1] = useState<Vec>(start.c1);
  const [c2, setC2] = useState<Vec>(start.c2);
  const [snap, setSnap] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null);
  const [xs, setXs] = useState<Vec>({ x: x[0], y: x[1] });
  const xv = xs;
  const ax = applyMatrix(c1, c2, xv);
  const det = determinant(c1, c2);
  const sum = { x: c1.x + c2.x, y: c1.y + c2.y };

  const toPoint = (ev: { clientX: number; clientY: number }): Vec => {
    const r = svgRef.current!.getBoundingClientRect();
    return place({ x: ((((ev.clientX - r.left) / r.width) * W) - OX) / U, y: (OY - (((ev.clientY - r.top) / r.height) * H)) / U }, snap);
  };
  const startDrag = (set: (v: Vec) => void) => (e: PointerEvent<SVGElement>) => {
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const move = (ev: globalThis.PointerEvent) => set(toPoint(ev));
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
    set(place({ x: v.x + d[0], y: v.y + d[1] }, true));
  };
  const handle = (v: Vec, set: (v: Vec) => void, name: string, color: string) => (
    <circle cx={sx(v.x)} cy={sy(v.y)} r={11} fill={color} stroke="var(--outline)" strokeWidth={2.5} tabIndex={0} role="slider" aria-label={`Tip of ${name}`} aria-valuetext={`(${f1(v.x)}, ${f1(v.y)})`} style={{ cursor: "grab", touchAction: "none" }} onPointerDown={startDrag(set)} onKeyDown={nudge(v, set)} data-testid={`tip-${name}`} />
  );

  // In eigenvector mode: x and Ax are parallel when their cross product is 0, and then Ax = λx.
  const cross = xv.x * ax.y - xv.y * ax.x;
  const parallel = Math.abs(cross) < 1e-9 && (xv.x !== 0 || xv.y !== 0);
  const lambda = parallel ? (Math.abs(xv.x) > 1e-9 ? ax.x / xv.x : ax.y / xv.y) : null;
  const readouts: [string, string][] = dragX
    ? [
        ["A", `[[${f1(c1.x)}, ${f1(c2.x)}], [${f1(c1.y)}, ${f1(c2.y)}]]`],
        ["x", `(${f1(xv.x)}, ${f1(xv.y)})`],
        ["Ax", `(${f1(ax.x)}, ${f1(ax.y)})`],
        ["Ax ∥ x?", parallel ? "yes" : "no"],
        ["λ", lambda === null ? "—" : f1(lambda)],
      ]
    : [
    ["A", `[[${f1(c1.x)}, ${f1(c2.x)}], [${f1(c1.y)}, ${f1(c2.y)}]]`],
    ["x", `(${f1(xv.x)}, ${f1(xv.y)})`],
    ["row 1 · x", f1(ax.x)],
    ["row 2 · x", f1(ax.y)],
    ["Ax", `(${f1(ax.x)}, ${f1(ax.y)})`],
    ["det A", f1(det)],
  ];

  return (
    <figure className="card" style={{ padding: 20, margin: 0, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }} data-testid="figure">
      <div>
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", background: "var(--sunk)", borderRadius: 16, touchAction: "none" }} role="img" aria-label="A plane showing the unit square and where a matrix sends it">
          {Array.from({ length: X_RANGE[1] - X_RANGE[0] + 1 }, (_, i) => X_RANGE[0] + i).map((t) => (
            <line key={`v${t}`} x1={sx(t)} y1={sy(Y_RANGE[0])} x2={sx(t)} y2={sy(Y_RANGE[1])} stroke="var(--outline)" strokeOpacity={0.15} />
          ))}
          {Array.from({ length: Y_RANGE[1] - Y_RANGE[0] + 1 }, (_, i) => Y_RANGE[0] + i).map((t) => (
            <line key={`h${t}`} x1={sx(X_RANGE[0])} x2={sx(X_RANGE[1])} y1={sy(t)} y2={sy(t)} stroke="var(--outline)" strokeOpacity={0.15} />
          ))}
          <line x1={sx(X_RANGE[0])} x2={sx(X_RANGE[1])} y1={OY} y2={OY} stroke="var(--muted)" strokeWidth={1.5} />
          <line x1={OX} x2={OX} y1={sy(Y_RANGE[0])} y2={sy(Y_RANGE[1])} stroke="var(--muted)" strokeWidth={1.5} />
          <polygon points={`${pt({ x: 0, y: 0 })} ${pt({ x: 1, y: 0 })} ${pt({ x: 1, y: 1 })} ${pt({ x: 0, y: 1 })}`} fill="none" stroke="var(--muted)" strokeDasharray="5 5" />
          <polygon data-testid="image-square" points={`${pt({ x: 0, y: 0 })} ${pt(c1)} ${pt(sum)} ${pt(c2)}`} fill={det >= 0 ? "var(--sky)" : "var(--peach)"} fillOpacity={0.28} stroke="var(--outline)" strokeOpacity={0.5} />
          {arrow({ x: 0, y: 0 }, c1, "var(--sky)", dragX ? "" : "col 1")}
          {arrow({ x: 0, y: 0 }, c2, "var(--grape)", dragX ? "" : "col 2")}
          {(ax.x !== 0 || ax.y !== 0) && arrow({ x: 0, y: 0 }, ax, "var(--mint)", "Ax")}
          {dragX && (xv.x !== 0 || xv.y !== 0) && arrow({ x: 0, y: 0 }, xv, "var(--accent)", "x")}
          {dragX ? handle(xv, (v) => (v.x !== 0 || v.y !== 0) && setXs(v), "x", "var(--accent)") : (
            <>
              {handle(c1, setC1, "col1", "var(--sky)")}
              {handle(c2, setC2, "col2", "var(--grape)")}
            </>
          )}
        </svg>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12 }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setC1(start.c1); setC2(start.c2); setXs({ x: x[0], y: x[1] }); }}>Reset</button>
          <span style={{ flex: 1 }} />
          <span className="check">
            <button type="button" className="toggle" role="switch" aria-checked={snap} aria-label="Snap to grid" onClick={() => setSnap((s) => !s)} />
            Snap
          </span>
        </div>
        <figcaption className="muted" style={{ fontSize: 14, marginTop: 10 }}>
          {caption ?? "Drag the two round tips: they are the columns of the matrix. The dashed square is where it started."}
        </figcaption>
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
