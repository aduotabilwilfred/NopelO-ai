"use client";

import { announce } from "./MomentHost";
import Link from "next/link";
import { Fragment, useRef, useState } from "react";
import type { PublicShape } from "@/lib/exercisePublic";
import { Banner } from "./formBits";

type StepVerdict = { filled: boolean; correct: boolean; explain?: string; cells: boolean[] };
type Verdict = { steps: Record<string, StepVerdict>; correct: number; total: number; solved: boolean };

const punct = (t: string, size = 22) => (
  <span className="mono" style={{ fontSize: size, color: "var(--muted)" }}>
    {t}
  </span>
);

export function ShapeExercise({
  track,
  concept,
  exercise,
  signedIn,
  nextHref,
  nextLabel,
}: {
  track: string;
  concept: string;
  exercise: PublicShape;
  signedIn: boolean;
  nextHref: string | null;
  nextLabel: string;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const refs = useRef<Record<string, HTMLInputElement | null>>({});

  const solvable = exercise.steps.flatMap((s, i) => (s.given ? [] : [i]));
  const order = solvable.flatMap((i) => Array.from({ length: exercise.steps[i].dims }, (_, d) => `${i}_${d}`));
  const filledSteps = solvable.filter((i) => Array.from({ length: exercise.steps[i].dims }).every((_, d) => (values[`${i}_${d}`] ?? "").trim() !== "")).length;

  async function check() {
    setChecking(true);
    setError("");
    try {
      const res = await fetch("/api/exercise", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: "shape", track, concept, answers: values }),
      });
      if (res.status === 429) throw new Error("Slow down a little. Try again in a minute.");
      if (!res.ok) throw new Error("We could not check that just now. Please try again.");
      const out = (await res.json()) as Verdict & { moment?: Parameters<typeof announce>[0] };
      setVerdict(out);
      announce(out.moment);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setChecking(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent, key: string) {
    if (e.key === "Enter") {
      e.preventDefault();
      void check();
    }
    // A comma is the natural way to say "next box" when typing a shape such as 2, 8, 64.
    if (e.key === ",") {
      e.preventDefault();
      refs.current[order[order.indexOf(key) + 1]]?.focus();
    }
  }

  const score = verdict?.correct ?? 0;
  const total = solvable.length;

  return (
    <>
      <div style={{ padding: "28px 28px 8px", maxWidth: 980, margin: "0 auto", width: "100%", display: "flex", gap: 32, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 560px", minWidth: 0, display: "flex", flexDirection: "column", gap: 18 }}>
          <div>
            <h2 style={{ margin: "0 0 6px", fontSize: 24 }}>{exercise.title}</h2>
            <p className="muted" style={{ margin: 0, fontSize: 16, lineHeight: "24px" }}>{exercise.instructions}</p>
          </div>

          <ol style={{ margin: 0, padding: 0 }}>
            {exercise.steps.map((st, i) => {
              const v = verdict?.steps[String(i)];
              const bad = v?.filled && !v.correct;
              return (
                <li key={i} style={{ listStyle: "none" }}>
                  <div className={st.given ? "well" : "box"} style={{ padding: "16px 18px", border: st.given ? "2.5px solid var(--outline)" : undefined }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                      <span className="mono" style={{ width: 26, height: 26, borderRadius: 99, background: "var(--sunk)", display: "grid", placeItems: "center", fontSize: 12, flex: "none" }}>
                        {i}
                      </span>
                      <div style={{ flex: "1 1 160px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                        <code className="mono" style={{ fontSize: 15 }}>{st.code}</code>
                        {st.comment && <span className="mono co" style={{ fontSize: 12 }}># {st.comment}</span>}
                      </div>
                      <span className="chip mono">{st.op}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }} role="group" aria-label={`Shape after step ${i}`}>
                        {punct("(")}
                        {Array.from({ length: st.dims }).map((_, d) => {
                          const key = `${i}_${d}`;
                          const val = values[key] ?? "";
                          return (
                            <Fragment key={key}>
                              {d > 0 && punct(",", 20)}
                              {st.given ? (
                                <span className="cell" style={{ width: 60 }}>{st.shape![d]}</span>
                              ) : (
                                <input
                                  ref={(el) => {
                                    refs.current[key] = el;
                                  }}
                                  className={`cell-in ${val.trim() ? "filled" : ""} ${v?.filled ? (v.cells[d] ? "ok" : "bad") : ""}`}
                                  style={{ width: 60 }}
                                  inputMode="numeric"
                                  autoComplete="off"
                                  aria-label={`Step ${i} dimension ${d + 1}`}
                                  value={val}
                                  onChange={(e) => {
                                    setValues((prev) => ({ ...prev, [key]: e.target.value }));
                                    setVerdict(null);
                                  }}
                                  onKeyDown={(e) => onKeyDown(e, key)}
                                />
                              )}
                            </Fragment>
                          );
                        })}
                        {punct(")")}
                      </div>
                      <span style={{ width: 110, display: "flex", justifyContent: "flex-end" }}>
                        {st.given ? (
                          <span className="chip">given</span>
                        ) : v?.correct ? (
                          <span className="status s-ok pop">Right</span>
                        ) : bad ? (
                          <span className="status s-bad pop">Check this</span>
                        ) : null}
                      </span>
                    </div>
                    {bad && v?.explain && (
                      <div className="rise" style={{ marginTop: 10, display: "flex", gap: 10, background: "var(--danger-soft)", borderRadius: 12, padding: "10px 14px", fontSize: 14, lineHeight: "20px" }}>
                        <span className="fill f-pink">{st.op}</span>
                        <span>{v.explain}</span>
                      </div>
                    )}
                  </div>
                  {i < exercise.steps.length - 1 && (
                    <div aria-hidden="true" style={{ display: "flex", justifyContent: "center", height: 26, alignItems: "center", color: "var(--muted)" }}>
                      ↓
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          {verdict?.solved && (
            <Banner kind="ok">
              <strong>Every shape is right.</strong> {signedIn ? "This step is saved." : <><Link href="/sign-up">Create an account</Link> to keep your progress.</>}
            </Banner>
          )}
          {error && <p role="alert" className="errtext" style={{ margin: 0 }}>{error}</p>}
        </div>

        <aside style={{ flex: "0 1 280px", minWidth: 240, display: "flex", flexDirection: "column", gap: 14 }}>
          {exercise.rules.length > 0 && (
            <div className="box" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
              <strong style={{ fontSize: 15 }}>Shape rules</strong>
              {exercise.rules.map((r) => (
                <div key={r.op} style={{ fontSize: 14, lineHeight: "20px" }}>
                  <span className={`fill f-${r.color}`}>{r.op}</span>
                  <div className="mono muted" style={{ marginTop: 4, fontSize: 12.5 }}>{r.rule}</div>
                </div>
              ))}
            </div>
          )}
          <div className="box" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
              <strong>Score</strong>
              <span className="mono" data-testid="shape-score">{score} of {total}</span>
            </div>
            <div className="bar">
              <span style={{ width: `${total ? (score / total) * 100 : 0}%`, background: "var(--success)" }} />
            </div>
          </div>
        </aside>
      </div>

      <div className="gfoot" role="group" aria-label="Exercise actions" style={{ marginTop: "auto" }}>
        <button type="button" className="btn btn-primary" onClick={check} disabled={checking || filledSteps === 0}>
          {checking ? "Checking…" : "Check shapes"}
        </button>
        {verdict?.solved && nextHref && (
          <Link href={nextHref} className="btn btn-secondary">
            {nextLabel}
          </Link>
        )}
      </div>
    </>
  );
}
