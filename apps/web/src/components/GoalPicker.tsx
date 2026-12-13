"use client";

import { useState } from "react";
import { GOALS } from "@/lib/placementMath";
import { saveGoalAction } from "@/app/(onboarding)/onboarding/actions";
import { arrowRight, check, OnboardingFooter } from "./OnboardingBits";

const ICONS = [
  { tile: "f-sun", path: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4M12 13v4M8 21h8M9 17h6" },
  { tile: "f-sky", circles: [[6, 19, 2.5], [18, 5, 2.5]], path: "M8.5 19H16a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h7.5" },
  { tile: "f-pink", circles: [[12, 12, 9], [12, 12, 5], [12, 12, 1.5]], path: "" },
];

const icon = (n: (typeof ICONS)[number]) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
    {n.circles?.map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} />)}
    {n.path && <path d={n.path} />}
  </svg>
);

/** Three goal cards in a row, one chosen, then a Continue bar: the "welcome and goal" artboard. */
export function GoalPicker({ first, initial, sawFirstExercise }: { first: string; initial: string | null; sawFirstExercise: boolean }) {
  const [goal, setGoal] = useState<string>(initial ?? GOALS[0].id);
  return (
    <form action={saveGoalAction} style={{ flex: 1, display: "flex", flexDirection: "column" }}>
      <input type="hidden" name="goal" value={goal} />
      <main style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "48px 40px 0" }}>
        <div style={{ width: "100%", maxWidth: 980, display: "flex", flexDirection: "column", gap: 28 }} className="rise">
          <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
            {sawFirstExercise && <span className="fill f-mint pop">{check(13)}Your first exercise is saved: dot product, solved</span>}
            <h1 style={{ margin: 0, fontSize: 40, lineHeight: "46px", fontWeight: 800, letterSpacing: "-0.02em" }}>Welcome, {first}. What are you here for?</h1>
            <p className="muted" style={{ margin: 0, fontSize: 17 }}>We use this to pick your starting track and your daily problems. You can change it any time.</p>
          </div>
          <div role="radiogroup" aria-label="Your goal" style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            {GOALS.map((g, i) => {
              const on = goal === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setGoal(g.id)}
                  className="card lift"
                  style={{ flex: "1 1 240px", minWidth: 0, padding: 24, textAlign: "left", display: "flex", flexDirection: "column", gap: 14, cursor: "pointer", color: "var(--ink)", font: "inherit", background: on ? "var(--sunk)" : undefined, boxShadow: on ? "0 0 0 4px var(--focus)" : undefined }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <span className={`tile ${ICONS[i].tile}`} style={{ width: 52, height: 52 }}>{icon(ICONS[i])}</span>
                    <span style={{ width: 26, height: 26, borderRadius: 99, border: "2.5px solid var(--outline)", display: "grid", placeItems: "center", background: on ? "var(--brand)" : undefined }}>{on && check(14, "#1a1a2e")}</span>
                  </div>
                  <strong style={{ fontSize: 19 }}>{g.title}</strong>
                  <span className="muted" style={{ fontSize: 15, lineHeight: "22px" }}>{g.detail}</span>
                </button>
              );
            })}
          </div>
          <div className="well" style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 14, maxWidth: 640, alignSelf: "center" }}>
            <span className="tile f-sun" style={{ width: 40, height: 40 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
                <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1.2 1.6 1.3 2.5h5.4c.1-.9.5-1.7 1.3-2.5A6 6 0 0 0 12 3z" />
              </svg>
            </span>
            <span style={{ fontSize: 15, lineHeight: "22px" }}>Next: a short placement check, 8 questions. Skip any you don’t know. There’s no clock.</span>
          </div>
        </div>
      </main>
      <OnboardingFooter right={<button type="submit" className="btn btn-primary btn-lg">Continue{arrowRight}</button>} />
    </form>
  );
}
