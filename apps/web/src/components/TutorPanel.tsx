"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ASK_TUTOR_EVENT } from "@/lib/searchIndex";

type Msg = { role: "user" | "assistant"; content: string };
type Step = "explain" | "derivation" | "by hand" | "shapes" | "code" | "quiz";

const NOTE: Record<string, string> = {
  not_connected: "The tutor isn’t switched on yet. Hints will appear here once it is.",
  slow_down: "That was a lot of questions in a minute. Give it a moment and try again.",
  upstream: "The tutor couldn’t answer just now. Try again in a moment.",
  sign_in: "Sign in to talk to the tutor.",
};

const icon = (d: string, size = 18, stroke = "currentColor") => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const SPARK = "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z";

/** A button in the concept header that opens the tutor drawer: hints and questions, never the answer. */
export function TutorPanel({ track, concept, step, signedIn, shortcut = false, searchBox = false }: { track: string; concept: string; step: Step; signedIn: boolean; shortcut?: boolean; searchBox?: boolean }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [loaded, setLoaded] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!shortcut || searchBox) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut, searchBox]);
  const sendRef = useRef<(c: string) => Promise<void>>(async () => {});
  useEffect(() => {
    if (!shortcut && !searchBox) return;
    const onAsk = (e: Event) => {
      const text = (e as CustomEvent<{ text?: string }>).detail?.text;
      setOpen(true);
      if (text) void sendRef.current(text);
    };
    window.addEventListener(ASK_TUTOR_EVENT, onAsk);
    return () => window.removeEventListener(ASK_TUTOR_EVENT, onAsk);
  }, [shortcut, searchBox]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, busy, note]);
  useEffect(() => {
    // Bring back the saved chat the first time the drawer opens on this concept.
    if (!open || loaded || !signedIn) return;
    setLoaded(true);
    fetch(`/api/tutor/history?track=${encodeURIComponent(track)}&concept=${encodeURIComponent(concept)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { messages?: Msg[] } | null) => { if (d?.messages?.length) setMsgs((cur) => (cur.length ? cur : d.messages!)); })
      .catch(() => {});
  }, [open, loaded, signedIn, track, concept]);
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function send(content: string) {
    const clean = content.trim();
    if (!clean || busy) return;
    const next = [...msgs, { role: "user" as const, content: clean }];
    setMsgs(next);
    setText("");
    setNote("");
    setBusy(true);
    try {
      const res = await fetch("/api/tutor", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ track, concept, step, messages: next }) });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (res.ok && data.reply) setMsgs([...next, { role: "assistant", content: data.reply }]);
      else setNote(NOTE[data.error ?? "upstream"] ?? NOTE.upstream);
    } catch {
      setNote(NOTE.upstream);
    } finally {
      setBusy(false);
    }
  }

  sendRef.current = send;
  async function clearChat() {
    setMsgs([]);
    setNote("");
    try {
      await fetch("/api/tutor/history", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ track, concept }) });
    } catch {
      // The drawer is already empty; the saved copy goes next time.
    }
  }

  return (
    <>
      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
        {icon(SPARK, 16)}Ask the tutor{shortcut && !searchBox && <kbd className="mono m-hide" aria-hidden="true" style={{ fontSize: 11, color: "var(--muted)", border: "1px solid var(--line)", borderRadius: 6, padding: "0 5px" }}>Ctrl K</kbd>}
      </button>
      {open && (
        <aside role="dialog" aria-label="AI tutor" style={{ position: "fixed", top: 0, right: 0, bottom: 0, width: "min(360px, 100vw)", zIndex: 60, borderLeft: "2.5px solid var(--outline)", background: "var(--panel)", display: "flex", flexDirection: "column", boxShadow: "-8px 0 24px rgba(0,0,0,.25)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderBottom: "1px solid var(--line)" }}>
            <span className="tile f-grape" style={{ width: 36, height: 36, borderRadius: 12 }}>{icon(SPARK, 18, "#1a1a2e")}</span>
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <strong style={{ fontSize: 15 }}>Tutor</strong>
              <span className="muted" style={{ fontSize: 12 }}>Hints and questions, never the answer. Saved on this concept.</span>
            </div>
            {msgs.length > 0 && <button type="button" className="btn btn-ghost btn-sm" data-testid="tutor-clear" onClick={() => void clearChat()}>Clear chat</button>}
            <button type="button" className="btn btn-ghost btn-sm btn-icon" aria-label="Close tutor" onClick={() => setOpen(false)}>{icon("M6 6l12 12M18 6L6 18")}</button>
          </div>
          <div aria-live="polite" style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 12, background: "var(--sunk)" }}>
            {!signedIn && (
              <p className="muted" style={{ margin: 0, fontSize: 14 }}><Link href="/sign-in">Sign in</Link> to ask the tutor about this step.</p>
            )}
            {signedIn && msgs.length === 0 && <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: "21px" }}>Stuck? Ask about this step. I’ll point at what to look at, but I won’t hand you the answer.</p>}
            {msgs.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="rise" style={{ alignSelf: "flex-end", maxWidth: "85%", background: "var(--panel)", border: "1.5px solid var(--line)", borderRadius: "16px 16px 4px 16px", padding: "10px 14px", fontSize: 14, lineHeight: "21px", whiteSpace: "pre-wrap" }}>{m.content}</div>
              ) : (
                <div key={i} className="rise" style={{ alignSelf: "flex-start", maxWidth: "92%", display: "flex", gap: 8 }}>
                  <span className="tile f-grape" style={{ width: 28, height: 28, borderRadius: 99, borderWidth: 2, flex: "none" }}>{icon(SPARK, 14, "#1a1a2e")}</span>
                  <div style={{ background: "var(--panel)", border: "1.5px solid var(--line)", borderRadius: "4px 16px 16px 16px", padding: "10px 14px", fontSize: 14, lineHeight: "21px", whiteSpace: "pre-wrap" }}>{m.content}</div>
                </div>
              ),
            )}
            {busy && <span className="muted" style={{ fontSize: 13 }}>Thinking…</span>}
            {note && <p role="status" className="errtext" style={{ margin: 0, fontSize: 13 }}>{note}</p>}
            <div ref={end} />
          </div>
          <div style={{ padding: 12, borderTop: "1px solid var(--line)", display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button type="button" className="chip" style={{ cursor: "pointer" }} disabled={!signedIn || busy} onClick={() => send("Can you give me a hint for this step?")}>Give me a hint</button>
              <button type="button" className="chip" style={{ cursor: "pointer" }} disabled={!signedIn || busy} onClick={() => send("Explain what this step is asking, in simple words.")}>Explain this step</button>
              <button type="button" className="chip" style={{ cursor: "pointer" }} disabled={!signedIn || busy} onClick={() => send("Why might my answer be wrong?")}>Why is this wrong?</button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); void send(text); }} style={{ display: "flex", alignItems: "center", gap: 8, border: "2.5px solid var(--outline)", borderRadius: 16, padding: "4px 4px 4px 12px", background: "var(--sunk)" }}>
              <label className="sr-only" htmlFor="tutor-msg">Message the tutor</label>
              <input id="tutor-msg" ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} disabled={!signedIn} placeholder="Ask about this step" autoComplete="off" style={{ flex: 1, minWidth: 0, border: 0, background: "transparent", color: "var(--ink)", font: "inherit", fontSize: 14, outline: "none" }} />
              <button type="submit" className="btn btn-primary btn-sm btn-icon" aria-label="Send" disabled={!signedIn || busy || !text.trim()}>{icon("M5 12h14M13 6l6 6-6 6", 18)}</button>
            </form>
          </div>
        </aside>
      )}
    </>
  );
}
