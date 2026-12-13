import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { DiscussSeo } from "./seo";
import { NewThreadForm, ThreadCard } from "@/components/DiscussClient";
import { loadCatalog } from "@/lib/content";
import { getThreads, hasSolved } from "@/lib/discuss";

type Params = Promise<{ track: string; concept: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  return DiscussSeo(await params);
}

const ago = (d: Date) => {
  const s = Math.max(1, Math.round((Date.now() - d.getTime()) / 1000));
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

export default async function DiscussPage({ params, searchParams }: { params: Params; searchParams: Promise<{ sort?: string }> }) {
  const { track, concept } = await params;
  const { sort: rawSort } = await searchParams;
  const sort = rawSort === "top" ? "top" : "new";
  const catalog = await loadCatalog();
  const t = catalog.find((x) => x.id === track);
  const c = t?.modules.flatMap((m) => m.concepts).find((x) => x.id === concept);
  if (!t || !c) notFound();
  const session = await auth();
  const userId = session?.user.id ?? null;
  const [threads, solved] = await Promise.all([getThreads(userId, track, concept, sort), userId ? hasSolved(userId, track, concept) : Promise.resolve(false)]);
  return (
    <main style={{ maxWidth: 860, margin: "0 auto", padding: "32px 28px 64px", display: "flex", flexDirection: "column", gap: 20 }}>
      <nav aria-label="Breadcrumb" style={{ fontSize: 13, display: "flex", gap: 6, flexWrap: "wrap" }}>
        <Link href="/problems" style={{ color: "var(--muted)", textDecoration: "none" }}>Problems</Link><span className="muted">/</span>
        <Link href={`/learn/${track}/${concept}`} style={{ color: "var(--muted)", textDecoration: "none" }}>{c.title}</Link><span className="muted">/</span><span>Discuss</span>
      </nav>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h1 style={{ margin: 0, fontSize: 32, lineHeight: "38px", fontWeight: 800, letterSpacing: "-0.02em" }}>Discuss: {c.title}</h1>
          <p className="muted" style={{ margin: 0, fontSize: 15 }}>{t.title}. Ask, answer, and be kind. Hints are welcome; full solutions wait until you’ve solved it.</p>
        </div>
        <div role="group" aria-label="Sort" style={{ display: "flex", background: "var(--sunk)", border: "2.5px solid var(--outline)", borderRadius: 999, padding: 3 }}>
          <Link href={`/discuss/${track}/${concept}`} className="chip pchip" aria-pressed={sort === "new"} style={sort === "new" ? { background: "var(--inv)", color: "var(--on-inv)", border: "none" } : { border: "none" }}>Newest</Link>
          <Link href={`/discuss/${track}/${concept}?sort=top`} className="chip pchip" aria-pressed={sort === "top"} style={sort === "top" ? { background: "var(--inv)", color: "var(--on-inv)", border: "none" } : { border: "none" }}>Top</Link>
        </div>
      </div>
      {userId ? <NewThreadForm track={track} concept={concept} solved={solved} /> : <p className="muted" style={{ margin: 0 }}><Link href="/sign-in">Sign in</Link> to start a thread or reply.</p>}
      {threads.length === 0 ? (
        <div className="card" style={{ padding: "40px 24px", textAlign: "center", display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
          <strong style={{ fontSize: 18 }}>No discussion yet</strong>
          <span className="muted" style={{ fontSize: 14 }}>Be the first to ask about this problem. Posts can’t include full solutions until you’ve solved it.</span>
        </div>
      ) : (
        threads.map((th) => (
          <ThreadCard key={th.id} id={th.id} author={th.author} mine={th.mine} title={th.title} body={th.body} when={ago(th.createdAt)} votes={th.votes} voted={th.voted} underReview={th.underReview} signedIn={Boolean(userId)}
            replies={th.replies.map((r) => ({ id: r.id, author: r.author, mine: r.mine, body: r.body, when: ago(r.createdAt), underReview: r.underReview }))} />
        ))
      )}
    </main>
  );
}
