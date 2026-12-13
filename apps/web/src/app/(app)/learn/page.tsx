import Link from "next/link";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { Ring } from "@/components/Ring";
import { conceptCount, loadCatalog } from "@/lib/content";
import { conceptKey, getMastery, getProgress } from "@/lib/progress";
import { pluralise } from "@/lib/progressMath";

export const metadata: Metadata = { title: "Roadmap | NopelO" };

const TILES = ["f-mint", "f-sky", "f-sun", "f-pink", "f-peach", "f-grape"];

export default async function LearnPage() {
  const [catalog, session] = await Promise.all([loadCatalog(), auth()]);
  const [solved, mastery] = session
    ? await Promise.all([getProgress(session.user.id).then((p) => p.solved), getMastery(session.user.id, catalog)])
    : [null, null];

  return (
    <main style={{ maxWidth: 1180, margin: "0 auto", padding: "32px 28px 64px" }}>
      <h1 style={{ margin: 0, fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>Roadmap</h1>
      <p className="muted" style={{ margin: "6px 0 0", fontSize: 16 }}>Twelve tracks, from vectors to a small GPT, reinforcement learning, NLP, vision and data skills. Start at the top and work down.</p>
      <p style={{ margin: "10px 0 0", fontSize: 15 }}>
        Want to test yourself across tracks? Try the <Link href="/learn/mocks">mock assessments</Link>: untimed, with an explanation for every answer.
      </p>
      <ol style={{ listStyle: "none", margin: "28px 0 0", padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 20 }}>
        {catalog.map((track, i) => {
          const total = conceptCount(track);
          const done = solved
            ? track.modules.flatMap((m) => m.concepts).filter((c) => solved.has(conceptKey(track.id, c.id))).length
            : 0;
          const open = total > 0;
          const body = (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span className={`tile ${TILES[i % TILES.length]}`} style={{ width: 44, height: 44, fontSize: 18 }}>{track.order}</span>
                <span className="muted" style={{ fontSize: 13, fontWeight: 700, flex: 1 }}>Track {track.order}</span>
                {open && solved && <Ring size={56} percent={mastery?.tracks.get(track.id) ?? 0} label={`${track.title}: ${mastery?.tracks.get(track.id) ?? 0}% mastered`} />}
              </div>
              <span style={{ fontSize: 22, fontWeight: 800 }}>{track.title}</span>
              <span className="muted" style={{ fontSize: 15, lineHeight: "22px", flex: 1 }}>{track.summary}</span>
              <span style={{ fontSize: 14, fontWeight: 700 }}>
                {open ? (solved ? `${done} of ${pluralise(total, "concept", "concepts")} solved` : pluralise(total, "concept", "concepts")) : "Coming soon"}
              </span>
            </>
          );
          return (
            <li key={track.id}>
              {open ? (
                <Link href={`/learn/${track.id}`} className="card lift" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 10, height: "100%", textDecoration: "none", color: "var(--ink)" }}>
                  {body}
                </Link>
              ) : (
                <div className="node locked" style={{ position: "static", borderRadius: 24, padding: 22, flexDirection: "column", alignItems: "stretch", gap: 10, height: "100%", cursor: "default" }}>
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </main>
  );
}
