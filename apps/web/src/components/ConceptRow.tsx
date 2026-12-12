import Link from "next/link";

const DIFFICULTY_STYLE = {
  easy: "bg-success-soft text-success",
  medium: "bg-accent-soft text-accent-text",
  hard: "bg-danger-soft text-danger",
} as const;

type Props = {
  href: string;
  title: string;
  summary: string;
  difficulty: "easy" | "medium" | "hard" | null;
  solved: boolean | null; // null = signed out, show no state
  needs: string[]; // titles of prerequisites the learner has not solved yet
};

export function ConceptRow({ href, title, summary, difficulty, solved, needs }: Props) {
  return (
    <li>
      <Link
        href={href}
        className="flex items-start gap-4 rounded-xl border border-line bg-panel p-4 text-ink no-underline hover:border-outline"
      >
        <span
          aria-hidden="true"
          className={`mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 text-xs font-extrabold ${
            solved ? "border-success bg-success text-bg" : "border-line"
          }`}
        >
          {solved ? "✓" : ""}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-bold">{title}</span>
            {solved && <span className="sr-only">(solved)</span>}
            {difficulty && (
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${DIFFICULTY_STYLE[difficulty]}`}>
                {difficulty}
              </span>
            )}
          </span>
          <span className="mt-1 block text-sm text-muted">{summary}</span>
          {needs.length > 0 && (
            <span className="mt-1 block text-xs text-muted">Best after: {needs.join(", ")}</span>
          )}
        </span>
      </Link>
    </li>
  );
}
