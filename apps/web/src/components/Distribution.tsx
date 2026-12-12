"use client";

import { useState } from "react";
import { bernoulliLikelihood, binomPmf, normalCdf, normalPdf } from "@/lib/distMath";

const W = 560, H = 320, L = 44, R = 16, T = 16, B = 30;
/** Round chart coordinates so the server and the browser print identical numbers. */
const r2 = (v: number) => Math.round(v * 100) / 100;
const f3 = (v: number) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(3);

type Props = { kind: "binomial" | "normal" | "likelihood"; n: number; p: number; mu: number; sigma: number; heads: number; caption?: string };

/** A distribution you can reshape with sliders: the binomial, the normal, or the likelihood of a coin's bias. */
export function Distribution({ kind, n: n0, p: p0, mu: mu0, sigma: s0, heads, caption }: Props) {
  const [n, setN] = useState(n0), [p, setP] = useState(p0);
  const [mu, setMu] = useState(mu0), [sigma, setSigma] = useState(s0), [x, setX] = useState(mu0 + s0);
  const sx = (v: number, lo: number, hi: number) => r2(L + ((v - lo) / (hi - lo)) * (W - L - R));
  const sy = (v: number, top: number) => r2(H - B - (v / top) * (H - T - B));

  let plot: React.ReactNode, readouts: [string, string][], controls: React.ReactNode, label: string;
  const slider = (name: string, value: number, set: (v: number) => void, min: number, max: number, step: number, id: string) => (
    <label style={{ display: "grid", gap: 4 }}>
      <span style={{ display: "flex", justifyContent: "space-between" }}><span className="muted" style={{ fontSize: 14 }}>{name}</span><span className="mono" data-k={id}>{Math.round(value * 100) / 100}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} aria-label={name} data-testid={`slider-${id}`} />
    </label>
  );

  if (kind === "binomial") {
    const ks = Array.from({ length: n + 1 }, (_, k) => k);
    const pm = ks.map((k) => binomPmf(n, k, p));
    const top = Math.max(...pm) * 1.15 || 1;
    const mode = pm.indexOf(Math.max(...pm));
    const bw = (W - L - R) / (n + 1);
    label = `Binomial(n = ${n}, p = ${Math.round(p * 100) / 100})`;
    plot = (
      <>
        {ks.map((k) => <rect key={k} x={L + k * bw + 1} y={sy(pm[k], top)} width={Math.max(bw - 2, 1)} height={H - B - sy(pm[k], top)} fill="var(--sky)" fillOpacity={k === mode ? 1 : 0.6} />)}
        <text x={L} y={H - 8} fontSize={12} fill="var(--muted)">0</text>
        <text x={W - R - 14} y={H - 8} fontSize={12} fill="var(--muted)">{n}</text>
      </>
    );
    readouts = [["mean np", f3(n * p)], ["std √(np(1−p))", f3(Math.sqrt(n * p * (1 - p)))], ["most likely k", String(mode)], ["P(X = k)", f3(pm[mode])]];
    controls = <>{slider("Flips n", n, setN, 1, 40, 1, "n")}{slider("Chance of heads p", p, setP, 0, 1, 0.01, "p")}</>;
  } else if (kind === "normal") {
    const lo = -10, hi = 10, top = normalPdf(mu, mu, 0.5) * 1.1;
    const xs = Array.from({ length: 201 }, (_, i) => lo + (i * (hi - lo)) / 200);
    const path = xs.map((v, i) => `${i ? "L" : "M"}${sx(v, lo, hi)},${sy(normalPdf(v, mu, sigma), top)}`).join(" ");
    const band = xs.filter((v) => Math.abs(v - mu) <= sigma);
    const area = band.length ? `M${sx(band[0], lo, hi)},${sy(0, top)} ${band.map((v) => `L${sx(v, lo, hi)},${sy(normalPdf(v, mu, sigma), top)}`).join(" ")} L${sx(band[band.length - 1], lo, hi)},${sy(0, top)} Z` : "";
    label = `Normal(μ = ${Math.round(mu * 10) / 10}, σ = ${Math.round(sigma * 10) / 10})`;
    plot = (
      <>
        <path d={area} fill="var(--mint)" fillOpacity={0.3} />
        <path d={path} fill="none" stroke="var(--outline)" strokeWidth={3} />
        <line x1={sx(x, lo, hi)} x2={sx(x, lo, hi)} y1={T} y2={H - B} stroke="var(--accent)" strokeWidth={2.5} />
        <circle cx={sx(x, lo, hi)} cy={sy(normalPdf(x, mu, sigma), top)} r={6} fill="var(--accent)" stroke="var(--outline)" strokeWidth={2} />
      </>
    );
    readouts = [["z = (x − μ) / σ", f3((x - mu) / sigma)], ["pdf at x", f3(normalPdf(x, mu, sigma))], ["P(X ≤ x)", f3(normalCdf(x, mu, sigma))], ["within 1σ of μ", "68.3%"]];
    controls = <>{slider("Mean μ", mu, setMu, -4, 4, 0.1, "mu")}{slider("Spread σ", sigma, setSigma, 0.5, 3, 0.1, "sigma")}{slider("Point x", x, setX, -10, 10, 0.1, "x")}</>;
  } else {
    const ps = Array.from({ length: 101 }, (_, i) => i / 100);
    const lik = ps.map((q) => bernoulliLikelihood(q, heads, n0));
    const top = Math.max(...lik) * 1.15;
    const path = ps.map((q, i) => `${i ? "L" : "M"}${sx(q, 0, 1)},${sy(lik[i], top)}`).join(" ");
    const here = bernoulliLikelihood(p, heads, n0);
    label = `${heads} heads in ${n0} flips`;
    plot = (
      <>
        <line x1={sx(heads / n0, 0, 1)} x2={sx(heads / n0, 0, 1)} y1={T} y2={H - B} stroke="var(--mint)" strokeWidth={2} strokeDasharray="6 5" />
        <path d={path} fill="none" stroke="var(--outline)" strokeWidth={3} />
        <circle cx={sx(p, 0, 1)} cy={sy(here, top)} r={7} fill="var(--accent)" stroke="var(--outline)" strokeWidth={2} />
        <text x={L} y={H - 8} fontSize={12} fill="var(--muted)">p = 0</text>
        <text x={W - R - 30} y={H - 8} fontSize={12} fill="var(--muted)">p = 1</text>
      </>
    );
    readouts = [["p tried", f3(p)], ["likelihood L(p)", here.toExponential(2)], ["best p", f3(heads / n0)], ["log L(p)", p === 0 || p === 1 ? "−∞" : f3(Math.log(here))]];
    controls = slider("Chance of heads p", p, setP, 0, 1, 0.01, "p");
  }

  return (
    <figure className="card" style={{ padding: 20, margin: 0, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }} data-testid="figure">
      <div>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", background: "var(--sunk)", borderRadius: 16 }} role="img" aria-label={label}>
          <line x1={L} x2={L} y1={T} y2={H - B} stroke="var(--muted)" />
          <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="var(--muted)" />
          {plot}
        </svg>
        <figcaption className="muted" style={{ fontSize: 14, marginTop: 10 }}>{caption ?? "Move the sliders and watch the shape change."}</figcaption>
      </div>
      <div aria-live="polite" data-testid="readout" style={{ display: "grid", gap: 12, alignContent: "start" }}>
        <div className="well math" style={{ padding: "8px 12px" }}>{label}</div>
        {controls}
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
