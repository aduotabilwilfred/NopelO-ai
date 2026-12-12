"use client";

import { useState } from "react";
import { attentionWeights } from "@/lib/attnMath";

type Props = { tokens: string[]; seed: number; causal: boolean; caption?: string };

/** A heatmap of who attends to whom. Row i shows how token i spreads its attention over the tokens. */
export function Attention({ tokens, seed, causal: causal0, caption }: Props) {
  const [causal, setCausal] = useState(causal0);
  const [q, setQ] = useState(tokens.length - 1);
  const w = attentionWeights(tokens, seed, causal);
  const row = w[q];
  const best = row.indexOf(Math.max(...row));
  return (
    <figure className="card" style={{ padding: 20, margin: 0, display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }} data-testid="figure">
      <div>
        <div role="grid" aria-label="Attention weights: each row is a token and shows how much it attends to each column" style={{ display: "grid", gridTemplateColumns: `auto repeat(${tokens.length}, minmax(0, 1fr))`, gap: 3, alignItems: "stretch" }}>
          <span />
          {tokens.map((t, j) => <span key={j} className="muted mono" style={{ fontSize: 12, textAlign: "center", overflow: "hidden", textOverflow: "ellipsis" }}>{t}</span>)}
          {w.map((r, i) => (
            <div key={i} style={{ display: "contents" }}>
              <button type="button" onClick={() => setQ(i)} data-testid={`query-${i}`} aria-pressed={i === q} className="mono" style={{ fontSize: 12, textAlign: "right", background: "none", border: "none", cursor: "pointer", padding: "0 6px", color: i === q ? "var(--ink)" : "var(--muted)", fontWeight: i === q ? 700 : 400 }}>{tokens[i]}</button>
              {r.map((v, j) => (
                <div key={j} data-testid={`cell-${i}-${j}`} title={`${tokens[i]} → ${tokens[j]}: ${v.toFixed(3)}`} style={{ position: "relative", aspectRatio: "1", borderRadius: 6, background: "var(--sunk)", outline: i === q ? "2px solid var(--accent)" : "none" }}>
                  <div style={{ position: "absolute", inset: 0, borderRadius: 6, background: "var(--sky)", opacity: Math.round(v * 1000) / 1000 }} />
                  {causal && j > i ? <div style={{ position: "absolute", inset: 0, borderRadius: 6, background: "repeating-linear-gradient(45deg, var(--line) 0 2px, transparent 2px 6px)", opacity: 0.8 }} /> : null}
                </div>
              ))}
            </div>
          ))}
        </div>
        <figcaption className="muted" style={{ fontSize: 14, marginTop: 10 }}>{caption ?? "Each row is one token's attention. Brighter means more. Click a word on the left to inspect its row."}</figcaption>
      </div>
      <div aria-live="polite" data-testid="readout" style={{ display: "grid", gap: 12, alignContent: "start" }}>
        <label className="well" style={{ padding: "8px 12px", display: "flex", gap: 10, alignItems: "center", cursor: "pointer" }}>
          <input type="checkbox" checked={causal} onChange={(e) => setCausal(e.target.checked)} data-testid="toggle-causal" />
          <span>Causal mask (no peeking ahead)</span>
        </label>
        {([["query token", tokens[q]], ["attends most to", tokens[best]], ["weight there", row[best].toFixed(3)], ["row sum", row.reduce((a, b) => a + b, 0).toFixed(3)]] as [string, string][]).map(([k, v]) => (
          <div key={k} className="well" style={{ padding: "8px 12px", display: "flex", justifyContent: "space-between", gap: 8 }}>
            <span className="math" style={{ fontStyle: "italic" }}>{k}</span>
            <span className="mono" data-k={k}>{v}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
