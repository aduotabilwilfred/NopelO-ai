"use client";

import { announce } from "./MomentHost";
import Link from "next/link";
import { useRef, useState } from "react";
import type { PublicByHand } from "@/lib/exercisePublic";

type Verdict = { cells: Record<string, { filled: boolean; correct: boolean }>; correct: number; total: number; solved: boolean; explanations?: Record<string, string> };

const okMark = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12l5 5L20 7" />
  </svg>
);
const badMark = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export function ByHandExercise({
  track,
  concept,
  exercise,
  signedIn,
  nextHref,
}: {
  track: string;
  concept: string;
  exercise: PublicByHand;
  signedIn: boolean;
  nextHref: string | null;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [gain, setGain] = useState<{ from: number; to: number; xp: number } | null>(null);
  const [checking, setChecking] = useState(false);
  const [assisted, setAssisted] = useState(false);
  const [error, setError] = useState("");
  /** Revealed cells, in the order they were revealed, with why each has its value (when the exercise says). */
  const [revealed, setRevealed] = useState<{ key: string; explain: string | null }[]>([]);
  const refs = useRef<Record<string, HTMLInputElement | null>>({});

  const blanks: string[] = [];
  exercise.grids.forEach((g, gi) => {
    if (g.blank) for (let r = 0; r < g.shape[0]; r++) for (let c = 0; c < g.shape[1]; c++) blanks.push(`${gi}:${r}:${c}`);
  });

  async function check() {
    setChecking(true);
    setError("");
    try {
      const res = await fetch("/api/exercise", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: "by_hand", track, concept, answers: values, assisted }),
      });
      if (res.status === 429) throw new Error("Slow down a little. Try again in a minute.");
      if (!res.ok) throw new Error("We could not check that just now. Please try again.");
      const out = (await res.json()) as Verdict & { moment?: Parameters<typeof announce>[0] };
      setGain(out.moment ? { from: out.moment.from, to: out.moment.to, xp: out.moment.xp } : null);
      setVerdict(out);
      announce(out.moment);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setChecking(false);
    }
  }

  /** Where a cell is, in words a learner can find: "a⊙b, products, row 1 column 3". */
  function cellName(key: string) {
    const [gi, r, c] = key.split(":").map(Number);
    const g = exercise.grids[gi];
    const one = g.shape[0] === 1 ? `entry ${c + 1}` : g.shape[1] === 1 ? `entry ${r + 1}` : `row ${r + 1}, column ${c + 1}`;
    return `${g.label}, ${one}`;
  }

  async function reveal(key: string) {
    setError("");
    try {
      const res = await fetch("/api/exercise", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "by_hand_reveal", track, concept, cell: key }) });
      if (!res.ok) throw new Error("We could not reveal that cell just now.");
      const out = (await res.json()) as { value: number; explain?: string };
      setAssisted(true);
      setRevealed((prev) => [...prev.filter((r) => r.key !== key), { key, explain: out.explain ?? null }]);
      setValues((prev) => ({ ...prev, [key]: String(out.value) }));
      setVerdict(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  const wrongKeys = verdict && !verdict.solved ? Object.keys(verdict.cells).filter((k) => verdict.cells[k].filled && !verdict.cells[k].correct) : [];

  function onKeyDown(e: React.KeyboardEvent, key: string) {
    if (e.key === "Enter") {
      e.preventDefault();
      void check();
    }
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      const next = blanks[blanks.indexOf(key) + 1];
      if (next && (e.key === "ArrowDown" || (e.currentTarget as HTMLInputElement).selectionStart === (e.currentTarget as HTMLInputElement).value.length)) {
        e.preventDefault();
        refs.current[next]?.focus();
      }
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      const prev = blanks[blanks.indexOf(key) - 1];
      if (prev && (e.key === "ArrowUp" || (e.currentTarget as HTMLInputElement).selectionStart === 0)) {
        e.preventDefault();
        refs.current[prev]?.focus();
      }
    }
  }

  const filled = blanks.filter((k) => (values[k] ?? "").trim() !== "").length;
  const wrong = verdict ? Object.values(verdict.cells).filter((c) => c.filled && !c.correct).length : 0;

  return (
    <>
      <div className="byhand-grid">
        <div style={{ display: "flex", flexDirection: "column", gap: 20, minWidth: 0 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 24 }}>{exercise.title}</h2>
          <p className="muted" style={{ margin: "6px 0 0", fontSize: 16 }}>{exercise.instructions}</p>
        </div>

        <div className="card" style={{ padding: 24, display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: 28, overflowX: "auto" }}>
          {exercise.grids.map((g, gi) => (
            <div key={gi} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span className="mat-label">{g.label}</span>
              <div className="mat" style={{ gridTemplateColumns: `repeat(${g.shape[1]}, auto)` }}>
                {g.blank
                  ? Array.from({ length: g.shape[0] }).flatMap((_, r) =>
                      Array.from({ length: g.shape[1] }).map((__, c) => {
                        const key = `${gi}:${r}:${c}`;
                        const v = verdict?.cells[key];
                        const state = v?.filled ? (v.correct ? "ok" : "bad shake") : "";
                        const val = values[key] ?? "";
                        return (
                          <span key={key} style={{ position: "relative", display: "inline-block" }}>
                            <input
                              ref={(el) => {
                                refs.current[key] = el;
                              }}
                              className={`cell-in wide ${val.trim() ? "filled" : ""} ${state}`}
                              inputMode="decimal"
                              autoComplete="off"
                              placeholder="?"
                              aria-label={`${g.label}${g.caption ? `, ${g.caption}` : ""}, row ${r + 1} column ${c + 1}${v?.filled ? (v.correct ? ", correct" : ", not right yet") : ""}`}
                              value={val}
                              onChange={(e) => {
                                setValues((prev) => ({ ...prev, [key]: e.target.value }));
                                setVerdict(null);
                              }}
                              onKeyDown={(e) => onKeyDown(e, key)}
                            />
                            {v?.filled && (
                              <span className="pop" style={{ position: "absolute", top: -6, right: -6, background: "var(--panel)", borderRadius: 99, display: "grid", placeItems: "center", width: 18, height: 18 }}>
                                {v.correct ? okMark : badMark}
                              </span>
                            )}
                          </span>
                        );
                      }),
                    )
                  : g.rows!.flatMap((row, r) =>
                      row.map((n, c) => (
                        <span key={`${r}:${c}`} className="cell">
                          {n}
                        </span>
                      )),
                    )}
              </div>
              {g.caption && <span className="muted" style={{ fontSize: 13 }}>{g.caption}</span>}
            </div>
          ))}
        </div>

        {error && <p role="alert" className="errtext" style={{ margin: 0 }}>{error}</p>}
        </div>

        <aside aria-label="Progress" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <section className="box" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
              <strong>Progress</strong>
              <span className="muted">{verdict ? verdict.correct : filled} of {blanks.length} cells</span>
            </div>
            <div className="bar"><span style={{ width: `${blanks.length ? Math.round(((verdict ? verdict.correct : filled) / blanks.length) * 100) : 0}%`, background: "var(--brand)" }} /></div>
            <span className="muted" style={{ fontSize: 13, lineHeight: "19px" }}>Tab or arrow keys move between blanks. Enter checks.</span>
          </section>
          {verdict?.solved ? (
            <section className="card pop" role="status" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10, background: "var(--success-soft)", borderColor: "var(--success)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                <strong>All {verdict.total} cells right</strong>
                {gain && gain.xp > 0 && <span className="chip" style={{ fontSize: 12 }}>+{gain.xp} XP</span>}
              </div>
              {gain && gain.to > gain.from && <span className="mono" style={{ fontSize: 13 }}>Mastery {gain.from}% → {gain.to}%</span>}
              <span style={{ fontSize: 14 }}>{assisted ? "Solved with revealed cells, so it is practice and does not count toward mastery. Reload the page and solve it unaided to earn it." : signedIn ? "This step is saved." : <><Link href="/sign-up">Create an account</Link> to keep your progress.</>}</span>
              {nextHref && <Link href={nextHref} className="btn btn-primary btn-sm" style={{ alignSelf: "flex-start" }}>Next step</Link>}
            </section>
          ) : verdict ? (
            <section className="well" role="status" style={{ padding: "12px 16px", fontSize: 14, lineHeight: "20px" }}>
              {verdict.correct} of {verdict.total} cells right{wrong > 0 ? `. ${wrong === 1 ? "One cell is" : `${wrong} cells are`} marked, so check ${wrong === 1 ? "it" : "them"} again.` : ". Fill in the rest, then check again."}
            </section>
          ) : (
            <section className="well muted" style={{ padding: "12px 16px", fontSize: 14, lineHeight: "20px" }}>
              {filled} of {blanks.length} cells filled. Press Enter in a cell, or Check, to see how you are doing.
            </section>
          )}
          {revealed.some((r) => r.explain) && !(verdict?.solved && verdict.explanations && Object.keys(verdict.explanations).length > 0) && (
            <section aria-label="Why these cells" data-testid="revealed-why" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <strong style={{ fontSize: 14 }}>Why those values</strong>
              {revealed.filter((r) => r.explain).map((r) => (
                <div key={r.key} className="box" style={{ padding: "10px 12px", fontSize: 14, lineHeight: "20px" }}>
                  <span className="muted" style={{ display: "block", fontSize: 13 }}>{cellName(r.key)}</span>
                  {r.explain}
                </div>
              ))}
            </section>
          )}
          {verdict?.solved && verdict.explanations && Object.keys(verdict.explanations).length > 0 && (
            <details className="box" data-testid="solved-why" style={{ padding: "10px 12px", fontSize: 14, lineHeight: "20px" }}>
              <summary style={{ cursor: "pointer", fontWeight: 600 }}>How each cell works</summary>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                {Object.entries(verdict.explanations).map(([k, text]) => (
                  <div key={k}>
                    <span className="muted" style={{ display: "block", fontSize: 13 }}>{cellName(k)}</span>
                    {text}
                  </div>
                ))}
              </div>
            </details>
          )}
          {wrongKeys.length > 0 && (
            <section aria-label="Cells to fix" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <strong style={{ fontSize: 14 }}>{wrongKeys.length} {wrongKeys.length === 1 ? "cell" : "cells"} to fix</strong>
              {wrongKeys.map((k) => (
                <div key={k} className="box" style={{ padding: "10px 12px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, fontSize: 14, borderColor: "var(--danger)" }}>
                  <span>{cellName(k)}</span>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => void reveal(k)}>Reveal</button>
                </div>
              ))}
            </section>
          )}
        </aside>
      </div>

      <div className="gfoot" role="group" aria-label="Exercise actions" style={{ marginTop: "auto" }}>
        <button type="button" className="btn btn-primary" onClick={check} disabled={checking || filled === 0}>
          {checking ? "Checking…" : "Check"}
        </button>
        {verdict?.solved && nextHref && (
          <Link href={nextHref} className="btn btn-secondary">
            Next: code it
          </Link>
        )}
      </div>
    </>
  );
}
