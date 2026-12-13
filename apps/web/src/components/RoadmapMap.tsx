"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Ring } from "./Ring";
import { layoutTrack, nodeState, NODE_H, NODE_W, type NodeState } from "@/lib/roadmapLayout";

export type RoadmapConcept = {
  id: string;
  title: string;
  module: string;
  moduleTitle: string;
  prerequisites: string[];
  steps: string[];
  stepsDone: string[];
  mastery: number;
  href: string;
};
export type RoadmapTrack = { id: string; title: string; order: number; modules: { id: string; title: string }[]; concepts: RoadmapConcept[]; mastery: number };
export type UpNext = { title: string; track: string; trackOrder: number; href: string };

const COLORS = ["var(--mint)", "var(--sky)", "var(--accent)", "var(--pink)", "var(--peach)", "var(--grape)"];
const TILES = ["f-mint", "f-sky", "f-sun", "f-pink", "f-peach", "f-grape"];
const STEP_LABEL: Record<string, string> = { explainer: "Explain", derivation: "Derivation", by_hand: "By hand", shape: "Shapes", code: "Code", quiz: "Quiz" };
const color = (order: number) => COLORS[(order - 1) % COLORS.length];

const legend = (bg: string, border: string) => <span style={{ width: 16, height: 16, borderRadius: 99, background: bg, border }} />;

export function RoadmapMap({ tracks, upNext, signedIn }: { tracks: RoadmapTrack[]; upNext: UpNext[]; signedIn: boolean }) {
  const [trackId, setTrackId] = useState(tracks[0]?.id ?? "");
  const [selected, setSelected] = useState<string | null>(null);
  const track = tracks.find((t) => t.id === trackId) ?? tracks[0];
  const tc = color(track.order);

  const { layout, states, byId } = useMemo(() => {
    const layout = layoutTrack(track.concepts, track.modules.map((m) => m.id));
    const byId = new Map(track.concepts.map((c) => [c.id, c]));
    const states = new Map<string, NodeState>(
      track.concepts.map((c) => [c.id, nodeState(c.mastery, c.prerequisites.filter((p) => byId.has(p)).map((p) => byId.get(p)!.mastery))]),
    );
    return { layout, states, byId };
  }, [track]);

  const sel = selected ? byId.get(selected) ?? null : null;
  const selState = sel ? states.get(sel.id)! : null;
  const moduleTitle = new Map(track.modules.map((m) => [m.id, m.title]));
  const pick = (id: string) => setSelected(id);

  return (
    <div className="road">
      <main style={{ flex: "1 1 auto", minWidth: 0, display: "flex", flexDirection: "column", padding: "24px 28px 28px", gap: 16, ["--tc" as string]: tc }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 20, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 400px" }}>
            <h1 style={{ margin: "0 0 4px", fontSize: 30, lineHeight: "36px", fontWeight: 800 }}>Roadmap</h1>
            <p className="muted" style={{ margin: 0, fontSize: 15 }}>
              {tracks.length} tracks, {tracks.reduce((n, t) => n + t.concepts.length, 0)} concepts. Lines show what each concept builds on. Or test yourself with the <Link href="/learn/mocks">mock assessments</Link>.
            </p>
          </div>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13 }}>{legend("var(--tc)", "2px solid #1a1a2e")}Mastered</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13 }}>{legend("conic-gradient(var(--tc) 0 50%, var(--sunk) 0)", "2px solid var(--outline)")}In progress</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13 }}>{legend("var(--panel)", "2px solid var(--outline)")}Available</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13 }}>{legend("var(--sunk)", "2px dashed var(--line)")}Locked</span>
          </div>
        </div>

        <div role="tablist" aria-label="Tracks" className="tabs">
          {tracks.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={t.id === track.id} className="tab" style={{ gap: 10 }} onClick={() => { setTrackId(t.id); setSelected(null); }}>
              <span className={`tile ${TILES[(t.order - 1) % TILES.length]}`} style={{ width: 24, height: 24, fontSize: 12, borderWidth: 2, borderRadius: 8 }}>{t.order}</span>
              {t.title}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <span className="tile" style={{ width: 48, height: 48, background: "var(--tc)", fontSize: 20 }}>{track.order}</span>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <strong style={{ fontSize: 20 }}>{track.title}</strong>
            <span className="muted" style={{ fontSize: 14 }}>{track.modules.length} modules · {track.concepts.length} concepts</span>
          </div>
          <div style={{ width: 240, display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}><span className="muted">Track mastery</span><strong>{track.mastery}%</strong></div>
            <div className="bar"><span style={{ width: `${track.mastery}%`, background: "var(--tc)" }} /></div>
          </div>
        </div>

        <div className="card" style={{ position: "relative", flex: 1, minHeight: 560, overflow: "auto", background: "var(--sunk)", backgroundImage: "radial-gradient(var(--line) 1px, transparent 1px)", backgroundSize: "22px 22px" }}>
          <div style={{ position: "relative", width: layout.width, height: Math.max(560, layout.height) }}>
            {layout.columns.map((c) => (
              <span key={c.module} className="mono muted" style={{ position: "absolute", left: c.x, top: 22, fontSize: 12, letterSpacing: ".06em", textTransform: "uppercase", maxWidth: NODE_W }}>{moduleTitle.get(c.module)}</span>
            ))}
            <svg width={layout.width} height={Math.max(560, layout.height)} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              {layout.edges.map((e) => {
                const dim = states.get(e.to) === "locked";
                return <path key={`${e.from}-${e.to}`} d={e.d} fill="none" stroke={dim ? "var(--line)" : "var(--tc)"} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={dim ? "5 6" : undefined} opacity={dim ? 1 : 0.75} />;
              })}
            </svg>
            {layout.nodes.map((n) => {
              const c = byId.get(n.id)!;
              const st = states.get(n.id)!;
              const icStyle: React.CSSProperties =
                st === "mastered" ? { background: "var(--tc)" } : st === "progress" ? { background: `conic-gradient(var(--tc) 0 ${c.mastery}%, var(--sunk) 0)` } : st === "available" ? { background: "var(--panel)" } : {};
              return (
                <button
                  key={n.id}
                  type="button"
                  className={`node${st === "locked" ? " locked" : ""}${selected === n.id ? " sel" : ""}`}
                  style={{ left: n.x, top: n.y, width: NODE_W, minHeight: NODE_H }}
                  aria-label={`${c.title}, ${st === "progress" ? `${c.mastery}% mastered` : st}`}
                  aria-pressed={selected === n.id}
                  onClick={() => pick(n.id)}
                >
                  <span className="ic" style={icStyle}>
                    {st === "mastered" && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
                    )}
                    {st === "locked" && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
                    )}
                  </span>
                  <span style={{ flex: 1, minWidth: 0, lineHeight: "18px" }}>{c.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </main>

      <aside style={{ flex: "0 0 360px", borderLeft: "1px solid var(--line)", background: "var(--panel)", padding: 24, display: "flex", flexDirection: "column", gap: 18 }}>
        {sel && selState ? (
          <div className="card pop" key={sel.id} style={{ padding: 22, display: "flex", flexDirection: "column", gap: 16, boxShadow: "var(--hard)", ["--tc" as string]: tc }}>
            <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
              <Ring percent={sel.mastery} size={64} label={`${sel.title}: ${sel.mastery}% mastered`} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                <span className="muted" style={{ fontSize: 13 }}>{sel.moduleTitle}</span>
                <strong style={{ fontSize: 20, lineHeight: "24px" }}>{sel.title}</strong>
              </div>
              <button type="button" className="btn btn-ghost btn-sm btn-icon" aria-label="Close preview" onClick={() => setSelected(null)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.max(1, Math.min(sel.steps.length, 5))}, 1fr)`, gap: 6 }}>
              {sel.steps.map((s) => {
                const done = sel.stepsDone.includes(s);
                return (
                  <div key={s} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "10px 4px", borderRadius: 12, background: "var(--sunk)", fontSize: 12, fontWeight: 700 }}>
                    <span style={{ width: 12, height: 12, borderRadius: 99, border: "2px solid var(--outline)", background: done ? "var(--success)" : "transparent" }} />
                    {STEP_LABEL[s] ?? s}
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}><span className="muted">Items done</span><strong>{sel.stepsDone.length} of {sel.steps.length}</strong></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}><span className="muted">Mastery</span><strong>{sel.mastery}%</strong></div>
            {selState === "locked" && (
              <div className="well" style={{ padding: "12px 14px", fontSize: 14, lineHeight: "20px", display: "flex", gap: 10 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none", marginTop: 2 }}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
                <span>Master the concepts it builds on first, or take its quiz to test out.</span>
              </div>
            )}
            <Link href={sel.href} className="btn btn-primary">
              {selState === "mastered" ? "Review" : selState === "progress" ? "Continue" : "Start"}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </div>
        ) : (
          <div className="well" style={{ padding: 24, textAlign: "center", color: "var(--muted)", fontSize: 15, lineHeight: "22px" }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="6" cy="19" r="2.5" /><circle cx="18" cy="5" r="2.5" /><path d="M8.5 19H16a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h7.5" /></svg>
            <p style={{ margin: "10px 0 0" }}>Pick a concept on the map to preview it.</p>
          </div>
        )}
        <div className="box" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          <strong style={{ fontSize: 15 }}>{signedIn ? "Up next for you" : "Where to begin"}</strong>
          {upNext.map((u) => (
            <Link key={u.href} href={u.href} style={{ display: "flex", gap: 10, alignItems: "center", textDecoration: "none", color: "var(--ink)", fontSize: 14 }}>
              <span className="dot" style={{ background: color(u.trackOrder) }} />
              {u.title}
              <span className="muted" style={{ marginLeft: "auto", textAlign: "right" }}>{u.track}</span>
            </Link>
          ))}
        </div>
      </aside>
    </div>
  );
}
