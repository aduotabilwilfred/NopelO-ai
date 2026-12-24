"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { TestResult } from "@nopelo/content-schema";
import type { RoomItem } from "@/lib/interview";
import { PythonRunner, type RunnerStatus } from "@/lib/pythonRunner";
import { CodeEditor } from "./CodeEditor";

const KEYS = ["A", "B", "C", "D", "E", "F"];
type Props = { id: string; position: number; total: number; item: RoomItem | null };

/** One interview item at a time. Nothing here says whether an answer is right; the report does, at the end. */
export function InterviewRoom({ id, position, total, item }: Props) {
  const router = useRouter();
  const [answer, setAnswer] = useState<number | string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const top = useRef<HTMLHeadingElement>(null);
  const last = position + 1 === total;

  // Move the screen reader and the page to the new item.
  useEffect(() => {
    if (position > 0) top.current?.focus();
    window.scrollTo({ top: 0 });
  }, [position]);

  async function send(path: "answer" | "finish", value?: number | string | null) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/interview/${id}/${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ position, answer: value ?? null }) });
      if (res.status === 429) throw new Error("Slow down a little. Try again in a minute.");
      // 409: already answered in another tab. Refreshing shows the right item.
      if (!res.ok && res.status !== 409) throw new Error("We could not save that just now. Your answer is still here, so please try again.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "We could not save that just now. Please try again.");
      setBusy(false);
    }
  }

  const ready = answer !== null && String(answer).trim() !== "";
  return (
    <main style={{ maxWidth: item?.kind === "code" ? 1280 : 820, margin: "0 auto", padding: "24px 24px 64px", display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
        <h1 ref={top} tabIndex={-1} style={{ margin: 0, fontSize: 18, outline: "none" }}>Question {position + 1} of {total}</h1>
        <span aria-hidden="true" style={{ display: "flex", gap: 6 }}>
          {Array.from({ length: total }, (_, i) => <span key={i} style={{ width: 10, height: 10, borderRadius: 99, background: i < position ? "var(--ink)" : i === position ? "var(--focus)" : "var(--line)" }} />)}
        </span>
        <button type="button" className="btn btn-ghost btn-sm" disabled={busy} style={{ marginLeft: "auto" }} onClick={() => { if (window.confirm("End the interview now? Questions you have not reached stay unanswered.")) void send("finish"); }}>End interview</button>
      </div>

      {item === null ? (
        <p className="well" style={{ margin: 0, padding: 18 }}>This question is no longer available. Skip it to carry on.</p>
      ) : item.kind === "code" ? (
        <CodeItem item={item} draftKey={`nopelo-interview:${id}/${position}`} onChange={setAnswer} />
      ) : (
        <fieldset className="card" disabled={busy} style={{ margin: 0, padding: 24, display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
          <legend className="sr-only">Your answer</legend>
          <h2 style={{ margin: 0, fontSize: 21, lineHeight: "30px" }}>{item.prompt.prompt}</h2>
          {item.prompt.type === "mc" && item.prompt.options.map((o, k) => (
            <button key={k} type="button" aria-pressed={answer === k} onClick={() => setAnswer(k)} style={{ display: "flex", gap: 14, padding: "12px 16px", borderRadius: 16, border: `2.5px solid ${answer === k ? "var(--focus)" : "var(--line)"}`, background: answer === k ? "var(--sunk)" : "var(--panel)", color: "var(--ink)", font: "500 16px 'Raleway', sans-serif", textAlign: "left", cursor: "pointer" }}>
              <span className="mono muted">{KEYS[k]}</span>
              <span style={{ flex: 1 }}>{o}</span>
            </button>
          ))}
          {item.prompt.type === "numeric" && (
            <label className="field">
              <span className="lbl">Your answer</span>
              <input className="input" inputMode="decimal" autoComplete="off" maxLength={40} onChange={(e) => setAnswer(e.target.value)} />
            </label>
          )}
          {item.prompt.type === "bug" && (
            <div className="code box" role="listbox" aria-label="Code lines" style={{ overflow: "hidden" }}>
              {item.prompt.lines.map((line, k) => (
                <button key={k} type="button" role="option" aria-selected={answer === k} onClick={() => setAnswer(k)} className="ln" style={{ width: "100%", border: 0, textAlign: "left", color: "var(--ink)", font: "inherit", cursor: "pointer", background: answer === k ? "var(--hl)" : "transparent" }}>
                  <span className="n">{k + 1}</span>
                  <span className="c">{line}</span>
                </button>
              ))}
            </div>
          )}
        </fieldset>
      )}

      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <button type="button" className="btn btn-primary" disabled={busy || !ready} onClick={() => void send("answer", answer)}>{busy ? "Saving…" : last ? "Submit and see the report" : "Submit answer"}</button>
        <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => void send("answer", null)}>Skip</button>
        <span className="muted" style={{ fontSize: 14 }}>You can’t come back to a question.</span>
        {error && <span role="alert" className="errtext">{error}</span>}
      </div>
    </main>
  );
}

function CodeItem({ item, draftKey, onChange }: { item: Extract<RoomItem, { kind: "code" }>; draftKey: string; onChange: (code: string) => void }) {
  const [code, setCode] = useState(item.starter);
  const [status, setStatus] = useState<RunnerStatus>("loading");
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [runError, setRunError] = useState("");
  const [running, setRunning] = useState(false);
  const runner = useRef<PythonRunner | null>(null);

  useEffect(() => {
    const r = new PythonRunner((s) => setStatus(s));
    runner.current = r;
    let start = item.starter;
    try {
      start = localStorage.getItem(draftKey) ?? start;
    } catch {
      /* storage unavailable */
    }
    setCode(start);
    onChange(start);
    return () => {
      r.dispose();
      runner.current = null;
    };
    // The parent gives every item its own room, so this runs once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function edit(next: string) {
    setCode(next);
    onChange(next);
    try {
      localStorage.setItem(draftKey, next);
    } catch {
      /* storage unavailable */
    }
  }

  async function run() {
    if (!runner.current) return;
    setRunning(true);
    setRunError("");
    try {
      setResults(await runner.current.run(code, item.sampleTests));
    } catch (e) {
      setResults(null);
      setRunError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunning(false);
    }
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", gap: 16, alignItems: "start" }}>
      <section className="card" aria-label="Problem" style={{ padding: 22, minWidth: 0, display: "flex", flexDirection: "column", gap: 14 }}>
        <h2 style={{ margin: 0, fontSize: 21, lineHeight: "28px" }}>{item.title}</h2>
        <pre className="code box" style={{ margin: 0, padding: "14px 16px", fontSize: 13, lineHeight: "22px", whiteSpace: "pre-wrap" }}>{item.statement}</pre>
      </section>
      <section className="card" aria-label="Code" style={{ padding: 16, minWidth: 0, display: "flex", flexDirection: "column", gap: 12 }}>
        <CodeEditor value={code} onChange={edit} label="Python code" />
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <button type="button" className="btn btn-secondary btn-sm" disabled={status !== "ready" || running} onClick={() => void run()}>{running ? "Running…" : "Run sample tests"}</button>
          <span role="status" className="muted" style={{ fontSize: 13 }}>
            {status === "loading" ? "Starting Python…" : status === "error" ? "Python could not start here. You can still submit." : results ? `${results.filter((r) => r.passed).length} of ${results.length} sample tests pass` : "Run as often as you like. Submitting runs the hidden tests once."}
          </span>
        </div>
        {runError && <p role="alert" className="errtext" style={{ margin: 0 }}>{runError}</p>}
        {results?.filter((r) => !r.passed).map((r) => (
          <div key={r.name} className="box" style={{ padding: 12, fontSize: 13, borderColor: "var(--danger)" }}>
            <strong className="mono">{r.name}</strong>
            {r.message && <p style={{ margin: "4px 0 0" }}>{r.message}</p>}
            {r.expected && <p className="mono" style={{ margin: "4px 0 0", overflowWrap: "anywhere" }}>Expected {r.expected}</p>}
            {r.actual && <p className="mono" style={{ margin: "4px 0 0", overflowWrap: "anywhere" }}>Got {r.actual}</p>}
          </div>
        ))}
      </section>
    </div>
  );
}
