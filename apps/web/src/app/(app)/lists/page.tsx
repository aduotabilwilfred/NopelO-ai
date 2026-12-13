import Link from "next/link";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { loadProblems } from "@/lib/problems";
import { getStudyLists } from "@/lib/studyLists";
import { itemKey } from "@/lib/studyListsMath";
import { NewListForm } from "@/components/ListActions";

export const metadata: Metadata = { title: "Study lists | NopelO" };

export default async function ListsPage() {
  const session = await auth();
  const userId = session?.user.id ?? null;
  const [lists, problems] = await Promise.all([getStudyLists(userId), loadProblems(userId)]);
  const solved = new Set(problems.filter((p) => p.status === "solved").map((p) => itemKey(p.track, p.concept)));
  const card = (l: (typeof lists)[number]) => {
    const done = l.items.filter((i) => solved.has(itemKey(i.track, i.concept))).length;
    const pct = l.items.length ? Math.round((done / l.items.length) * 100) : 0;
    return (
      <Link key={l.id} href={`/lists/${l.id}`} className="card lift" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12, textDecoration: "none", color: "var(--ink)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span className={`tile f-${l.color}`} style={{ width: 36, height: 36, borderRadius: 12 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10" /></svg>
          </span>
          <strong style={{ fontSize: 17, flex: 1 }}>{l.title}</strong>
          {l.kind === "curated" && <span className="fill f-sky" style={{ fontSize: 11, padding: "1px 8px" }}>Curated</span>}
        </div>
        <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: "20px" }}>{l.summary}</p>
        <div style={{ height: 8, borderRadius: 999, background: "var(--sunk)", border: "1.5px solid var(--line)", overflow: "hidden" }}><div style={{ width: `${pct}%`, height: "100%", background: "var(--mint)" }} /></div>
        <span className="muted" style={{ fontSize: 13 }}>{userId ? `${done} of ${l.items.length} solved` : `${l.items.length} problems`}</span>
      </Link>
    );
  };
  const mine = lists.filter((l) => l.kind === "mine");
  const curated = lists.filter((l) => l.kind === "curated");
  return (
    <main style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 32px 64px", display: "flex", flexDirection: "column", gap: 28 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <h1 style={{ margin: 0, fontSize: 36, lineHeight: "42px", fontWeight: 800, letterSpacing: "-0.03em" }}>Study lists</h1>
        <p className="muted" style={{ margin: 0, fontSize: 16 }}>Focused sets of problems. Follow a curated list, or collect your own.</p>
      </div>
      <section aria-labelledby="curated-h" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <h2 id="curated-h" style={{ margin: 0, fontSize: 20 }}>Curated</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>{curated.map(card)}</div>
      </section>
      <section aria-labelledby="mine-h" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <h2 id="mine-h" style={{ margin: 0, fontSize: 20 }}>Your lists</h2>
        {userId ? (
          <>
            <NewListForm />
            {mine.length === 0 ? <p className="muted" style={{ margin: 0 }}>Nothing here yet. Use Save on any concept to add it to a list.</p> : <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>{mine.map(card)}</div>}
          </>
        ) : (
          <p className="muted" style={{ margin: 0 }}><Link href="/sign-in">Sign in</Link> to make your own lists.</p>
        )}
      </section>
    </main>
  );
}
