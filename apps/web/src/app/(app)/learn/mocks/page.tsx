import Link from "next/link";
import type { Metadata } from "next";
import { loadAssessments } from "@/lib/content";
import { pluralise } from "@/lib/progressMath";

export const metadata: Metadata = { title: "Mock assessments | NopelO" };

export default async function MocksPage() {
  const mocks = (await loadAssessments()).filter((m) => !m.hidden);
  return (
    <main style={{ maxWidth: 860, margin: "0 auto", padding: "32px 28px 64px" }}>
      <p style={{ margin: 0, fontSize: 14 }}><Link href="/learn">Roadmap</Link></p>
      <h1 style={{ margin: "6px 0 0", fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>Mock assessments</h1>
      <p className="muted" style={{ margin: "6px 0 0", fontSize: 16 }}>Mixed question sets that test what you remember across concepts. They are not timed, and every answer comes with an explanation. Want coding too? Try <Link href="/interview">interview practice</Link>.</p>
      <ul style={{ listStyle: "none", margin: "24px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 16 }}>
        {mocks.map((m) => (
          <li key={m.id}>
            <Link href={`/learn/mocks/${m.id}`} className="card lift" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 6, textDecoration: "none", color: "var(--ink)" }}>
              <span style={{ fontSize: 20, fontWeight: 800 }}>{m.title}</span>
              <span className="muted" style={{ fontSize: 15 }}>{m.summary}</span>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{pluralise(m.questions.length, "question", "questions")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
