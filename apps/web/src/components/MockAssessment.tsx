"use client";

import Link from "next/link";
import { useState } from "react";
import type { PublicAssessment } from "@/lib/exercisePublic";
import type { AssessmentAnswer, AssessmentVerdict } from "@/lib/assessmentGrading";

type Recorded = { xp: number; credited: { track: string; concept: string }[] } | null;
type Graded = AssessmentVerdict & { recorded?: Recorded };

const KEYS = ["A", "B", "C", "D", "E", "F"];

/** An untimed mock: every question on one page, in any order, graded together when the learner chooses. */
export function MockAssessment({ mock, titles }: { mock: PublicAssessment; titles: Record<string, string> }) {
  const total = mock.questions.length;
  const [answers, setAnswers] = useState<AssessmentAnswer[]>(() => Array(total).fill(null));
  const [verdict, setVerdict] = useState<Graded | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const answered = answers.filter((a) => a !== null && a !== "").length;

  const set = (i: number, value: AssessmentAnswer) =>
    setAnswers((prev) => prev.map((a, j) => (j === i ? value : a)));

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/assessment", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: mock.id, answers }) });
      if (!res.ok) throw new Error("We could not grade that just now. Please try again.");
      setVerdict((await res.json()) as Graded);
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  function again() {
    setAnswers(Array(total).fill(null));
    setVerdict(null);
    window.scrollTo({ top: 0 });
  }

  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "32px 28px 64px", display: "flex", flexDirection: "column", gap: 20 }}>
      <p style={{ margin: 0, fontSize: 14 }}>
        <Link href="/learn/mocks">Mock assessments</Link> <span className="muted">/</span> {mock.title}
      </p>
      <h1 style={{ margin: 0, fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>{mock.title}</h1>
      <p className="muted" style={{ margin: 0, fontSize: 16 }}>{mock.summary} There is no timer: take as long as you like, and answer in any order.</p>

      {verdict && (
        <section role="status" className="card pop" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 24 }} data-testid="mock-score">You scored {verdict.score} of {verdict.total}</h2>
          {verdict.recorded === null && (
            <p className="muted" style={{ margin: 0, fontSize: 14 }}><Link href="/sign-in">Sign in</Link> and a mock like this counts toward your mastery and XP.</p>
          )}
          {verdict.recorded && verdict.recorded.credited.length > 0 && (
            <div data-testid="mock-credit" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span className="fill f-sun" style={{ alignSelf: "flex-start" }}>+{verdict.recorded.xp} XP</span>
              <p style={{ margin: 0, fontSize: 15 }}>
                Full marks on {verdict.recorded.credited.length === 1 ? "one concept" : `${verdict.recorded.credited.length} concepts`}, so their quiz step now counts toward mastery:
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {verdict.recorded.credited.map((c) => (
                  <Link key={`${c.track}/${c.concept}`} href={`/learn/${c.track}/${c.concept}/explain`} className="chip" style={{ textDecoration: "none" }}>{titles[`${c.track}/${c.concept}`] ?? c.concept}</Link>
                ))}
              </div>
            </div>
          )}
          {verdict.recorded && verdict.recorded.credited.length === 0 && (
            <p className="muted" style={{ margin: 0, fontSize: 14 }}>A concept counts toward mastery once every question on it is right. Nothing new was credited this time.</p>
          )}
          {verdict.revisit.length === 0 ? (
            <p style={{ margin: 0 }}>Every answer was right. Try another mock, or move on to a new track.</p>
          ) : (
            <>
              <p style={{ margin: 0 }}>Worth another look:</p>
              <ul style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 4 }}>
                {verdict.revisit.map((r) => (
                  <li key={`${r.track}/${r.concept}`}>
                    <Link href={`/learn/${r.track}/${r.concept}/explain`}>{titles[`${r.track}/${r.concept}`] ?? r.concept}</Link>{" "}
                    <span className="muted">({r.missed} missed)</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <div><button type="button" className="btn btn-primary" onClick={again}>Try again</button></div>
        </section>
      )}

      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 16 }}>
        {mock.questions.map((q, i) => {
          const v = verdict?.questions[i];
          const locked = !!verdict;
          return (
            <li key={i}>
              <fieldset className="card" style={{ margin: 0, padding: 22, display: "flex", flexDirection: "column", gap: 12, minWidth: 0, border: v ? `2px solid ${v.correct ? "var(--success)" : "var(--danger)"}` : undefined }}>
                <legend className="sr-only">Question {i + 1}</legend>
                <div className="muted" style={{ fontSize: 13, fontWeight: 700 }}>
                  Question {i + 1} · {titles[`${q.track}/${q.concept}`] ?? q.concept}
                </div>
                <h2 style={{ margin: 0, fontSize: 19, lineHeight: "28px" }}>{q.prompt}</h2>
                {q.type === "mc" &&
                  q.options.map((o, j) => (
                    <button
                      key={j}
                      type="button"
                      aria-pressed={answers[i] === j}
                      disabled={locked}
                      onClick={() => set(i, j)}
                      style={{ display: "flex", gap: 12, width: "100%", padding: "10px 14px", borderRadius: 14, border: `2.5px solid ${answers[i] === j ? "var(--focus)" : "var(--line)"}`, background: answers[i] === j ? "var(--sunk)" : "var(--panel)", color: "var(--ink)", font: "500 15px 'Space Grotesk', sans-serif", textAlign: "left", cursor: locked ? "default" : "pointer" }}
                    >
                      <span className="mono muted">{KEYS[j]}</span>
                      <span style={{ flex: 1 }}>{o}</span>
                    </button>
                  ))}
                {q.type === "numeric" && (
                  <label className="field">
                    <span className="lbl">Your answer</span>
                    <input className="input" inputMode="decimal" autoComplete="off" disabled={locked} value={typeof answers[i] === "string" ? (answers[i] as string) : ""} onChange={(e) => set(i, e.target.value.trim() === "" ? null : e.target.value)} />
                  </label>
                )}
                {q.type === "bug" && (
                  <div className="code box" role="listbox" aria-label="Code lines" style={{ overflow: "hidden" }}>
                    {q.lines.map((line, j) => (
                      <button key={j} type="button" role="option" aria-selected={answers[i] === j} disabled={locked} onClick={() => set(i, j)} className="ln" style={{ width: "100%", border: 0, textAlign: "left", color: "var(--ink)", font: "inherit", cursor: locked ? "default" : "pointer", background: answers[i] === j ? "var(--hl)" : "transparent" }}>
                        <span className="n">{j + 1}</span>
                        <span className="c">{line}</span>
                      </button>
                    ))}
                  </div>
                )}
                {v && (
                  <p style={{ margin: 0, fontSize: 15, lineHeight: "22px" }}>
                    <strong>{v.correct ? "That’s right. " : v.answered ? "Not quite. " : "Left blank. "}</strong>
                    {v.explanation}
                  </p>
                )}
              </fieldset>
            </li>
          );
        })}
      </ol>

      {!verdict && (
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <button type="button" className="btn btn-primary" disabled={busy || answered === 0} onClick={() => void submit()}>
            {busy ? "Grading…" : "Submit answers"}
          </button>
          <span className="muted" aria-live="polite">{answered} of {total} answered. Blank answers count as wrong.</span>
          {error && <span role="alert" style={{ color: "var(--danger)" }}>{error}</span>}
        </div>
      )}
    </main>
  );
}
