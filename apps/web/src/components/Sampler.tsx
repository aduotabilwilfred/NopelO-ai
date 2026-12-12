"use client";

import { useState } from "react";
import { LOGITS, VOCAB, draw, entropyBits, processed } from "@/lib/samplerMath";

const W = 560, H = 300, L = 12, R = 12, T = 12, B = 44;
const r2 = (v: number) => Math.round(v * 100) / 100;
const f3 = (v: number) => v.toFixed(3);

type Props = { temperature: number; topK: number; topP: number; caption?: string };

/** The next-token probabilities after “the cat sat on the …”, reshaped by temperature, top-k and top-p. */
export function Sampler({ temperature: t0, topK: k0, topP: p0, caption }: Props) {
  const [temperature, setTemperature] = useState(t0), [topK, setTopK] = useState(k0), [topP, setTopP] = useState(p0);
  const [n, setN] = useState(0);
  const probs = processed(LOGITS, temperature, topK >= VOCAB.length ? 0 : topK, topP);
  const kept = probs.filter((v) => v > 0).length;
  const top = Math.max(...probs);
  const bw = (W - L - R) / VOCAB.length;
  const slider = (name: string, value: number, set: (v: number) => void, min: number, max: number, step: number, id: string, shown?: string) => (
    <label style={{ display: "grid", gap: 4 }}>
      <span style={{ display: "flex", justifyContent: "space-between" }}><span className="muted" style={{ fontSize: 14 }}>{name}</span><span className="mono" data-k={`setting-${id}`}>{shown ?? Math.round(value * 100) / 100}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => { set(Number(e.target.value)); setN(0); }} aria-label={name} data-testid={`slider-${id}`} />
    </label>
  );
  const last = n > 0 ? VOCAB[draw(probs, 1, n)] : "none yet";
  const readouts: [string, string][] = [["tokens kept", String(kept)], ["top probability", f3(top)], ["entropy (bits)", f3(entropyBits(probs))], ["last draw", last]];
  return (
    <figure className="card" style={{ padding: 20, margin: 0, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }} data-testid="figure">
      <div>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", background: "var(--sunk)", borderRadius: 16 }} role="img" aria-label="Next-token probabilities">
          <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="var(--muted)" />
          {VOCAB.map((w, i) => {
            const h = (probs[i] / Math.max(top, 0.0001)) * (H - T - B - 20);
            const x = r2(L + i * bw);
            const y = r2(H - B - h);
            return (
              <g key={w}>
                <rect x={x + 4} y={y} width={r2(bw - 8)} height={r2(h)} rx={6} fill={probs[i] > 0 ? "var(--sky)" : "var(--line)"} fillOpacity={probs[i] > 0 ? 1 : 0.4} />
                <text x={r2(x + bw / 2)} y={H - B + 18} textAnchor="middle" fontSize={13} fill={probs[i] > 0 ? "var(--ink)" : "var(--muted)"} fontFamily="var(--font-mono, monospace)">{w}</text>
                {probs[i] > 0 ? <text x={r2(x + bw / 2)} y={r2(y - 6)} textAnchor="middle" fontSize={12} fill="var(--muted)">{probs[i].toFixed(2)}</text> : null}
              </g>
            );
          })}
        </svg>
        <figcaption className="muted" style={{ fontSize: 14, marginTop: 10 }}>{caption ?? "Next-token probabilities after “the cat sat on the”. Grey tokens are cut and can never be drawn."}</figcaption>
      </div>
      <div aria-live="polite" data-testid="readout" style={{ display: "grid", gap: 12, alignContent: "start" }}>
        {slider("Temperature", temperature, setTemperature, 0.1, 2.5, 0.05, "temperature")}
        {slider("Top-k", topK, setTopK, 1, VOCAB.length, 1, "topk", topK >= VOCAB.length ? "off" : String(topK))}
        {slider("Top-p", topP, setTopP, 0.1, 1, 0.05, "topp", topP >= 1 ? "off" : String(Math.round(topP * 100) / 100))}
        <button type="button" className="btn btn-primary btn-sm" data-testid="btn-draw" onClick={() => setN((v) => v + 1)}>Draw a token</button>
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
