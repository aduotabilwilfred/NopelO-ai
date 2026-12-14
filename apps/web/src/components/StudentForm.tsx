"use client";

import { useState } from "react";

const MESSAGES: Record<string, string> = {
  not_school_email: "That does not look like a school address. Use the one your school gave you (it often ends in .edu, .edu.ng, .ac.uk and similar).",
  too_soon: "We just sent one. Give it a minute, then try again.",
  email_taken: "That school address is already used by another account.",
  email_failed: "We could not send the email right now. Please try again later.",
  sign_in: "Please sign in again.",
};

/** Asks for a school email and sends a confirmation link to it. */
export function StudentForm({ percent, active, until, pendingEmail }: { percent: number; active: boolean; until: string | null; pendingEmail: string | null }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(pendingEmail ? { ok: true, text: `We sent a link to ${pendingEmail}. Open it to finish.` } : null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/student/start", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      setMsg(res.ok && out.ok ? { ok: true, text: `We sent a link to ${email.trim()}. It works for 24 hours.` } : { ok: false, text: MESSAGES[out.error ?? ""] ?? "We could not send that. Please try again." });
    } catch {
      setMsg({ ok: false, text: "We could not reach the server. Check your connection." });
    }
    setBusy(false);
  }

  return (
    <div style={{ display: "grid", gap: 8 }} data-testid="student-box">
      {active && until && <p className="fill f-sun" data-testid="student-active" style={{ margin: 0, width: "fit-content" }}>Student price on until {until}</p>}
      <form onSubmit={(e) => void send(e)} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input className="input" type="email" aria-label="School email" placeholder="you@school.edu" required value={email} onChange={(e) => setEmail(e.target.value)} style={{ flex: 1, minWidth: 200 }} />
        <button type="submit" className="btn btn-secondary btn-sm" disabled={busy || !email.trim()}>{active ? "Confirm again" : `Get ${percent}% off`}</button>
      </form>
      {msg && <p role="status" className={msg.ok ? "muted" : "errtext"} data-testid="student-msg" style={{ margin: 0, fontSize: 13 }}>{msg.text}</p>}
    </div>
  );
}
