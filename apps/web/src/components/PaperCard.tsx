import type { Paper } from "@nopelo/content-schema";

/** Credits the paper a lesson is based on and links to it. */
export function PaperCard({ paper }: { paper: Paper }) {
  return (
    <aside className="well" aria-label="The paper" data-testid="paper-card" style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: 4 }}>
      <span className="muted" style={{ fontSize: 13, fontWeight: 700 }}>From the paper</span>
      <a href={paper.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 16, fontWeight: 700, lineHeight: "23px" }}>
        {paper.title}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      <span style={{ fontSize: 14 }}>{paper.authors} · {paper.year}</span>
      <span className="muted" style={{ fontSize: 13 }}>This lesson explains the method in our own words. The paper has the experiments and the full detail.</span>
    </aside>
  );
}
