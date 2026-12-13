"use client";

import { announce } from "./MomentHost";
import Link from "next/link";
import { useState } from "react";
import type { PublicQuiz } from "@/lib/exercisePublic";

type Answer = number | string | null;
type Checked = { correct: boolean; explanation: string };
type Finish = { results: boolean[]; score: number; total: number };

const KEYS = ["A", "B", "C", "D", "E", "F"];

export function QuizExercise({
  track,
  concept,
  quiz,
  signedIn,
  nextHref,
}: {
  track: string;
  concept: string;
  quiz: PublicQuiz;
  signedIn: boolean;
  nextHref: string | null;
}) {
  const total = quiz.questions.length;
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [checked, setChecked] = useState<Checked | null>(null);
  const [finish, setFinish] = useState<Finish | null>(null);
  const [gain, setGain] = useState<{ from: number; to: number; xp: number; next: { id: string; title: string } | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const q = quiz.questions[Math.min(step, total - 1)];
  const ended = step >= total;
  const current: Answer = q.type === "numeric" ? (text.trim() === "" ? null : text) : selected;

  async function post(body: unknown) {
    const res = await fetch("/api/exercise", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (res.status === 429) throw new Error("Slow down a little. Try again in a minute.");
    if (!res.ok) throw new Error("We could not check that just now. Please try again.");
    return res.json();
  }

  async function onCheck() {
    if (current === null) return;
    setBusy(true);
    setError("");
    try {
      const out = (await post({ kind: "quiz", track, concept, action: "check", question: step, answer: current })) as Checked;
      setChecked(out);
      setAnswers((prev) => {
        const next = [...prev];
        next[step] = current;
        return next;
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function onNext() {
    setChecked(null);
    setSelected(null);
    setText("");
    if (step + 1 < total) {
      setStep(step + 1);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const filled = Array.from({ length: total }, (_, i) => answers[i] ?? null);
      const out = (await post({ kind: "quiz", track, concept, action: "finish", answers: filled })) as Finish & { moment?: Parameters<typeof announce>[0] };
      setFinish(out);
      setGain(out.moment ? { from: out.moment.from, to: out.moment.to, xp: out.moment.xp, next: out.moment.nextConcept } : null);
      announce(out.moment);
      setStep(total);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  function restart() {
    setStep(0);
    setAnswers([]);
    setChecked(null);
    setFinish(null);
    setSelected(null);
    setText("");
    setError("");
  }

  const optionStyle = (i: number): React.CSSProperties => {
    const isSel = selected === i;
    let border = "var(--line)";
    let bg = "var(--panel)";
    if (isSel && !checked) {
      border = "var(--focus)";
      bg = "var(--sunk)";
    }
    if (checked && isSel) {
      border = checked.correct ? "var(--success)" : "var(--danger)";
      bg = checked.correct ? "var(--success-soft)" : "var(--danger-soft)";
    }
    return { display: "flex", alignItems: "center", gap: 14, width: "100%", minHeight: 56, padding: "10px 16px", borderRadius: 16, border: `2.5px solid ${border}`, background: bg, color: "var(--ink)", font: "500 16px 'Space Grotesk', sans-serif", textAlign: "left", cursor: checked ? "default" : "pointer" };
  };

  return (
    <>
      <div style={{ padding: "28px 28px 8px", maxWidth: 820, margin: "0 auto", width: "100%", display: "flex", flexDirection: "column", gap: 20 }}>
        {!ended && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <div>
              <strong>Question {step + 1} of {total}</strong>{" "}
              <span className="muted">· {q.type === "mc" ? "Multiple choice" : q.type === "numeric" ? "Numeric answer" : "Spot the bug"}</span>
            </div>
            <div style={{ display: "flex", gap: 6 }} aria-hidden="true">
              {quiz.questions.map((_, i) => (
                <span key={i} className="dot" style={{ width: 10, height: 10, background: i < step ? "var(--success)" : i === step ? "var(--focus)" : "var(--line)" }} />
              ))}
            </div>
          </div>
        )}

        {!ended && (
          <fieldset className="card" style={{ margin: 0, padding: 24, display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
            <legend className="sr-only">{q.prompt}</legend>
            <h2 style={{ margin: 0, fontSize: 22, lineHeight: "30px" }}>{q.prompt}</h2>
            {q.type === "mc" &&
              q.options.map((o, i) => (
                <button key={i} type="button" aria-pressed={selected === i} disabled={!!checked} onClick={() => setSelected(i)} style={optionStyle(i)}>
                  <span className="mono muted">{KEYS[i]}</span>
                  <span style={{ flex: 1 }}>{o}</span>
                </button>
              ))}
            {q.type === "numeric" && (
              <label className="field">
                <span className="lbl">Your answer</span>
                <input
                  className={`input${checked ? (checked.correct ? "" : " err") : ""}`}
                  inputMode="decimal"
                  autoComplete="off"
                  value={text}
                  disabled={!!checked}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !checked) void onCheck();
                  }}
                />
              </label>
            )}
            {q.type === "bug" && (
              <div className="code box" role="listbox" aria-label="Code lines" style={{ overflow: "hidden" }}>
                {q.lines.map((line, i) => (
                  <button
                    key={i}
                    type="button"
                    role="option"
                    aria-selected={selected === i}
                    disabled={!!checked}
                    onClick={() => setSelected(i)}
                    className="ln"
                    style={{
                      width: "100%",
                      border: 0,
                      textAlign: "left",
                      color: "var(--ink)",
                      font: "inherit",
                      cursor: checked ? "default" : "pointer",
                      background: selected === i ? (checked ? (checked.correct ? "var(--success-soft)" : "var(--danger-soft)") : "var(--hl)") : "transparent",
                    }}
                  >
                    <span className="n">{i + 1}</span>
                    <span className="c">{line}</span>
                  </button>
                ))}
              </div>
            )}
          </fieldset>
        )}

        {checked && !ended && (
          <div
            role="status"
            className="pop"
            style={{ display: "flex", gap: 14, padding: "14px 18px", borderRadius: 16, border: `2px solid ${checked.correct ? "var(--success)" : "var(--danger)"}`, background: checked.correct ? "var(--success-soft)" : "var(--danger-soft)" }}
          >
            <span className={`tile ${checked.correct ? "f-mint" : "f-peach"}`} style={{ width: 32, height: 32 }} aria-hidden="true">{checked.correct ? "✓" : "!"}</span>
            <div style={{ display: "flex", flexDirection: "column", gap: 2, fontSize: 15, lineHeight: "22px" }}>
              <strong>{checked.correct ? "That’s right" : "Not quite"}</strong>
              <span>{checked.explanation}</span>
            </div>
          </div>
        )}

        {ended && finish && (
          <div className="card pop" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
              <span style={{ fontSize: 48, fontWeight: 800 }} aria-label={`${finish.score} of ${finish.total} correct`}>{finish.score}/{finish.total}</span>
              <span className="muted">correct</span>
            </div>
            <h2 style={{ margin: 0, fontSize: 22 }}>{finish.score * 4 >= finish.total * 3 ? "Nice work. This step is done." : "Close. Three quarters right finishes this step."}</h2>
            {gain && (gain.xp > 0 || gain.to > gain.from) && (
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                {gain.xp > 0 && <span className="chip">+{gain.xp} XP</span>}
                {gain.to > gain.from && <span className="mono" style={{ fontSize: 14 }}>Mastery {gain.from}% → {gain.to}%</span>}
              </div>
            )}
            <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
              {quiz.questions.map((qq, i) => (
                <li key={i} className="box" style={{ padding: "10px 14px", display: "flex", gap: 10, alignItems: "center", fontSize: 14 }}>
                  <span className={`status ${finish.results[i] ? "s-ok" : "s-bad"}`}>{finish.results[i] ? "✓" : "✗"}</span>
                  <span>{qq.prompt}</span>
                </li>
              ))}
            </ul>
            {!signedIn && (
              <p className="well muted" style={{ margin: 0, padding: "10px 14px", fontSize: 14 }}>
                <Link href="/sign-up">Create an account</Link> to keep your score and progress.
              </p>
            )}
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="button" className="btn btn-primary" onClick={restart}>Try again</button>
              {gain?.next && finish.score * 4 >= finish.total * 3 && <Link href={`/learn/${track}/${gain.next.id}`} className="btn btn-secondary">Next concept: {gain.next.title}</Link>}
              {nextHref && <Link href={nextHref} className="btn btn-secondary">Back to the track</Link>}
            </div>
          </div>
        )}

        {error && <p role="alert" className="errtext" style={{ margin: 0 }}>{error}</p>}
      </div>

      {!ended && (
        <div className="gfoot" role="group" aria-label="Exercise actions" style={{ marginTop: "auto" }}>
          {checked ? (
            <button type="button" className="btn btn-primary" onClick={onNext} disabled={busy}>
              {step + 1 < total ? "Next question" : busy ? "Saving…" : "See results"}
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={onCheck} disabled={busy || current === null}>
              {busy ? "Checking…" : "Check"}
            </button>
          )}
        </div>
      )}
    </>
  );
}
