"use client";

import { useState, useTransition } from "react";
import { finishPlacementAction } from "@/app/(onboarding)/onboarding/actions";

const KEYS = ["A", "B", "C", "D", "E", "F"];
type Q = { prompt: string; options: string[]; track: string };

/** One question at a time, with a way to say "I don't know this yet". Answers stay hidden until the end. */
export function PlacementCheck({ questions }: { questions: Q[] }) {
  const total = questions.length;
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(total).fill(null));
  const [pending, start] = useTransition();
  const q = questions[step];
  const set = (v: number | null) => setAnswers((a) => a.map((x, i) => (i === step ? v : x)));
  const last = step === total - 1;

  return (
    <main style={{ maxWidth: 680, margin: "0 auto", padding: "40px 24px 64px", display: "flex", flexDirection: "column", gap: 18 }}>
      <h1 style={{ margin: 0, fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>Placement check</h1>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <strong>Question {step + 1} of {total}</strong>
        <span className="muted">{q.track}</span>
      </div>
      <div aria-hidden="true" style={{ display: "flex", gap: 6 }}>
        {questions.map((_, i) => <span key={i} className="dot" style={{ width: 10, height: 10, background: i < step ? "var(--success)" : i === step ? "var(--focus)" : "var(--line)" }} />)}
      </div>
      <fieldset className="card" style={{ margin: 0, padding: 22, display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}>
        <legend className="sr-only">{q.prompt}</legend>
        <h2 style={{ margin: 0, fontSize: 20, lineHeight: "28px" }}>{q.prompt}</h2>
        {q.options.map((o, i) => (
          <button key={i} type="button" aria-pressed={answers[step] === i} onClick={() => set(i)} style={{ display: "flex", gap: 12, width: "100%", padding: "10px 14px", borderRadius: 14, border: `2.5px solid ${answers[step] === i ? "var(--focus)" : "var(--line)"}`, background: answers[step] === i ? "var(--sunk)" : "var(--panel)", color: "var(--ink)", font: "500 15px 'Space Grotesk', sans-serif", textAlign: "left", cursor: "pointer" }}>
            <span className="mono muted">{KEYS[i]}</span>
            <span style={{ flex: 1 }}>{o}</span>
          </button>
        ))}
        <button type="button" aria-pressed={answers[step] === null} onClick={() => set(null)} className="btn btn-ghost" style={{ alignSelf: "flex-start" }}>I don’t know this yet</button>
      </fieldset>
      <p className="muted" style={{ margin: 0, fontSize: 14 }}>Answers stay hidden until the end so the check stays calm. There’s no clock.</p>
      <div style={{ display: "flex", gap: 12 }}>
        <button type="button" className="btn btn-ghost" disabled={step === 0 || pending} onClick={() => setStep(step - 1)}>Back</button>
        {last ? (
          <button type="button" className="btn btn-primary" disabled={pending} onClick={() => start(() => finishPlacementAction(answers))}>{pending ? "Working it out…" : "See where to start"}</button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => setStep(step + 1)}>Next question</button>
        )}
      </div>
    </main>
  );
}
