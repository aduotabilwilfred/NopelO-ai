import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { loadProblems } from "@/lib/problems";
import { getStudyList } from "@/lib/studyLists";
import { itemKey } from "@/lib/studyListsMath";
import { LEVEL_LABEL } from "@/lib/problemsMath";
import { DeleteListButton, RemoveItemButton } from "@/components/ListActions";

export const metadata: Metadata = { title: "Study list | NopelO" };
const LEVEL_BG = { easy: "#8ee0b8", medium: "#ffd84d", hard: "#f7a1c0" } as const;

export default async function ListPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const userId = session?.user.id ?? null;
  const list = await getStudyList(userId, id);
  if (!list) notFound();
  const problems = new Map((await loadProblems(userId)).map((p) => [itemKey(p.track, p.concept), p]));
  const rows = list.items.map((i) => problems.get(itemKey(i.track, i.concept))).filter((p): p is NonNullable<typeof p> => Boolean(p));
  const done = rows.filter((p) => p.status === "solved").length;
  const pct = rows.length ? Math.round((done / rows.length) * 100) : 0;
  const first = rows.find((p) => p.status !== "solved") ?? rows[0];
  return (
    <main style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 32px 64px", display: "flex", flexDirection: "column", gap: 24 }}>
      <nav aria-label="Breadcrumb" style={{ fontSize: 13 }}><Link href="/lists" style={{ color: "var(--muted)", textDecoration: "none" }}>Study lists</Link></nav>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
        <span className={`tile f-${list.color}`} style={{ width: 56, height: 56, borderRadius: 16 }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10" /></svg>
        </span>
        <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: 6 }}>
          <h1 style={{ margin: 0, fontSize: 32, lineHeight: "38px", fontWeight: 800, letterSpacing: "-0.02em" }}>{list.title}</h1>
          <p className="muted" style={{ margin: 0, fontSize: 15 }}>{list.summary}</p>
        </div>
        {first && <Link href={`/learn/${first.track}/${first.concept}`} className="btn btn-primary">{done > 0 && done < rows.length ? "Continue" : "Start"}</Link>}
        {list.kind === "mine" && <DeleteListButton listId={list.id} />}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, maxWidth: 420 }}>
        <div role="img" aria-label={`${done} of ${rows.length} solved`} style={{ height: 12, borderRadius: 999, background: "var(--sunk)", border: "1.5px solid var(--line)", overflow: "hidden" }}><div style={{ width: `${pct}%`, height: "100%", background: "var(--mint)" }} /></div>
        <span className="muted" style={{ fontSize: 13 }}>{userId ? `${done} of ${rows.length} solved` : `${rows.length} problems`}</span>
      </div>
      <div style={{ background: "var(--panel)", border: "2.5px solid var(--outline)", borderRadius: 24, overflow: "hidden" }}>
        {rows.length === 0 ? (
          <div style={{ padding: "40px 24px", textAlign: "center", display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
            <strong style={{ fontSize: 18 }}>This list is empty</strong>
            <span className="muted" style={{ fontSize: 14 }}>Open any concept and use Save to add it here.</span>
            <Link href="/problems" className="btn btn-secondary">Browse problems</Link>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="pt" style={{ width: "100%", minWidth: 640, borderCollapse: "collapse" }}>
              <thead>
                <tr><th scope="col" style={{ width: 50 }}>#</th><th scope="col">Problem</th><th scope="col">Track</th><th scope="col">Difficulty</th><th scope="col">Status</th>{list.kind === "mine" && <th scope="col"><span className="sr-only">Actions</span></th>}</tr>
              </thead>
              <tbody>
                {rows.map((p, i) => (
                  <tr key={itemKey(p.track, p.concept)}>
                    <td className="mono muted">{i + 1}</td>
                    <td><Link href={`/learn/${p.track}/${p.concept}`} style={{ color: "var(--ink)", textDecoration: "none", fontWeight: 700 }}>{p.title}</Link></td>
                    <td style={{ fontSize: 14 }}>{p.trackTitle}</td>
                    <td><span style={{ display: "inline-block", background: LEVEL_BG[p.difficulty], color: "#1a1a2e", borderRadius: 999, padding: "3px 10px", fontSize: 12, fontWeight: 700 }}>{LEVEL_LABEL[p.difficulty]}</span></td>
                    <td style={{ fontSize: 14 }}>{p.status === "solved" ? "Solved" : p.status === "attempted" ? "Attempted" : p.status === "todo" ? "Not started" : <span className="muted">Sign in</span>}</td>
                    {list.kind === "mine" && <td style={{ textAlign: "right" }}><RemoveItemButton listId={list.id} track={p.track} concept={p.concept} title={p.title} /></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
