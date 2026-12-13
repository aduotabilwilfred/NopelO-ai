import Link from "next/link";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { EmptyState } from "@/components/EmptyState";
import { loadCatalog } from "@/lib/content";
import { hubRows } from "@/lib/discuss";
import { HUB_PAGE_SIZE, hubPage, parseTab, type HubTab } from "@/lib/discussHubMath";

export const metadata: Metadata = { title: "Discuss | NopelO", description: "Questions and answers from learners across every NopelO concept." };
export const dynamic = "force-dynamic";

const TABS: { id: HubTab; label: string }[] = [
  { id: "new", label: "Newest" },
  { id: "top", label: "Top" },
  { id: "unanswered", label: "Unanswered" },
  { id: "mine", label: "My threads" },
];

const ago = (d: Date) => {
  const s = Math.max(1, Math.round((Date.now() - d.getTime()) / 1000));
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

export default async function DiscussHub({ searchParams }: { searchParams: Promise<{ tab?: string; track?: string; page?: string }> }) {
  const sp = await searchParams;
  const session = await auth();
  const userId = session?.user.id ?? null;
  const [catalog, rows] = await Promise.all([loadCatalog(), hubRows(userId)]);
  const tab = parseTab(sp.tab);
  const trackIds = new Set(catalog.map((t) => t.id));
  const track = sp.track && trackIds.has(sp.track) ? sp.track : null;
  const { rows: page, total, pages } = hubPage(rows, tab, track, Number(sp.page));
  const current = Math.min(Math.max(1, Math.floor(Number(sp.page)) || 1), pages);
  const titles = new Map(catalog.flatMap((t) => t.modules.flatMap((m) => m.concepts.map((c) => [`${t.id}/${c.id}`, c.title] as const))));
  const trackTitle = new Map(catalog.map((t) => [t.id, t.title]));
  const href = (o: { tab?: HubTab; track?: string | null; page?: number }) => {
    const q = new URLSearchParams();
    const tb = o.tab ?? tab;
    const tr = o.track === undefined ? track : o.track;
    if (tb !== "new") q.set("tab", tb);
    if (tr) q.set("track", tr);
    if (o.page && o.page > 1) q.set("page", String(o.page));
    const s = q.toString();
    return s ? `/discuss?${s}` : "/discuss";
  };
  const active = { background: "var(--inv)", color: "var(--on-inv)", border: "none" } as const;

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "32px 28px 64px", display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <h1 style={{ margin: 0, fontSize: 32, lineHeight: "38px", fontWeight: 800, letterSpacing: "-0.02em" }}>Discuss</h1>
        <p className="muted" style={{ margin: 0, fontSize: 15 }}>Every question learners have asked, across all concepts. Open a thread to read it, or go to a concept to start your own.</p>
      </div>
      <div role="group" aria-label="Show" style={{ display: "flex", flexWrap: "wrap", gap: 4, background: "var(--sunk)", border: "2.5px solid var(--outline)", borderRadius: 999, padding: 3, alignSelf: "flex-start" }}>
        {TABS.filter((t) => t.id !== "mine" || userId).map((t) => (
          <Link key={t.id} href={href({ tab: t.id })} className="chip pchip" aria-pressed={tab === t.id} style={tab === t.id ? active : { border: "none" }}>{t.label}</Link>
        ))}
      </div>
      <div role="group" aria-label="Track" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <Link href={href({ track: null })} className="chip pchip" aria-pressed={!track} style={!track ? active : undefined}>All tracks</Link>
        {catalog.map((t) => (
          <Link key={t.id} href={href({ track: t.id })} className="chip pchip" aria-pressed={track === t.id} style={track === t.id ? active : undefined}>{t.title}</Link>
        ))}
      </div>
      {page.length === 0 ? (
        <EmptyState icon="chat" tone="pink" title={tab === "mine" ? "You haven’t started a thread yet" : "Nothing here yet"}>
          {tab === "mine" ? "Open any concept and press Discuss to ask your first question." : "Be the first to ask. Open any concept and press Discuss."}
        </EmptyState>
      ) : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }} data-testid="hub-list">
          {page.map((r) => (
            <li key={r.id}>
              <Link href={`/discuss/${r.track}/${r.concept}#thread-${r.id}`} className="card" style={{ padding: "14px 18px", display: "flex", gap: 16, alignItems: "center", textDecoration: "none", color: "inherit" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 44, fontWeight: 700 }} aria-label={`${r.votes} votes`}>
                  <span style={{ fontSize: 18 }}>{r.votes}</span>
                  <span className="muted" style={{ fontSize: 11, fontWeight: 600 }}>votes</span>
                </div>
                <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                  <strong style={{ fontSize: 16, overflowWrap: "anywhere" }}>{r.title}</strong>
                  <span className="muted" style={{ fontSize: 13 }}>
                    {titles.get(`${r.track}/${r.concept}`) ?? r.concept} · {trackTitle.get(r.track) ?? r.track} · {r.author}{r.mine ? " (you)" : ""} · {ago(r.createdAt)}
                  </span>
                </div>
                <span className={r.replies === 0 ? "chip" : "fill f-mint"} style={{ flex: "none" }}>{r.replies === 0 ? "No replies" : `${r.replies} ${r.replies === 1 ? "reply" : "replies"}`}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {current > 1 && <Link href={href({ page: current - 1 })} className="btn btn-secondary btn-sm">Newer</Link>}
          <span className="muted" style={{ fontSize: 14 }}>Page {current} of {pages} · {total} threads ({HUB_PAGE_SIZE} a page)</span>
          {current < pages && <Link href={href({ page: current + 1 })} className="btn btn-secondary btn-sm">Older</Link>}
        </nav>
      )}
    </main>
  );
}
