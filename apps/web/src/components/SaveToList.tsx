"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Row = { id: string; title: string; count: number; has: boolean };

/** A "Save" button in the concept header: tick the lists this concept belongs to, or start a new one. */
export function SaveToList({ track, concept, signedIn }: { track: string; concept: string; signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const box = useRef<HTMLDivElement>(null);

  async function load() {
    try {
      const res = await fetch(`/api/lists?track=${encodeURIComponent(track)}&concept=${encodeURIComponent(concept)}`);
      const data = (await res.json()) as { lists?: Row[] };
      setRows(data.lists ?? []);
    } catch {
      setErr("Could not load your lists.");
    }
  }
  useEffect(() => {
    if (!open) return;
    void load();
    const onDown = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); window.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function post(body: unknown) {
    setErr("");
    const res = await fetch("/api/lists", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) setErr(res.status === 409 ? "That list is full." : "Something went wrong. Try again.");
    await load();
    return res.ok;
  }

  return (
    <div ref={box} style={{ position: "relative" }}>
      <button type="button" className="btn btn-secondary btn-sm" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill={rows?.some((r) => r.has) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" /></svg>
        Save
      </button>
      {open && (
        <div role="menu" aria-label="Save to a study list" className="pop" style={{ position: "absolute", right: 0, top: 44, zIndex: 55, width: 280, background: "var(--panel)", border: "2.5px solid var(--outline)", borderRadius: 16, padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
          {!signedIn ? (
            <p className="muted" style={{ margin: 0, fontSize: 14 }}><Link href="/sign-in">Sign in</Link> to save concepts to your own study lists.</p>
          ) : (
            <>
              <strong style={{ fontSize: 14 }}>Save to a list</strong>
              {rows === null && <span className="muted" style={{ fontSize: 13 }}>Loading…</span>}
              {rows?.length === 0 && <span className="muted" style={{ fontSize: 13 }}>No lists yet. Name one below.</span>}
              {rows?.map((r) => (
                <label key={r.id} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, cursor: "pointer" }}>
                  <input type="checkbox" checked={r.has} onChange={() => post({ action: r.has ? "remove" : "add", listId: r.id, track, concept })} />
                  <span style={{ flex: 1 }}>{r.title}</span>
                  <span className="mono muted" style={{ fontSize: 12 }}>{r.count}</span>
                </label>
              ))}
              <form onSubmit={async (e) => { e.preventDefault(); if (await post({ action: "create", name, track, concept })) setName(""); }} style={{ display: "flex", gap: 6 }}>
                <label className="sr-only" htmlFor="save-new-list">New list name</label>
                <input id="save-new-list" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="New list" autoComplete="off" style={{ minHeight: 38, flex: 1, minWidth: 0, fontSize: 14 }} />
                <button type="submit" className="btn btn-primary btn-sm" disabled={!name.trim()}>Add</button>
              </form>
              {err && <p role="alert" className="errtext" style={{ margin: 0, fontSize: 13 }}>{err}</p>}
              <Link href="/lists" style={{ fontSize: 13, fontWeight: 700 }}>All study lists</Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
