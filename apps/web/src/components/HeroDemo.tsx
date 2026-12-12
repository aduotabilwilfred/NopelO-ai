"use client";

import { useEffect, useRef, useState } from "react";

type Phase = "idle" | "running" | "done";

const rows: [string, string][] = [
  ["rows_sum_to_one", "(4, 3) · 0.4 ms"],
  ["stable_for_large_logits", "(2, 5) · 0.3 ms"],
  ["matches_reference", "(64, 10) · 1.1 ms"],
];

const L = (n: number, children: React.ReactNode, hl = false) => (
  <div style={{ display: "flex", background: hl ? "var(--brand-soft)" : undefined }}>
    <span style={{ width: 44, textAlign: "right", paddingRight: 16, color: "var(--sx-com)", flex: "none" }}>{n}</span>
    <span style={{ whiteSpace: "pre" }}>{children}</span>
  </div>
);

/** A canned softmax example that shows what a graded problem feels like. It does not run learner code. */
export function HeroDemo() {
  const [phase, setPhase] = useState<Phase>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function run() {
    setPhase("running");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPhase("done"), 650);
  }

  return (
    <div style={{ background: "color-mix(in srgb, var(--panel) 80%, transparent)", border: "2.5px solid var(--outline)", borderRadius: 24, boxShadow: "var(--float)", overflow: "hidden" }}>
      <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div className="math" style={{ fontSize: 20 }}>
          <i>softmax</i>(<i>x</i>)<sub style={{ fontSize: 13 }}><i>i</i></sub> = e<sup style={{ fontSize: 12 }}><i>x<sub>i</sub></i> − max <i>x</i></sup> / Σ<sub style={{ fontSize: 11 }}><i>j</i></sub> e<sup style={{ fontSize: 12 }}><i>x<sub>j</sub></i> − max <i>x</i></sup>
        </div>
        <span className="fill f-mint">Beginner</span>
      </div>
      <div className="code" style={{ padding: "16px 0", background: "color-mix(in srgb, var(--editor) 60%, transparent)" }}>
        {L(1, <><span className="kw">import</span> numpy <span className="kw">as</span> np</>)}
        {L(2, " ")}
        {L(3, <><span className="kw">def</span> <span className="fn">softmax</span>(x: <span className="ty">np.ndarray</span>) -&gt; <span className="ty">np.ndarray</span>:</>)}
        {L(4, <span className="co">    # x: (N, C) logits -&gt; (N, C) probabilities</span>)}
        {L(5, <>    shifted = x - x.<span className="fn">max</span>(axis=<span className="nu">-1</span>, keepdims=<span className="kw">True</span>)</>, true)}
        {L(6, <>    exps = np.<span className="fn">exp</span>(shifted)</>)}
        {L(7, <>    <span className="kw">return</span> exps / exps.<span className="fn">sum</span>(axis=<span className="nu">-1</span>, keepdims=<span className="kw">True</span>)</>)}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 16px", borderTop: "1px solid var(--line)", flexWrap: "wrap" }}>
        <span className="mono muted" style={{ fontSize: 13 }}>Example problem, not a live editor</span>
        <button type="button" onClick={run} className="btn btn-primary btn-sm">
          {phase === "done" ? "Run again" : "Run tests"}
        </button>
      </div>
      <div style={{ borderTop: "1px solid var(--line)", padding: "14px 16px", minHeight: 160 }} aria-live="polite">
        {phase === "idle" && (
          <div className="muted" style={{ height: 130, display: "grid", placeItems: "center", textAlign: "center", fontSize: 14, border: "1.5px dashed var(--line)", borderRadius: 16 }}>
            Press Run tests to see how a problem is checked.
          </div>
        )}
        {phase === "running" && (
          <div className="mono muted" style={{ height: 130, display: "grid", placeItems: "center", fontSize: 13 }}>Running 3 tests…</div>
        )}
        {phase === "done" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="pop" style={{ background: "var(--success-soft)", borderRadius: 12, padding: "8px 12px", fontSize: 14, fontWeight: 700 }}>
              3 of 3 tests passed
            </div>
            {rows.map(([name, meta], i) => (
              <div key={name} className={`pop d${i + 1} mono`} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "2px 12px" }}>
                <span style={{ color: "var(--success)" }}>✓ {name}</span>
                <span className="muted">{meta}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
