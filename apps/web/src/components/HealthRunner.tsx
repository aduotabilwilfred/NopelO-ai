"use client";

import { useActionState } from "react";
import type { Check } from "@/lib/integrations";

export type RunState = { checks: Check[]; at: string } | { message: string } | null;

const LABEL = { ok: "Working", warn: "Check this", fail: "Broken", off: "Off" } as const;
const COLOR = { ok: "var(--success)", warn: "var(--sun, #e0a800)", fail: "var(--danger)", off: "var(--muted)" } as const;

export function Row({ c }: { c: Check }) {
  return (
    <article className="card" data-testid="health-row" data-level={c.level} style={{ padding: "12px 16px", display: "flex", gap: 12, alignItems: "baseline", flexWrap: "wrap", borderColor: c.level === "fail" ? "var(--danger)" : undefined }}>
      <strong style={{ minWidth: 220 }}>{c.label}</strong>
      <span className="chip" style={{ color: COLOR[c.level], fontWeight: 700 }}>{LABEL[c.level]}</span>
      <span className="muted" style={{ fontSize: 14, flex: "1 1 260px" }}>{c.detail}{c.ms !== undefined ? ` (${c.ms} ms)` : ""}</span>
    </article>
  );
}

export function HealthRunner({ run, sendTest, hasEmail }: { run: () => Promise<RunState>; sendTest: () => Promise<RunState>; hasEmail: boolean }) {
  const [live, runAction, running] = useActionState<RunState>(run, null);
  const [mail, mailAction, sending] = useActionState<RunState>(sendTest, null);
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <form action={runAction}><button type="submit" className="btn btn-primary" disabled={running} data-testid="run-live">{running ? "Running, this can take a minute…" : "Run live checks"}</button></form>
        {hasEmail && <form action={mailAction}><button type="submit" className="btn btn-secondary" disabled={sending} data-testid="send-test">{sending ? "Sending…" : "Email me a test message"}</button></form>}
      </div>
      {mail && "message" in mail && <p role="status" className="well" style={{ margin: 0, padding: 12 }} data-testid="mail-result">{mail.message}</p>}
      {live && "checks" in live && (
        <>
          <h2 style={{ margin: "8px 0 0", fontSize: 20 }}>Live results <span className="muted" style={{ fontSize: 14, fontWeight: 400 }}>at {live.at}</span></h2>
          {live.checks.map((c) => <Row key={c.id} c={c} />)}
        </>
      )}
    </section>
  );
}
