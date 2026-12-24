"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LEVEL_LABEL, type Level } from "@/lib/problemsMath";

const LEVELS: { id: Level; note: string }[] = [
  { id: "easy", note: "Mostly beginner problems" },
  { id: "medium", note: "One of each difficulty" },
  { id: "hard", note: "Mostly advanced problems" },
];

export function InterviewStart({ tracks, started }: { tracks: { id: string; title: string }[]; started: number }) {
  const router = useRouter();
  const [focus, setFocus] = useState(started > 0 ? "started" : "all");
  const [level, setLevel] = useState<Level>("easy");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/interview", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ focus, level }) });
      if (!res.ok) throw new Error();
      router.push(`/interview/${((await res.json()) as { id: string }).id}`);
    } catch {
      setError("We could not start that just now. Please try again.");
      setBusy(false);
    }
  }

  return (
    <section className="card" aria-label="New interview" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 18 }}>
      <label className="field">
        <span className="lbl">What should it cover?</span>
        <select className="input" value={focus} onChange={(e) => setFocus(e.target.value)}>
          {started > 0 && <option value="started">Tracks I have started ({started})</option>}
          <option value="all">Every track open to me ({tracks.length})</option>
          {tracks.map((t) => <option key={t.id} value={t.id}>Only {t.title}</option>)}
        </select>
      </label>
      <fieldset style={{ border: 0, margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
        <legend className="lbl" style={{ padding: 0, marginBottom: 8 }}>Level</legend>
        {LEVELS.map((l) => (
          <button key={l.id} type="button" aria-pressed={level === l.id} onClick={() => setLevel(l.id)} style={{ padding: "12px 16px", borderRadius: 16, textAlign: "left", cursor: "pointer", color: "var(--ink)", font: "inherit", border: `2.5px solid ${level === l.id ? "var(--focus)" : "var(--line)"}`, background: level === l.id ? "var(--sunk)" : "var(--panel)" }}>
            <strong style={{ display: "block" }}>{LEVEL_LABEL[l.id]}</strong>
            <span className="muted" style={{ fontSize: 13 }}>{l.note}</span>
          </button>
        ))}
      </fieldset>
      <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void start()}>{busy ? "Choosing questions…" : "Start interview"}</button>
        {error && <span role="alert" className="errtext">{error}</span>}
      </div>
    </section>
  );
}
