import Link from "next/link";

export type Step = "explainer" | "derivation" | "by_hand" | "shape" | "code" | "quiz";

const LABEL: Record<Step, string> = { explainer: "Explain", derivation: "Derivation", by_hand: "By hand", shape: "Shapes", code: "Code", quiz: "Quiz" };
const PATH: Record<Step, string> = { explainer: "/explain", derivation: "/derivation", by_hand: "/by-hand", shape: "/shapes", code: "", quiz: "/quiz" };

const ICON: Record<Step, React.ReactNode> = {
  explainer: <path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10" />,
  derivation: <path d="M5 5h14l-7 7 7 7H5" />,
  by_hand: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  shape: <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" />,
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
  quiz: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01" /></>,
};

/** The steps of one concept, in learning order: an icon, the name, and a tick or a dashed ring for done and not yet. */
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
    <nav className="tabs" aria-label="Concept steps" style={{ borderBottom: 0, margin: "0 -14px" }}>
      {steps.map((s) => (
        <Link
          key={s}
          href={`/learn/${track}/${concept}${PATH[s]}`}
          className="tab"
          aria-selected={s === active}
          aria-current={s === active ? "page" : undefined}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>{ICON[s]}</svg>
          {LABEL[s]}
          {done?.[s] ? (
            <>
              <span className="tile f-mint" style={{ width: 20, height: 20, borderWidth: 1.5, borderRadius: 99 }} aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>
              </span>
              <span className="sr-only">done</span>
            </>
          ) : done ? (
            <>
              <span style={{ width: 18, height: 18, borderRadius: 99, border: "2px dashed var(--muted)", flex: "none" }} aria-hidden="true" />
              <span className="sr-only">not done</span>
            </>
          ) : null}
        </Link>
      ))}
    </nav>
  );
}
