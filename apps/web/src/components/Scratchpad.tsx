"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { TestResult } from "@nopelo/content-schema";
import { badCells, diffGrid, explainMismatch, parseGrid, scaleOf, shapeText, type Grid } from "@/lib/scratchpad";

export type TraceStep = { code: string; op: string; shape: number[]; comment?: string };
export type Trace = { state: "ready"; steps: TraceStep[] } | { state: "locked"; reason: "signin" | "solve" } | null;

const COLORS: Record<string, string> = { transpose: "var(--sky, #66a3ff)", matmul: "var(--sun, #ffd23f)", scale: "var(--mint, #8de0b6)", softmax: "var(--grape, #b79cff)" };
const fmt = (x: number) => (Number.isNaN(x) ? "NaN" : !Number.isFinite(x) ? (x > 0 ? "inf" : "-inf") : Number.isInteger(x) ? String(x) : Math.abs(x) < 0.005 && x !== 0 ? x.toExponential(0) : x.toFixed(2));

function Heat({ grid, scale, diff, label }: { grid: Grid; scale: { min: number; max: number }; diff?: boolean[] | null; label: string }) {
  const showText = grid.cols <= 8 && grid.rows <= 8;
  return (
    <div role="img" aria-label={`${label}, ${shapeText(grid)}`} style={{ display: "grid", gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))`, gap: 2, maxWidth: Math.min(440, grid.cols * 52) }}>
      {grid.data.map((x, i) => {
        const bad = !Number.isFinite(x);
        const t = bad ? 0 : (x - scale.min) / (scale.max - scale.min);
        return (
          <span
            key={i}
            className="mono"
            style={{
              aspectRatio: showText ? "1.5 / 1" : "1 / 1",
              display: "grid",
              placeItems: "center",
              fontSize: 12,
              borderRadius: 4,
              color: "#1a1a2e",
              background: bad ? "var(--danger, #ff6b6b)" : `color-mix(in srgb, var(--sky, #66a3ff) ${Math.round(12 + t * 88)}%, var(--panel))`,
              outline: diff?.[i] ? "2px solid var(--danger, #ff6b6b)" : undefined,
              outlineOffset: -2,
            }}
          >
            {showText || bad ? fmt(x) : null}
          </span>
        );
      })}
    </div>
  );
}

function Line({ a, b }: { a: Grid; b: Grid }) {
  const sc = scaleOf([a, b]);
  const W = 420;
  const H = 120;
  const pts = (g: Grid) => g.data.map((x, i) => (Number.isFinite(x) ? `${(i / Math.max(1, g.data.length - 1)) * W},${H - ((x - sc.min) / (sc.max - sc.min)) * (H - 8) - 4}` : null)).filter(Boolean).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Yours and expected as lines" style={{ background: "var(--sunk)", borderRadius: 8 }}>
      <polyline points={pts(b)} fill="none" stroke="var(--mint, #8de0b6)" strokeWidth="2.5" />
      <polyline points={pts(a)} fill="none" stroke="var(--accent, #ff8a65)" strokeWidth="2.5" strokeDasharray="5 3" />
    </svg>
  );
}

function Inspect({ result }: { result: TestResult }) {
  const yours = parseGrid(result.actual);
  const want = parseGrid(result.expected);
  const note = explainMismatch(yours, want);
  const diff = yours && want ? diffGrid(yours, want) : null;
  const bad = yours ? badCells(yours) : null;
  const scale = scaleOf([yours, want].filter((g): g is Grid => !!g));
  const long = yours && want && yours.shape.length === 1 && want.shape.length === 1 && yours.cols >= 9;
  return (
    <section className="box" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
        <strong style={{ fontSize: 15 }}>{result.name}</strong>
        {result.message && <span className="muted" style={{ fontSize: 12 }}>{result.message}</span>}
      </div>
      {note && (
        <p role="note" style={{ margin: 0, fontSize: 14, lineHeight: "20px", padding: "10px 12px", borderRadius: 10, background: "var(--danger-soft, rgba(255,107,107,.14))", border: "1px solid var(--danger, #ff6b6b)" }}>
          {note}
          {bad && bad.count > 0 && <> First at {bad.at.map(([r, c]) => `[${r}, ${c}]`).join(", ")}.</>}
        </p>
      )}
      {yours && want ? (
        long ? (
          <>
            <Line a={yours} b={want} />
            <span className="muted" style={{ fontSize: 12 }}>Dashed: yours · Solid: expected · {shapeText(yours)}</span>
          </>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div><span className="mat-label">Yours · {shapeText(yours)}</span><Heat grid={yours} scale={scale} diff={diff?.data} label="Yours" /></div>
            <div><span className="mat-label">Expected · {shapeText(want)}</span><Heat grid={want} scale={scale} label="Expected" /></div>
          </div>
        )
      ) : (
        <div className="mono" style={{ fontSize: 12, display: "flex", flexDirection: "column", gap: 4, overflowWrap: "anywhere" }}>
          <span>Yours: {result.actual ?? "-"}</span>
          <span>Expected: {result.expected ?? "-"}</span>
        </div>
      )}
    </section>
  );
}

function ShapeTrace({ trace, concept }: { trace: NonNullable<Trace>; concept: { track: string; id: string } }) {
  const [at, setAt] = useState(0);
  if (trace.state === "locked") {
    return (
      <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: "20px" }}>
        {trace.reason === "signin" ? <><Link href="/sign-in">Sign in</Link> and solve the Shapes step to see the trace here.</> : <>The trace appears once you have solved the <Link href={`/learn/${concept.track}/${concept.id}/shapes`}>Shapes step</Link>, so it never gives the answers away.</>}
      </p>
    );
  }
  const steps = trace.steps;
  const cur = steps[at]!;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
        {steps.map((s, i) => (
          <button key={i} type="button" onClick={() => setAt(i)} className="mono" aria-pressed={i === at} style={{ border: i === at ? "2px solid var(--ink)" : "1.5px solid var(--line)", borderRadius: 8, padding: "4px 8px", fontSize: 12, background: COLORS[s.op] ?? "var(--sunk)", color: "#1a1a2e", opacity: i <= at ? 1 : 0.45, cursor: "pointer" }}>
            {s.code.length > 16 ? s.code.slice(0, 15) + "…" : s.code}
            <br />
            {shapeText({ shape: s.shape, rows: 0, cols: 0, data: [] })}
          </button>
        ))}
      </div>
      <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13 }}>
        Step {at + 1} of {steps.length}
        <input type="range" min={0} max={steps.length - 1} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-label="Step" />
      </label>
      <p style={{ margin: 0, fontSize: 14, lineHeight: "20px" }}>
        <span className="mono">{cur.code}</span> has shape <strong>{shapeText({ shape: cur.shape, rows: 0, cols: 0, data: [] })}</strong>
        {cur.comment ? <span className="muted"> · {cur.comment}</span> : null}
      </p>
    </div>
  );
}

/** The left-hand scratch drawer: what your last Run produced, and the shape trace. Closes with Escape. */
export function Scratchpad({ open, onClose, results, trace, track, concept }: { open: boolean; onClose: () => void; results: TestResult[] | null; trace: Trace; track: string; concept: string }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  const failed = (results ?? []).filter((r) => !r.passed);
  return (
    <aside role="complementary" aria-label="Scratchpad" data-testid="scratchpad" className="card rise" style={{ position: "fixed", left: 0, top: 0, bottom: 0, width: 480, maxWidth: "100vw", zIndex: 55, margin: 0, borderRadius: "0 18px 18px 0", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <header style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderBottom: "1px solid var(--line)" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <strong style={{ fontSize: 18 }}>Scratchpad</strong>
          <span className="muted" style={{ fontSize: 12 }}>{results ? `From your last Run · ${results.length - failed.length} of ${results.length} sample tests pass` : "Run your code to fill this in"}</span>
        </div>
        <button ref={closeRef} type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Close Scratchpad" onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </header>
      <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        <h3 style={{ margin: 0, fontSize: 15 }}>Where your result differs</h3>
        {!results ? (
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>Nothing yet. Press Run, and any failing sample test shows up here with your values next to the expected ones.</p>
        ) : failed.length === 0 ? (
          <p style={{ margin: 0, fontSize: 14 }}>All sample tests passed, so there is nothing to inspect. Submit to try the hidden tests.</p>
        ) : (
          failed.slice(0, 5).map((r) => <Inspect key={r.name} result={r} />)
        )}
        {trace && (
          <>
            <h3 style={{ margin: "8px 0 0", fontSize: 15 }}>Shape trace</h3>
            <ShapeTrace trace={trace} concept={{ track, id: concept }} />
          </>
        )}
      </div>
    </aside>
  );
}
