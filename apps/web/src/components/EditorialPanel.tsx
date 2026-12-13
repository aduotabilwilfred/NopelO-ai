"use client";

import { useState } from "react";
import Link from "next/link";
import type { EditorialContent } from "@/lib/editorial";
import { ASSISTED_HOURS } from "@/lib/assisted";

/** `inline code` in a paragraph becomes <code>. Everything else is plain text, so nothing here can inject markup. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/g).map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 2 ? <code key={i} className="mono">{part.slice(1, -1)}</code> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

export function EditorialPanel({ track, concept, signedIn, initial, assistedActive, onHints }: { track: string; concept: string; signedIn: boolean; initial: EditorialContent | null; assistedActive: boolean; onHints: () => void }) {
  const [editorial, setEditorial] = useState<EditorialContent | null>(initial);
  const [assisted, setAssisted] = useState(assistedActive);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function giveUp() {
    setBusy(true);
    setError("");
    const res = await fetch("/api/editorial", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ track, concept }) }).catch(() => null);
    if (res?.ok) {
      const out = (await res.json()) as { editorial: EditorialContent; assisted: boolean };
      setEditorial(out.editorial);
      setAssisted(out.assisted);
    } else setError("We could not open the editorial. Please try again.");
    setBusy(false);
  }

  if (!editorial) {
    return (
      <article style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }} data-testid="editorial-locked">
        <div aria-hidden="true" style={{ width: "100%", display: "grid", gap: 8 }}>
          {[92, 100, 70, 85].map((w) => <div key={w} className="skel" style={{ height: 14, width: `${w}%`, borderRadius: 8 }} />)}
        </div>
        <span className="tile f-grape" style={{ width: 48, height: 48 }} aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></svg>
        </span>
        <h2 style={{ margin: 0, fontSize: 20 }}>The editorial opens when you solve it</h2>
        <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: "24px" }}>
          It walks through the reference solution and why it works. Want it now? Giving up opens it, but a pass on this problem in the next {ASSISTED_HOURS} hours won’t count toward your streak, XP or mastery.
        </p>
        {signedIn ? (
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-secondary" onClick={onHints}>Try a hint first</button>
            <button type="button" className="btn btn-ghost" onClick={() => void giveUp()} disabled={busy} data-testid="give-up">{busy ? "Opening…" : "Give up and read it"}</button>
          </div>
        ) : (
          <p style={{ margin: 0, fontSize: 14 }}><Link href="/sign-in">Sign in</Link> to open the editorial once you have solved this.</p>
        )}
        {error && <p role="alert" className="errtext" style={{ margin: 0, fontSize: 13 }}>{error}</p>}
      </article>
    );
  }
  return (
    <article className="rise" style={{ display: "flex", flexDirection: "column", gap: 14 }} data-testid="editorial-open">
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <span className="fill f-grape">Editorial</span>
        <span className="muted" style={{ fontSize: 13 }}>by the NopelO team</span>
      </div>
      {assisted && (
        <p className="well" style={{ margin: 0, padding: "10px 14px", fontSize: 14 }} data-testid="assisted-note">
          You opened this before solving it. If you pass in the next {ASSISTED_HOURS} hours it is recorded as assisted and won’t count toward your streak, XP or mastery. Come back tomorrow for a clean solve.
        </p>
      )}
      {editorial.blocks.length === 0 && <p className="muted" style={{ margin: 0 }}>A written walkthrough for this problem is coming. Here is the reference solution.</p>}
      {editorial.blocks.map((b, i) =>
        b.kind === "h" ? <h2 key={i} style={{ margin: "6px 0 0", fontSize: 19 }}><Inline text={b.text} /></h2>
        : b.kind === "p" ? <p key={i} style={{ margin: 0, fontSize: 15, lineHeight: "25px" }}><Inline text={b.text} /></p>
        : <pre key={i} className="code box" style={{ margin: 0, padding: "12px 16px", fontSize: 13, lineHeight: "22px", overflowX: "auto" }}>{b.text}</pre>,
      )}
      <h2 style={{ margin: "6px 0 0", fontSize: 19 }}>Reference solution</h2>
      <pre className="code box" style={{ margin: 0, padding: "12px 16px", fontSize: 13, lineHeight: "22px", overflowX: "auto" }} data-testid="reference-solution">{editorial.solution}</pre>
    </article>
  );
}
