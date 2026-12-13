"use client";

import { useState } from "react";
import { diffLines, diffStats, withContext } from "@/lib/lineDiff";

export type PastAttempt = { id: string; status: string; passed: number; total: number; runtimeMs: number; code: string; createdAt: string };

const LABEL: Record<string, string> = {
  accepted: "Accepted",
  accepted_assisted: "Accepted (assisted)",
  wrong_answer: "Wrong answer",
  runtime_error: "Runtime error",
  time_limit_exceeded: "Time limit",
  memory_limit_exceeded: "Memory limit",
  rejected: "Rejected",
};
const when = (iso: string) => `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;

/** The Submissions tab: a table of every attempt (oldest is #1) and a diff between any two. */
export function SubmissionsPanel({ history, onLoad }: { history: PastAttempt[]; onLoad: (code: string) => void }) {
  const ordered = [...history].reverse(); // oldest first, so numbers read #1, #2, ...
  const num = new Map(ordered.map((h, i) => [h.id, i + 1]));
  // Until the learner picks, compare the two newest. New submissions arrive while this is mounted, so the defaults are computed, not stored.
  const [pickedOld, setOldId] = useState("");
  const [pickedNew, setNewId] = useState("");
  const oldId = ordered.some((h) => h.id === pickedOld) ? pickedOld : (ordered[Math.max(0, ordered.length - 2)]?.id ?? "");
  const newId = ordered.some((h) => h.id === pickedNew) ? pickedNew : (ordered[ordered.length - 1]?.id ?? "");
  if (history.length === 0) return <p className="muted" style={{ margin: 0 }}>No submissions yet. Your first Submit will show up here.</p>;

  const a = ordered.find((h) => h.id === oldId);
  const b = ordered.find((h) => h.id === newId);
  const lines = a && b ? diffLines(a.code, b.code) : [];
  const stats = diffStats(lines);
  const shown = withContext(lines, 2);
  const opt = (h: PastAttempt) => <option key={h.id} value={h.id}>{`#${num.get(h.id)} · ${LABEL[h.status] ?? h.status}`}</option>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }} data-testid="submissions">
      <div className="box" style={{ overflowX: "auto" }}>
        <table className="tbl">
          <caption className="sr-only">Your submissions</caption>
          <thead>
            <tr><th scope="col">#</th><th scope="col">Result</th><th scope="col">Runtime</th><th scope="col">Detail</th><th scope="col">When</th><th scope="col"><span className="sr-only">Code</span></th></tr>
          </thead>
          <tbody>
            {history.map((h) => {
              const ok = h.status === "accepted" || h.status === "accepted_assisted";
              return (
                <tr key={h.id}>
                  <td className="mono">#{num.get(h.id)}</td>
                  <td><span className={`status ${ok ? "s-ok" : "s-bad"}`}>{LABEL[h.status] ?? h.status}</span></td>
                  <td className="mono">{ok ? `${h.runtimeMs} ms` : "—"}</td>
                  <td className="muted">{h.passed} of {h.total} tests</td>
                  <td className="muted">{when(h.createdAt)}</td>
                  <td><button type="button" onClick={() => onLoad(h.code)} className="btn btn-secondary btn-sm">Load this code</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {ordered.length >= 2 && (
        <>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <strong style={{ fontSize: 14 }}>Compare</strong>
            <select className="input" aria-label="Older submission" value={oldId} onChange={(e) => setOldId(e.target.value)} style={{ width: "auto" }}>{ordered.map(opt)}</select>
            <span className="muted" aria-hidden="true">→</span>
            <select className="input" aria-label="Newer submission" value={newId} onChange={(e) => setNewId(e.target.value)} style={{ width: "auto" }}>{ordered.map(opt)}</select>
            <span className="chip" data-testid="diff-stats"><span style={{ color: "var(--success)" }}>+{stats.added}</span> <span style={{ color: "var(--danger)" }}>−{stats.removed}</span></span>
          </div>
          <div className="code box" role="region" aria-label={`Diff between submission ${num.get(oldId)} and ${num.get(newId)}`} style={{ padding: 0, overflowX: "auto", fontSize: 13, lineHeight: "24px" }} data-testid="diff">
            {shown.length === 0 ? (
              <p className="muted" style={{ margin: 0, padding: "12px 16px" }}>These two submissions have identical code.</p>
            ) : (
              shown.map((l, k) => (
                <div key={k} className={`ln ${l.kind === "add" ? "add" : l.kind === "del" ? "del" : ""}`}>
                  <span className="n">{l.oldNo ?? ""}</span>
                  <span className="n">{l.newNo ?? ""}</span>
                  <span style={{ width: 16, flex: "none" }}>{l.kind === "add" ? "+" : l.kind === "del" ? "−" : " "}</span>
                  <span className="c">{l.text}</span>
                </div>
              ))
            )}
          </div>
          <p className="muted" style={{ margin: 0, fontSize: 13 }}>Only changed lines and two lines of context are shown.</p>
        </>
      )}
    </div>
  );
}
