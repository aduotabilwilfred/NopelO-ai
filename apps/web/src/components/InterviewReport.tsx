import Link from "next/link";
import type { Report, ReportItem } from "@/lib/interview";

const OUTCOME: Record<ReportItem["outcome"], { label: string; colour: string }> = {
  right: { label: "Right", colour: "var(--success)" },
  wrong: { label: "Missed", colour: "var(--danger)" },
  skipped: { label: "Skipped", colour: "var(--danger)" },
  not_reached: { label: "Not reached", colour: "var(--line)" },
};

const outcomeText = (i: ReportItem) => (i.kind === "code" && i.outcome === "right" ? "Solved" : i.kind === "code" && i.outcome === "wrong" && i.tests ? `${i.tests.passed} of ${i.tests.total} tests passed` : OUTCOME[i.outcome].label);

export function InterviewReport({ report }: { report: Report }) {
  const study = report.items.filter((i) => i.outcome === "wrong" || i.outcome === "skipped");
  const reached = report.items.some((i) => i.outcome !== "not_reached");
  return (
    <main style={{ maxWidth: 860, margin: "0 auto", padding: "32px 28px 64px", display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <p style={{ margin: 0, fontSize: 14 }}><Link href="/interview">Interview practice</Link></p>
        <h1 style={{ margin: "6px 0 0", fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>Your interview report</h1>
      </div>

      <section className="card" data-testid="interview-score" style={{ padding: 24, display: "flex", flexWrap: "wrap", gap: 32 }}>
        {([["Coding problems solved", report.code], ["Quick questions right", report.questions]] as const).map(([label, s]) => (
          <div key={label}>
            <strong style={{ fontSize: 34, lineHeight: "40px" }}>{s.right} of {s.total}</strong>
            <span className="muted" style={{ display: "block", fontSize: 14 }}>{label}</span>
          </div>
        ))}
      </section>

      <section className="box" aria-labelledby="study-h" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 12 }}>
        <h2 id="study-h" style={{ margin: 0, fontSize: 20 }}>What to work on</h2>
        {!reached ? (
          <p style={{ margin: 0 }}>You ended before answering anything, so there is nothing to report yet.</p>
        ) : study.length === 0 ? (
          <p style={{ margin: 0 }}>You missed nothing you answered. Try a harder level or a wider set of tracks next.</p>
        ) : (
          <>
            <ol style={{ margin: 0, paddingLeft: 22, display: "flex", flexDirection: "column", gap: 8 }}>
              {study.map((i, k) => (
                <li key={k}>
                  <strong>{i.title}</strong> <span className="muted">· {i.trackTitle}</span>{" "}
                  <span style={{ whiteSpace: "nowrap" }}><Link href={i.explainHref}>Read it again</Link> · <Link href={i.retryHref}>{i.kind === "code" ? "Solve it" : "Take the quiz"}</Link></span>
                </li>
              ))}
            </ol>
            <p className="muted" style={{ margin: 0, fontSize: 14 }}>Questions you missed on concepts you had already solved are back in your review from tomorrow.</p>
          </>
        )}
      </section>

      {report.tracks.length > 1 && (
        <section aria-labelledby="tracks-h">
          <h2 id="tracks-h" style={{ margin: 0, fontSize: 20 }}>By track</h2>
          <ul style={{ margin: "10px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
            {report.tracks.map((t) => (
              <li key={t.track} style={{ display: "flex", justifyContent: "space-between", gap: 12, borderBottom: "1px solid var(--line)", padding: "6px 0" }}>
                <Link href={`/learn/${t.track}`}>{t.title}</Link>
                <span>{t.right} of {t.asked} right</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="all-h">
        <h2 id="all-h" style={{ margin: 0, fontSize: 20 }}>Every question</h2>
        <ol style={{ margin: "12px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 12 }}>
          {report.items.map((i, k) => (
            <li key={k} className="card" style={{ padding: 18, display: "flex", flexDirection: "column", gap: 8, borderColor: OUTCOME[i.outcome].colour }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <span className="muted" style={{ fontSize: 13, fontWeight: 700 }}>{k + 1} · {i.kind === "code" ? "Coding" : i.title} · {i.trackTitle}</span>
                <strong style={{ fontSize: 14 }}>{outcomeText(i)}</strong>
              </div>
              <span style={{ fontSize: 17, fontWeight: 700, lineHeight: "25px" }}>{i.prompt ?? i.title}</span>
              {i.yourAnswer !== null && <span style={{ fontSize: 15 }}>You answered: <span className="mono">{i.yourAnswer}</span></span>}
              {i.rightAnswer !== null && <span style={{ fontSize: 15 }}>{i.rightAnswer.label}: <span className="mono">{i.rightAnswer.text}</span></span>}
              {i.explanation && i.outcome !== "not_reached" && <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: "23px" }}>{i.explanation}</p>}
              {i.tests && i.tests.failed.length > 0 && (
                <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14 }}>
                  {i.tests.failed.slice(0, 4).map((f) => <li key={f.name}><span className="mono">{f.name}</span>{f.message && `: ${f.message}`}</li>)}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </section>

      <div><Link href="/interview" className="btn btn-primary">New interview</Link></div>
    </main>
  );
}
