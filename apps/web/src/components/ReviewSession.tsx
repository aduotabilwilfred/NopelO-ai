"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReviewItem } from "@/lib/review";

type Checked = { correct: boolean; explanation: string; nextDue: string };
const KEYS = ["A", "B", "C", "D", "E", "F"];

function whenText(iso: string) {
  const days = Math.max(1, Math.round((new Date(iso).getTime() - Date.now()) / 86_400_000));
  return days === 1 ? "tomorrow" : `in ${days} days`;
}

export function ReviewSession({ items, due }: { items: ReviewItem[]; due: number }) {
  const [i, setI] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [checked, setChecked] = useState<Checked | null>(null);
  const [right, setRight] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const total = items.length;
  const ended = i >= total;
  const item = items[Math.min(i, Math.max(total - 1, 0))];
  const q = item?.prompt;
  const current: number | string | null = !q ? null : q.type === "numeric" ? (text.trim() === "" ? null : text) : selected;

  async function onCheck() {
    if (!item || current === null) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/review", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ track: item.track, concept: item.concept, question: item.question, answer: current }) });
      if (!res.ok) throw new Error(res.status === 409 ? "That one is not due any more." : "We could not check that just now. Please try again.");
      const out = (await res.json()) as Checked;
      setChecked(out);
      if (out.correct) setRight((n) => n + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  function onNext() {
    setChecked(null);
    setSelected(null);
    setText("");
    setI(i + 1);
  }

  const remaining = Math.max(0, due - total);

  return (
    <main style={{ padding: "28px 28px 40px", maxWidth: 820, margin: "0 auto", display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 30, lineHeight: "36px", fontWeight: 800 }}>Review</h1>
        <p className="muted" style={{ margin: "6px 0 0" }}>One quick question from each concept you solved earlier. Right answers push the next review further away. There is no clock.</p>
      </div>

      {total === 0 && (
        <section className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
          <strong style={{ fontSize: 20 }}>Nothing to review right now</strong>
          <p className="muted" style={{ margin: 0 }}>A concept shows up here a day after you solve it, then again after 3, 7, 21 and 60 days. Solve a concept and come back tomorrow.</p>
          <div><Link href="/learn" className="btn btn-primary">Keep learning</Link></div>
        </section>
      )}

      {total > 0 && !ended && q && item && (
        <>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <div><strong>{i + 1} of {total}</strong> <span className="muted">· {item.trackTitle}</span></div>
            <div style={{ display: "flex", gap: 6 }} aria-hidden="true">
              {items.map((_, k) => (
                <span key={k} className="dot" style={{ width: 10, height: 10, background: k < i ? "var(--success)" : k === i ? "var(--focus)" : "var(--line)" }} />
              ))}
            </div>
          </div>
          <fieldset className="card" style={{ margin: 0, padding: 24, display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
            <legend className="sr-only">{q.prompt}</legend>
            <span className="chip" style={{ alignSelf: "flex-start" }}>{item.conceptTitle}</span>
            <h2 style={{ margin: 0, fontSize: 22, lineHeight: "30px" }}>{q.prompt}</h2>
            {q.type === "mc" &&
              q.options.map((o, k) => (
                <button key={k} type="button" aria-pressed={selected === k} disabled={!!checked} onClick={() => setSelected(k)} style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", minHeight: 56, padding: "10px 16px", borderRadius: 16, border: `2.5px solid ${selected === k ? "var(--focus)" : "var(--line)"}`, background: selected === k ? "var(--sunk)" : "var(--panel)", color: "var(--ink)", font: "500 16px 'Raleway', sans-serif", textAlign: "left", cursor: checked ? "default" : "pointer" }}>
                  <span className="mono muted">{KEYS[k]}</span>
                  <span style={{ flex: 1 }}>{o}</span>
                </button>
              ))}
            {q.type === "numeric" && (
              <label className="field">
                <span className="lbl">Your answer</span>
                <input className="input" inputMode="decimal" autoComplete="off" value={text} disabled={!!checked} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !checked) void onCheck(); }} />
              </label>
            )}
            {q.type === "bug" && (
              <div className="code box" role="listbox" aria-label="Code lines" style={{ overflow: "hidden" }}>
                {q.lines.map((line, k) => (
                  <button key={k} type="button" role="option" aria-selected={selected === k} disabled={!!checked} onClick={() => setSelected(k)} className="ln" style={{ width: "100%", border: 0, textAlign: "left", color: "var(--ink)", font: "inherit", cursor: checked ? "default" : "pointer", background: selected === k ? "var(--hl)" : "transparent" }}>
                    <span className="n">{k + 1}</span>
                    <span className="c">{line}</span>
                  </button>
                ))}
              </div>
            )}
          </fieldset>

          {checked && (
            <div role="status" className="pop" style={{ display: "flex", gap: 14, padding: "14px 18px", borderRadius: 16, border: `2px solid ${checked.correct ? "var(--success)" : "var(--danger)"}`, background: checked.correct ? "var(--success-soft)" : "var(--danger-soft)" }}>
              <span className={`tile ${checked.correct ? "f-mint" : "f-peach"}`} style={{ width: 32, height: 32 }} aria-hidden="true">{checked.correct ? "✓" : "!"}</span>
              <div style={{ display: "flex", flexDirection: "column", gap: 2, fontSize: 15, lineHeight: "22px" }}>
                <strong>{checked.correct ? "That’s right" : "Not quite"}</strong>
                <span>{checked.explanation}</span>
                <span className="muted">You will see this concept again {whenText(checked.nextDue)}.</span>
              </div>
            </div>
          )}
          {error && <p className="errtext" role="alert">{error}</p>}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
            {!checked ? (
              <button type="button" className="btn btn-primary" disabled={busy || current === null} onClick={() => void onCheck()}>Check</button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={onNext}>{i + 1 < total ? "Next" : "Finish"}</button>
            )}
          </div>
        </>
      )}

      {total > 0 && ended && (
        <section className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
          <strong style={{ fontSize: 22 }}>Review done: {right} of {total} right</strong>
          <p className="muted" style={{ margin: 0 }}>
            {remaining > 0 ? `${remaining} more ${remaining === 1 ? "concept is" : "concepts are"} due. Start another round whenever you like.` : "You are all caught up. Come back tomorrow."}
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {remaining > 0 && <Link href="/review" className="btn btn-primary" prefetch={false}>Another round</Link>}
            <Link href="/dashboard" className="btn">Back to dashboard</Link>
          </div>
        </section>
      )}
    </main>
  );
}
