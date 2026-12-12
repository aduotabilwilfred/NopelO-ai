import Link from "next/link";
import { MasteryBar } from "./MasteryBar";

const DIFFICULTY_FILL = { easy: "f-mint", medium: "f-sun", hard: "f-peach" } as const;

type Props = {
  href: string;
  title: string;
  summary: string;
  difficulty: "easy" | "medium" | "hard" | null;
  solved: boolean | null; // null = signed out, show no state
  needs: string[]; // titles of prerequisites the learner has not solved yet
  mastery?: number | null; // whole percentage, null or missing when signed out
};

export function ConceptRow({ href, title, summary, difficulty, solved, needs, mastery = null }: Props) {
  return (
    <li>
      <Link
        href={href}
        className="card lift"
        style={{ display: "flex", alignItems: "flex-start", gap: 16, padding: "16px 18px", textDecoration: "none", color: "var(--ink)", borderRadius: 20 }}
      >
        <span
          aria-hidden="true"
          className={solved ? "tile f-mint" : "tile"}
          style={{ width: 30, height: 30, fontSize: 14, marginTop: 2, ...(solved ? {} : { background: "transparent", borderColor: "var(--line)", borderStyle: "dashed" }) }}
        >
          {solved ? "✓" : ""}
        </span>
        <span style={{ minWidth: 0, flex: 1 }}>
          <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <span style={{ fontWeight: 700, fontSize: 17 }}>{title}</span>
            {solved && <span className="sr-only">(solved)</span>}
            {difficulty && <span className={`fill ${DIFFICULTY_FILL[difficulty]}`}>{difficulty}</span>}
          </span>
          <span className="muted" style={{ display: "block", marginTop: 4, fontSize: 14, lineHeight: "21px" }}>{summary}</span>
          {mastery !== null && (
            <span style={{ display: "block", marginTop: 8 }}>
              <MasteryBar percent={mastery} label={`${title} mastery`} />
            </span>
          )}
          {needs.length > 0 && (
            <span className="muted" style={{ display: "block", marginTop: 4, fontSize: 12 }}>Best after: {needs.join(", ")}</span>
          )}
        </span>
      </Link>
    </li>
  );
}
