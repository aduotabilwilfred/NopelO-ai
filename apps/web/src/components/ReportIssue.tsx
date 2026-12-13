"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Step = "explain" | "derivation" | "by hand" | "shapes" | "code" | "quiz";

/** "Report an issue": a small dialog that tells us what is wrong with this step. */
const KINDS = [
  { id: "test_wrong", label: "A test seems wrong", codeOnly: true },
  { id: "unclear", label: "The statement is unclear" },
  { id: "typo", label: "Typo or formatting" },
  { id: "leaks_answer", label: "The hint or tutor gave away the answer" },
  { id: "other", label: "Something else" },
] as const;

export function ReportIssue({ track, concept, step, signedIn, getCode }: { track: string; concept: string; step: Step; signedIn: boolean; getCode?: () => string }) {
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>(step === "code" ? "test_wrong" : "unclear");
  const [withCode, setWithCode] = useState(true);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    area.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function send() {
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ track, concept, step, message: text, category: kind, ...(getCode && withCode ? { code: getCode().slice(0, 20000) } : {}) }) });
      if (res.status === 429) throw new Error("That is a lot of reports. Try again in an hour.");
      if (!res.ok) throw new Error("We could not send that. Please try again.");
      setState("sent");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setState("error");
    }
  }

  return (
    <>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setOpen(true); setState("idle"); }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>
        Report an issue
      </button>
      {open && (
        <div role="presentation" onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(8,8,16,.62)", display: "grid", placeItems: "center", zIndex: 70, padding: 20 }}>
          <div role="dialog" aria-modal="true" aria-labelledby="report-title" className="card pop" onClick={(e) => e.stopPropagation()} style={{ width: 460, maxWidth: "100%", padding: 24, margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 id="report-title" style={{ margin: 0, fontSize: 20 }}>Report an issue</h2>
            {state === "sent" ? (
              <>
                <p style={{ margin: 0 }}>Thank you. We read every report.</p>
                <button type="button" className="btn btn-primary" onClick={() => setOpen(false)}>Close</button>
              </>
            ) : !signedIn ? (
              <>
                <p className="muted" style={{ margin: 0 }}><Link href="/sign-in">Sign in</Link> to report a problem with this step.</p>
                <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>Close</button>
              </>
            ) : (
              <>
                <p className="muted" style={{ margin: 0, fontSize: 14 }}>What is wrong with the {step} step?</p>
                <div role="radiogroup" aria-label="What kind of problem" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {KINDS.filter((k) => !("codeOnly" in k) || step === "code").map((k) => (
                    <label key={k.id} className="box" style={{ padding: "9px 12px", display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 14, borderColor: kind === k.id ? "var(--brand)" : undefined }}>
                      <input type="radio" name="report-kind" checked={kind === k.id} onChange={() => setKind(k.id)} />
                      {k.label}
                    </label>
                  ))}
                </div>
                <textarea ref={area} className="input" rows={4} maxLength={1000} aria-label="What is wrong" value={text} onChange={(e) => setText(e.target.value)} style={{ resize: "vertical", height: "auto", padding: 12 }} />
                {getCode && (
                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}>
                    <input type="checkbox" checked={withCode} onChange={(e) => setWithCode(e.target.checked)} />
                    Include my code
                  </label>
                )}
                {error && <p role="alert" className="errtext" style={{ margin: 0 }}>{error}</p>}
                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
                  <button type="button" className="btn btn-primary" disabled={state === "sending" || text.trim().length < 5} onClick={() => void send()}>{state === "sending" ? "Sending…" : "Send report"}</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
