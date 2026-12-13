"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Moment } from "@/lib/momentsMath";

export const MOMENT_EVENT = "nopelo:moment";

/** Tell the page that something worth celebrating happened. Does nothing for a missing moment. */
export function announce(moment: Moment | null | undefined) {
  if (moment && typeof window !== "undefined") window.dispatchEvent(new CustomEvent(MOMENT_EVENT, { detail: moment }));
}

type Toast = { id: number; kind: "xp" | "streak"; title: string; body: string; xp: number; from?: number; to?: number };
type Modal = { kind: "mastered"; moment: Moment } | { kind: "track"; moment: Moment };

const calm = () => typeof document !== "undefined" && (document.documentElement.dataset.reduceMotion === "1" || window.matchMedia("(prefers-reduced-motion: reduce)").matches);

/** Toasts stay until you dismiss them (never on a timer). Modals open for a mastered concept and a finished track. */
export function MomentHost() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [modals, setModals] = useState<Modal[]>([]);
  const next = useRef(1);
  const closeRef = useRef<HTMLButtonElement>(null);

  const onMoment = useCallback((e: Event) => {
    const m = (e as CustomEvent<Moment>).detail;
    const add: Toast[] = [];
    if (m.xp > 0 || m.to > m.from) {
      add.push({
        id: next.current++,
        kind: "xp",
        title: m.xp > 0 ? `+${m.xp} XP · ${m.concept.title}` : m.concept.title,
        body: `Mastery ${m.from}% → ${m.to}%`,
        xp: m.xp,
        from: m.from,
        to: m.to,
      });
    }
    if (m.streak) {
      add.push({ id: next.current++, kind: "streak", title: `${m.streak}-day streak`, body: m.streak >= 7 ? "A week or more in a row. Nice." : "You’re building a habit.", xp: 0 });
    }
    setToasts((t) => [...t, ...add].slice(-3));
    const ms: Modal[] = [];
    if (m.mastered) ms.push({ kind: "mastered", moment: m });
    if (m.trackComplete) ms.push({ kind: "track", moment: m });
    if (ms.length) setModals((q) => [...q, ...ms]);
  }, []);

  useEffect(() => {
    window.addEventListener(MOMENT_EVENT, onMoment);
    return () => window.removeEventListener(MOMENT_EVENT, onMoment);
  }, [onMoment]);

  const modal = modals[0] ?? null;
  const close = () => setModals((q) => q.slice(1));
  useEffect(() => {
    if (!modal) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal]);

  return (
    <>
      <div aria-live="polite" className="moment-toasts" style={{ position: "fixed", left: 20, bottom: 20, display: "flex", flexDirection: "column", gap: 12, zIndex: 60, maxWidth: "calc(100vw - 40px)" }}>
        {toasts.map((t) => (
          <div key={t.id} role="status" data-testid="moment-toast" className="card rise" style={{ display: "flex", gap: 14, alignItems: "center", padding: "14px 16px", margin: 0, width: 360, maxWidth: "100%" }}>
            <span className={`tile ${t.kind === "xp" ? "f-sun" : "f-peach"}`} style={{ width: 44, height: 44, borderRadius: 14, flex: "none" }}>
              {t.kind === "xp" ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#1a1a2e" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.7-5.3 4.8 1.6 7L12 17.6 5.7 21.1l1.6-7L2 9.3l7.1-.7z" /></svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#1a1a2e" aria-hidden="true"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.3 1 2 1.8 2.2C10.5 8 11 5.5 12 3z" /></svg>
              )}
            </span>
            <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
              <strong style={{ fontSize: 15 }}>{t.title}</strong>
              <span className="muted" style={{ fontSize: 13 }}>{t.body}</span>
              {t.kind === "xp" && t.to !== undefined && (
                <span className="box" aria-hidden="true" style={{ height: 8, padding: 0, borderRadius: 99, overflow: "hidden", display: "block" }}>
                  <span className="fill f-mint" style={{ display: "block", height: "100%", width: `${t.to}%`, borderRadius: 99 }} />
                </span>
              )}
            </span>
            <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label="Dismiss" onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        ))}
      </div>

      {modal && (
        <div role="presentation" onClick={close} style={{ position: "fixed", inset: 0, background: "rgba(8,8,16,.62)", display: "grid", placeItems: "center", zIndex: 70, padding: 20 }}>
          <div role="dialog" aria-modal="true" aria-labelledby="moment-title" data-testid={`moment-${modal.kind}`} className="card pop" onClick={(e) => e.stopPropagation()} style={{ width: 440, maxWidth: "100%", padding: "32px 28px", margin: 0, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, position: "relative", overflow: "hidden" }}>
            {!calm() && <Confetti />}
            <span className={`tile ${modal.kind === "mastered" ? "f-sky" : "f-mint"}`} style={{ width: 84, height: 84, borderRadius: 26 }}>
              {modal.kind === "mastered" ? (
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
              ) : (
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a3 3 0 0 0 3 3M16 6h4v1a3 3 0 0 1-3 3M12 13v4M8 20h8" /></svg>
              )}
            </span>
            <span className="chip" style={{ fontSize: 12, letterSpacing: ".06em" }}>{modal.kind === "mastered" ? "CONCEPT MASTERED" : "TRACK COMPLETE"}</span>
            <h2 id="moment-title" style={{ margin: 0, fontSize: 26, lineHeight: "32px" }}>
              {modal.kind === "mastered" ? modal.moment.concept.title : modal.moment.trackComplete!.title}
            </h2>
            {modal.kind === "mastered" ? (
              <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: "22px" }}>
                Every step is done.{" "}
                {modal.moment.unlocked.length > 0
                  ? `This unlocks ${modal.moment.unlocked.length} ${modal.moment.unlocked.length === 1 ? "concept" : "concepts"}, including ${modal.moment.unlocked[0]}.`
                  : "Nothing new unlocks, but your roadmap just got greener."}
              </p>
            ) : (
              <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: "22px" }}>
                All {modal.moment.trackComplete!.concepts} concepts are mastered. Your progress is yours to keep.
              </p>
            )}
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", marginTop: 6 }}>
              {modal.kind === "mastered" ? (
                <>
                  {modal.moment.nextConcept && (
                    <Link href={`/learn/${modal.moment.concept.track}/${modal.moment.nextConcept.id}`} className="btn btn-primary" onClick={close}>Next concept</Link>
                  )}
                  <Link href="/roadmap" className="btn btn-secondary" onClick={close}>See on roadmap</Link>
                </>
              ) : (
                <>
                  {modal.moment.certificateId && (
                    <Link href="/certificates" className="btn btn-primary" onClick={close}>See your certificate</Link>
                  )}
                  {modal.moment.trackComplete!.next && (
                    <Link href={`/learn/${modal.moment.trackComplete!.next.id}`} className={modal.moment.certificateId ? "btn btn-secondary" : "btn btn-primary"} onClick={close}>Start {modal.moment.trackComplete!.next.title}</Link>
                  )}
                  <Link href="/roadmap" className="btn btn-secondary" onClick={close}>See the roadmap</Link>
                </>
              )}
            </div>
            <button ref={closeRef} type="button" className="btn btn-ghost btn-sm" onClick={close}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}

const CONFETTI = [
  ["8%", "12%", "var(--sun, #ffd23f)"], ["22%", "6%", "var(--pink, #f59ac0)"], ["80%", "10%", "var(--mint, #8de0b6)"], ["92%", "22%", "var(--sky, #66a3ff)"],
  ["14%", "30%", "var(--sky, #66a3ff)"], ["88%", "40%", "var(--sun, #ffd23f)"], ["5%", "55%", "var(--mint, #8de0b6)"], ["95%", "62%", "var(--pink, #f59ac0)"],
] as const;

function Confetti() {
  return (
    <>
      {CONFETTI.map(([left, top, bg], i) => (
        <span key={i} aria-hidden="true" className="tilt" style={{ position: "absolute", left, top, width: 10, height: 10, background: bg, borderRadius: 2, transform: `rotate(${i * 27}deg)` }} />
      ))}
    </>
  );
}
