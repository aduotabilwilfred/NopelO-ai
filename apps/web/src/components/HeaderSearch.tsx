"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ASK_TUTOR_EVENT, enterAction, searchItems, type SearchItem } from "@/lib/searchIndex";

/** Find a concept by name from any page. Enter with nothing highlighted searches the Problems list. */
export function HeaderSearch({ items, askTutor = false }: { items: SearchItem[]; askTutor?: boolean }) {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);
  const box = useRef<HTMLInputElement>(null);
  const hits = useMemo(() => searchItems(items, q), [items, q]);

  function go(href: string) {
    setOpen(false);
    setQ("");
    setAt(-1);
    router.push(href);
  }
  function ask(text: string) {
    setOpen(false);
    setQ("");
    setAt(-1);
    window.dispatchEvent(new CustomEvent(ASK_TUTOR_EVENT, { detail: { text } }));
  }
  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setAt((a) => Math.min(hits.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setAt((a) => Math.max(-1, a - 1)); }
    else if (e.key === "Escape") { setOpen(false); setAt(-1); }
    else if (e.key === "Enter") {
      e.preventDefault();
      const act = enterAction(q, at >= 0 ? hits[at] ?? null : null, askTutor);
      if (act.kind === "go") go(act.href);
      else if (act.kind === "ask") ask(act.text);
    }
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); box.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const showList = open && q.trim().length > 0;

  return (
    <div style={{ position: "relative", flex: askTutor ? "0 1 340px" : "0 1 260px", minWidth: 150 }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <label className="sr-only" htmlFor={`${id}-in`}>{askTutor ? "Ask the tutor or search" : "Search concepts"}</label>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" style={{ position: "absolute", left: 12, top: 12, pointerEvents: "none" }}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
      <input
        id={`${id}-in`}
        ref={box}
        role="combobox"
        aria-expanded={showList}
        aria-controls={`${id}-list`}
        aria-activedescendant={at >= 0 ? `${id}-o${at}` : undefined}
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setAt(-1); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKey}
        placeholder={askTutor ? "Ask the tutor or search" : "Search concepts"}
        autoComplete="off"
        className="input"
        style={{ minHeight: 40, paddingLeft: 36, fontSize: 14, width: "100%" }}
      />
      {!q && !open && <kbd className="mono m-hide" aria-hidden="true" style={{ position: "absolute", right: 10, top: 10, fontSize: 11, color: "var(--muted)", border: "1px solid var(--line)", borderRadius: 6, padding: "1px 6px", pointerEvents: "none" }}>Ctrl K</kbd>}
      {showList && (
        <ul id={`${id}-list`} role="listbox" className="pop" style={{ position: "absolute", top: 46, left: 0, right: 0, zIndex: 70, margin: 0, padding: 6, listStyle: "none", background: "var(--panel)", border: "2.5px solid var(--outline)", borderRadius: 16, minWidth: 280 }}>
          {askTutor && (
            <li role="option" aria-selected={false} data-testid="ask-option" onMouseDown={(e) => e.preventDefault()} onClick={() => ask(q.trim())} style={{ padding: "8px 10px", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 700 }}>Ask the tutor: “{q.trim().slice(0, 60)}”</li>
          )}
          {hits.length === 0 && <li className="muted" style={{ padding: "8px 10px", fontSize: 14 }}>{askTutor ? "No concept matches. Press Enter to ask the tutor." : "No concept matches. Press Enter to search problems."}</li>}
          {hits.map((h, i) => (
            <li key={h.href} id={`${id}-o${i}`} role="option" aria-selected={i === at} onMouseDown={(e) => e.preventDefault()} onClick={() => go(h.href)} onMouseEnter={() => setAt(i)} style={{ padding: "8px 10px", borderRadius: 10, cursor: "pointer", display: "flex", flexDirection: "column", background: i === at ? "var(--sunk)" : "transparent" }}>
              <span style={{ fontWeight: 700, fontSize: 14 }}>{h.title}</span>
              <span className="muted" style={{ fontSize: 12 }}>{h.track}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
