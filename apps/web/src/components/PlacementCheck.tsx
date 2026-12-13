"use client";

import { useState, useTransition } from "react";
import { finishPlacementAction } from "@/app/(onboarding)/onboarding/actions";
import { arrowLeft, arrowRight, OnboardingFooter, Prompt } from "./OnboardingBits";

const KEYS = ["A", "B", "C", "D", "E", "F"];
const TILES = ["f-mint", "f-sky", "f-sun", "f-pink", "f-peach", "f-grape", "f-mint", "f-sky"];
type Q = { prompt: string; options: string[]; track: string };

/** One question at a time with "I don't know this yet", a segmented progress bar and a Back / Next footer. */
export function PlacementCheck({ questions }: { questions: Q[] }) {
  const total = questions.length;
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(total).fill(null));
  const [seen, setSeen] = useState<boolean[]>(() => Array(total).fill(false));
  const [pending, start] = useTransition();
  const q = questions[step];
  const last = step === total - 1;
  const set = (v: number | null) => {
    setAnswers((a) => a.map((x, i) => (i === step ? v : x)));
    setSeen((s) => s.map((x, i) => (i === step ? true : x)));
  };
  const go = (to: number) => setStep(to);

  return (
    <>
      <main style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "48px 40px 0" }}>
        <div style={{ width: "100%", maxWidth: 760, display: "flex", flexDirection: "column", gap: 22 }} className="rise">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h1 style={{ margin: 0, fontSize: 26, lineHeight: "32px", fontWeight: 800 }}>Placement check</h1>
            <span className="muted" style={{ fontSize: 14 }}>Question {step + 1} of {total}</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${total}, 1fr)`, gap: 6 }} aria-hidden="true">
            {questions.map((_, i) => (
              <span key={i} style={{ height: 8, borderRadius: 99, background: i === step ? "var(--brand)" : i < step || seen[i] ? (answers[i] === null ? "var(--muted)" : "var(--success)") : "var(--line)" }} />
            ))}
          </div>
          <div className="card" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 16 }}>
            <span className={`fill ${TILES[step % TILES.length]}`} style={{ alignSelf: "flex-start" }}>{q.track}</span>
            <h2 style={{ margin: 0, fontSize: 22, lineHeight: "30px" }}><Prompt text={q.prompt} /></h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {q.options.map((o, i) => {
                const on = answers[step] === i;
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set(i)}
                    className="lift"
                    style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", minHeight: 56, padding: "10px 16px", borderRadius: 16, border: `2.5px solid ${on ? "var(--outline)" : "var(--line)"}`, background: on ? "var(--sunk)" : "var(--panel)", color: "var(--ink)", font: "500 16px 'Space Grotesk', sans-serif", textAlign: "left", cursor: "pointer", boxShadow: on ? "var(--hard-sm)" : undefined }}
                  >
                    <span className="mono" style={{ width: 28, height: 28, borderRadius: 99, border: "2px solid currentColor", display: "grid", placeItems: "center", fontSize: 13 }}>{KEYS[i]}</span>
                    <span className="mono">{o}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-ghost" aria-pressed={seen[step] && answers[step] === null} onClick={() => set(null)}>I don’t know this yet</button>
            <span className="muted" style={{ fontSize: 13 }}>Answers stay hidden until the end so the check stays calm.</span>
          </div>
        </div>
      </main>
      <OnboardingFooter
        left={<button type="button" className="btn btn-ghost" disabled={step === 0 || pending} onClick={() => go(step - 1)}>{arrowLeft}Back</button>}
        right={
          last ? (
            <button type="button" className="btn btn-primary btn-lg" disabled={pending} onClick={() => start(() => finishPlacementAction(answers))}>{pending ? "Working it out…" : "See where to start"}{arrowRight}</button>
          ) : (
            <button type="button" className="btn btn-primary btn-lg" onClick={() => go(step + 1)}>Next question{arrowRight}</button>
          )
        }
      />
    </>
  );
}
