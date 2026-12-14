"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { HINT_XP_COST } from "@/lib/progressMath";
import { useRef, useState } from "react";
import { announce } from "./MomentHost";
import { MathView } from "./MathView";
import { parseExpr, ParseError, type Node } from "@/lib/mathExpr";
import type { PublicDerivation } from "@/lib/exercisePublic";

type LineVerdict = { line: number; status: "equivalent" | "different" | "unreadable" | "empty"; message?: string };
type Verdict = { lines: LineVerdict[]; correct: number; total: number; solved: boolean };

const SYMBOLS: { label: string; insert: string; back: number }[] = [
  { label: "^", insert: "^", back: 0 },
  { label: "a/b", insert: "/", back: 0 },
  { label: "( )", insert: "()", back: 1 },
  { label: "√", insert: "sqrt()", back: 1 },
  { label: "exp", insert: "exp()", back: 1 },
  { label: "σ", insert: "sigma()", back: 1 },
  { label: "π", insert: "pi", back: 0 },
];

function tryParse(src: string, vars: string[]): { node: Node } | { error: string } | null {
  if (!src.trim()) return null;
  try {
    return { node: parseExpr(src, vars) };
  } catch (e) {
    return { error: e instanceof ParseError ? e.message : "Could not read that." };
  }
}

/** The derivation step: given lines are typeset, blank lines take typed maths with a live preview. */
export function DerivationExercise({ track, concept, exercise, signedIn, nextHref }: { track: string; concept: string; exercise: PublicDerivation; signedIn: boolean; nextHref: string | null }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const [spent, setSpent] = useState(0);
  const [hints, setHints] = useState<Record<number, string[]>>({});
  const [focus, setFocus] = useState<number | null>(null);
  const refs = useRef<Record<number, HTMLInputElement | null>>({});

  const blanks = exercise.lines.map((l, i) => (l.blank ? i : -1)).filter((i) => i >= 0);
  const activeBlank = focus ?? blanks.find((i) => verdict?.lines.find((v) => v.line === i)?.status !== "equivalent") ?? blanks[0];
  const totalHints = exercise.lines[activeBlank]?.hintCount ?? 0;
  const shown = hints[activeBlank] ?? [];

  async function post(body: object) {
    const res = await fetch("/api/exercise", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "derivation", track, concept, ...body }) });
    if (res.status === 429) throw new Error("Slow down a little. Try again in a minute.");
    if (!res.ok) throw new Error("We could not do that just now. Please try again.");
    return res.json();
  }

  async function check() {
    setChecking(true);
    setError("");
    try {
      const answers = Object.fromEntries(Object.entries(values).filter(([, v]) => v.trim() !== ""));
      const out = (await post({ action: "check", answers })) as Verdict & { moment?: Parameters<typeof announce>[0] };
      setVerdict(out);
      announce(out.moment);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setChecking(false);
    }
  }

  async function hint() {
    setError("");
    try {
      const out = (await post({ action: "hint", line: activeBlank, n: shown.length })) as { hint: string; charged?: number };
      setHints((h) => ({ ...h, [activeBlank]: [...(h[activeBlank] ?? []), out.hint] }));
      setSpent(out.charged ?? 0);
      if (out.charged) router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  function insert(i: number, sym: (typeof SYMBOLS)[number]) {
    const el = refs.current[i];
    const cur = values[String(i)] ?? "";
    const at = el?.selectionStart ?? cur.length;
    const end = el?.selectionEnd ?? at;
    const next = cur.slice(0, at) + sym.insert + cur.slice(end);
    setValues((v) => ({ ...v, [String(i)]: next }));
    setVerdict(null);
    requestAnimationFrame(() => {
      el?.focus();
      const pos = at + sym.insert.length - sym.back;
      el?.setSelectionRange(pos, pos);
    });
  }

  const filled = blanks.filter((i) => (values[String(i)] ?? "").trim() !== "").length;

  return (
    <div className="byhand-grid">
      <div style={{ display: "flex", flexDirection: "column", gap: 20, minWidth: 0 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 26 }}>{exercise.title}</h2>
          <p className="muted" style={{ margin: "6px 0 0", fontSize: 16 }}>{exercise.instructions}</p>
        </div>

        <ol className="card" style={{ listStyle: "none", margin: 0, padding: 8, display: "flex", flexDirection: "column" }}>
          {exercise.lines.map((l, i) => {
            const v = verdict?.lines.find((x) => x.line === i);
            const raw = values[String(i)] ?? "";
            const parsed = l.blank ? tryParse(raw, exercise.variables) : null;
            const given = !l.blank && l.expr ? tryParse(l.expr, exercise.variables) : null;
            const tone = v?.status === "equivalent" ? "var(--success)" : v && v.status !== "empty" ? "var(--danger)" : undefined;
            return (
              <li key={i} style={{ display: "grid", gridTemplateColumns: "32px minmax(0, 1fr)", gap: 12, padding: "14px 12px", borderBottom: i < exercise.lines.length - 1 ? "1px solid var(--line)" : 0 }}>
                <span className="muted mono" style={{ fontSize: 14, paddingTop: l.blank ? 12 : 2 }}>{i + 1}</span>
                {!l.blank ? (
                  <div>{given && "node" in given ? <MathView node={given.node} label={l.label} /> : <span>{l.label} {l.expr}</span>}</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      {l.label && <span style={{ fontFamily: '"Times New Roman", serif', fontSize: 22 }}>{l.label}</span>}
                      <input
                        ref={(el) => { refs.current[i] = el; }}
                        className="input mono"
                        style={{ flex: "1 1 220px", minWidth: 0, borderColor: tone, borderWidth: tone ? 2 : undefined }}
                        aria-label={`Line ${i + 1}${l.label ? `, ${l.label}` : ""}${v ? (v.status === "equivalent" ? ", equivalent" : v.status === "empty" ? "" : ", not right yet") : ""}`}
                        autoComplete="off"
                        autoCapitalize="off"
                        spellCheck={false}
                        placeholder="Type the expression"
                        value={raw}
                        onFocus={() => setFocus(i)}
                        onChange={(e) => { setValues((p) => ({ ...p, [String(i)]: e.target.value })); setVerdict(null); }}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void check(); } }}
                      />
                      {v?.status === "equivalent" && <span className="chip" style={{ borderColor: "var(--success)", color: "var(--success)" }}>Equivalent</span>}
                      {v?.status === "different" && <span className="chip" style={{ borderColor: "var(--danger)", color: "var(--danger)" }}>Not equivalent</span>}
                      {v?.status === "unreadable" && <span className="chip">Could not read</span>}
                    </div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} aria-label="Symbols">
                      {SYMBOLS.map((s) => (
                        <button key={s.label} type="button" className="btn btn-ghost btn-sm" style={{ minWidth: 36 }} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(i, s)}>{s.label}</button>
                      ))}
                    </div>
                    <div className="well" style={{ padding: "10px 14px", minHeight: 48, display: "flex", alignItems: "center", gap: 12 }}>
                      <span className="muted" style={{ fontSize: 12, letterSpacing: ".06em" }}>PREVIEW</span>
                      {parsed && "node" in parsed ? <MathView node={parsed.node} label={l.label} /> : parsed ? <span className="muted" style={{ fontSize: 14 }}>{parsed.error}</span> : <span className="muted" style={{ fontSize: 14 }}>Your line shows here as you type.</span>}
                    </div>
                    {v && v.message && v.status !== "empty" && <p role="status" className="muted" style={{ margin: 0, fontSize: 14 }}>{v.message}</p>}
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        {error && <p role="alert" className="errtext" style={{ margin: 0 }}>{error}</p>}
        {spent > 0 && <p role="status" className="muted" data-testid="hint-spent" style={{ margin: 0, fontSize: 14 }}>That hint cost {spent} XP.</p>}

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <button type="button" className="btn btn-accent" disabled={checking || filled === 0} onClick={() => void check()}>{checking ? "Checking…" : "Check"}</button>
          <button type="button" className="btn btn-secondary" disabled={shown.length >= totalHints} onClick={() => void hint()}>
            {totalHints === 0 ? "No hints" : shown.length >= totalHints ? `All ${totalHints} hints shown` : `Hint ${shown.length + 1} of ${totalHints} (−${HINT_XP_COST} XP)`}
          </button>
        </div>
      </div>

      <aside aria-label="Help" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {verdict?.solved ? (
          <section className="card pop" role="status" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10, background: "var(--success-soft)", borderColor: "var(--success)" }}>
            <strong>Derivation complete</strong>
            <span style={{ fontSize: 14 }}>{signedIn ? "This step is saved." : <><Link href="/sign-up">Create an account</Link> to keep your progress.</>}</span>
            {nextHref && <Link href={nextHref} className="btn btn-primary btn-sm" style={{ alignSelf: "flex-start" }}>Next step</Link>}
          </section>
        ) : null}
        <section className="box" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          <strong>What the checker can say</strong>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 14, lineHeight: "20px" }}>
            <span><span className="chip" style={{ borderColor: "var(--success)", color: "var(--success)" }}>Equivalent</span> <span className="muted">Same expression as the next step, in any form.</span></span>
            <span><span className="chip" style={{ borderColor: "var(--danger)", color: "var(--danger)" }}>Not equivalent</span> <span className="muted">It differs for some x. We show one.</span></span>
            <span><span className="chip">Could not read</span> <span className="muted">For example a missing bracket. Nothing is marked wrong.</span></span>
          </div>
        </section>
        {shown.length > 0 && (
          <section className="well" aria-live="polite" style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
            <strong style={{ fontSize: 14 }}>Stuck on line {activeBlank + 1}?</strong>
            {shown.map((h, n) => <span key={n} style={{ fontSize: 14, lineHeight: "20px" }}>{h}</span>)}
          </section>
        )}
        <section className="well muted" style={{ padding: "12px 16px", fontSize: 14, lineHeight: "20px" }}>
          {filled} of {blanks.length} lines filled. Press Enter in a line to check. Each hint costs 2 XP, once, and nothing after you have solved this.
        </section>
      </aside>
    </div>
  );
}
