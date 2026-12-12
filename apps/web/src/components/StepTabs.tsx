import Link from "next/link";

export type Step = "explainer" | "by_hand" | "shape" | "code" | "quiz";

const LABEL: Record<Step, string> = { explainer: "Explain", by_hand: "By hand", shape: "Shapes", code: "Code", quiz: "Quiz" };
const PATH: Record<Step, string> = { explainer: "/explain", by_hand: "/by-hand", shape: "/shapes", code: "", quiz: "/quiz" };

const tick = (
  <span className="tile f-mint" style={{ width: 18, height: 18, borderRadius: 99, border: "none", fontSize: 11 }} aria-hidden="true">
    ✓
  </span>
);

/** The steps of one concept, in learning order, with a tick on each finished one. */
export function StepTabs({
  track,
  concept,
  steps,
  active,
  done,
}: {
  track: string;
  concept: string;
  steps: Step[];
  active: Step;
  done: Record<Step, boolean> | null;
}) {
  return (
    <nav className="tabs" aria-label="Concept steps">
      {steps.map((s) => (
        <Link
          key={s}
          href={`/learn/${track}/${concept}${PATH[s]}`}
          className="tab"
          aria-selected={s === active}
          aria-current={s === active ? "page" : undefined}
        >
          {LABEL[s]}
          {done?.[s] ? (
            <>
              {tick}
              <span className="sr-only">done</span>
            </>
          ) : null}
        </Link>
      ))}
    </nav>
  );
}
