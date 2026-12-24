"use client";

import { announce } from "./MomentHost";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Explainer, Paper } from "@nopelo/content-schema";
import { BayesDots } from "./BayesDots";
import { Contour2D } from "./Contour2D";
import { Curve2D } from "./Curve2D";
import { Attention } from "./Attention";
import { KMeans } from "./KMeans";
import { Sampler } from "./Sampler";
import { Descent } from "./Descent";
import { PaperCard } from "./PaperCard";
import { Optimisers } from "./Optimisers";
import { Distribution } from "./Distribution";
import { Matrix2D } from "./Matrix2D";
import { Sampling } from "./Sampling";
import { Vectors2D } from "./Vectors2D";

/** The "See it" step: text blocks around an interactive figure, then a nudge to the next step. */
export function ExplainerView({
  track,
  concept,
  explainer,
  paper,
  signedIn,
  nextHref,
  nextLabel,
}: {
  track: string;
  concept: string;
  explainer: Explainer;
  paper: Paper | null;
  signedIn: boolean;
  nextHref: string;
  nextLabel: string;
}) {
  // Opening the page is what counts as seeing it. The server ignores this for signed-out learners.
  const sent = useRef(false);
  useEffect(() => {
    if (!signedIn || sent.current) return;
    sent.current = true;
    void fetch("/api/exercise", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "explainer", track, concept }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((out) => announce(out?.moment))
      .catch(() => undefined);
  }, [signedIn, track, concept]);

  return (
    <div className="m-pad" style={{ maxWidth: 980, margin: "0 auto", width: "100%", padding: "8px 28px 64px", display: "grid", gap: 28 }}>
      <span className="fill f-mint" style={{ justifySelf: "start" }}>
        See it · about {explainer.minutes} minutes, no score
      </span>
      {paper && <PaperCard paper={paper} />}
      {explainer.blocks.map((b, i) => {
        switch (b.type) {
          case "text":
            return (
              <section key={i} style={{ display: "grid", gap: 12 }}>
                <h2 style={{ margin: 0, fontSize: 28 }}>{b.heading}</h2>
                {b.paragraphs.map((p, j) => (
                  <p key={j} style={{ margin: 0, fontSize: 17, lineHeight: "28px", maxWidth: 680 }}>{p}</p>
                ))}
                {b.formula ? (
                  <div className="well math" style={{ padding: "16px 20px", fontSize: 22 }} role="img" aria-label={b.formula}>
                    {b.formula}
                  </div>
                ) : null}
              </section>
            );
          case "vectors":
            return <Vectors2D key={i} variant={b.variant} a0={b.a} b0={b.b} caption={b.caption} />;
          case "distribution":
            return <Distribution key={i} kind={b.kind} n={b.n} p={b.p} mu={b.mu} sigma={b.sigma} heads={b.heads} caption={b.caption} />;
          case "descent":
            return <Descent key={i} fn={b.fn} x={b.x} lr={b.lr} caption={b.caption} />;
          case "optimisers":
            return <Optimisers key={i} lr={b.lr} beta={b.beta} caption={b.caption} />;
          case "attention":
            return <Attention key={i} tokens={b.tokens} seed={b.seed} causal={b.causal} caption={b.caption} />;
          case "kmeans":
            return <KMeans key={i} k={b.k} seed={b.seed} caption={b.caption} />;
          case "sampler":
            return <Sampler key={i} temperature={b.temperature} topK={b.topK} topP={b.topP} caption={b.caption} />;
          case "bayes":
            return <BayesDots key={i} prior={b.prior} sensitivity={b.sensitivity} falsePositive={b.falsePositive} caption={b.caption} />;
          case "sampling":
            return <Sampling key={i} kind={b.kind} seed={b.seed} caption={b.caption} />;
          case "contour":
            return <Contour2D key={i} fn={b.fn} x={b.x} y={b.y} caption={b.caption} />;
          case "curve":
            return <Curve2D key={i} fn={b.fn} x={b.x} h={b.h} caption={b.caption} />;
          case "matrix":
            return <Matrix2D key={i} matrix={b.matrix} x={b.x} dragX={b.dragX} caption={b.caption} />;
          case "facts":
            return (
              <section key={i} style={{ display: "grid", gap: 12 }}>
                <h2 style={{ margin: 0, fontSize: 24 }}>{b.heading}</h2>
                {b.intro ? <p style={{ margin: 0, maxWidth: 680, lineHeight: "26px" }}>{b.intro}</p> : null}
                <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))" }}>
                  {b.items.map((it) => (
                    <div key={it.title} className="box" style={{ padding: 16, display: "grid", gap: 6 }}>
                      <strong>{it.title}</strong>
                      <span className="mono muted">{it.detail}</span>
                    </div>
                  ))}
                </div>
              </section>
            );
          case "notation":
            return (
              <section key={i} style={{ display: "grid", gap: 12 }}>
                <h2 style={{ margin: 0, fontSize: 24 }}>{b.heading}</h2>
                <dl className="box" style={{ margin: 0, padding: "4px 18px" }}>
                  {b.items.map((it, k) => (
                    <div key={it.symbol} style={{ display: "flex", flexWrap: "wrap", gap: "4px 20px", padding: "10px 0", borderTop: k ? "1px solid var(--line)" : undefined }}>
                      <dt style={{ flex: "0 0 130px", fontFamily: "var(--font-math, Georgia), serif", fontSize: 18, fontWeight: 600 }}>{it.symbol}</dt>
                      <dd style={{ margin: 0, flex: "1 1 220px", lineHeight: "24px" }}>{it.meaning}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            );
          case "code":
            return (
              <section key={i} style={{ display: "grid", gap: 12 }}>
                <h2 style={{ margin: 0, fontSize: 24 }}>{b.heading}</h2>
                <pre className="code box" style={{ margin: 0, padding: 16, overflowX: "auto" }}>{b.code}</pre>
              </section>
            );
        }
      })}
      <div className="card" style={{ padding: 20, display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <span className="tile f-mint" style={{ width: 44, height: 44 }} aria-hidden="true">→</span>
        <div style={{ flex: 1, minWidth: 220 }}>
          <strong>Ready for the next step?</strong>
          <p className="muted" style={{ margin: "4px 0 0" }}>Seeing it once is not the same as doing it. The next step makes it stick.</p>
        </div>
        <Link href={nextHref} className="btn btn-primary btn-lg">{nextLabel}</Link>
      </div>
    </div>
  );
}
