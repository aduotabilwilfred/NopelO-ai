import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { conceptCount, loadCatalog, STEP_PATH } from "@/lib/content";
import { getProfile } from "@/lib/profile";

export const metadata: Metadata = { title: "Your starting point | NopelO" };

export default async function ResultPage() {
  const session = await auth();
  if (!session) redirect("/sign-in");
  const [profile, catalog] = await Promise.all([getProfile(session.user.id), loadCatalog()]);
  if (!profile?.startTrack || profile.placementScore === null) redirect("/onboarding/placement");
  const start = catalog.find((t) => t.id === profile.startTrack) ?? catalog[0];
  const startIndex = catalog.findIndex((t) => t.id === start.id);
  const firstConcept = start.modules[0]?.concepts[0];
  const placed = catalog.slice(0, 8);

  return (
    <main style={{ maxWidth: 680, margin: "0 auto", padding: "40px 24px 64px", display: "flex", flexDirection: "column", gap: 20 }}>
      <p className="muted" style={{ margin: 0, fontWeight: 700 }}>Placement done · {profile.placementScore} of 8 known</p>
      <h1 style={{ margin: 0, fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>Start with {start.title}</h1>
      <p style={{ margin: 0, fontSize: 16 }}>
        {startIndex === 0
          ? "We’ll begin at the beginning, with the geometry everything else builds on."
          : `The tracks before it looked solid, so you can skip ahead. ${start.title} is where the check found gaps, so that’s where we begin.`}
      </p>
      {firstConcept && (
        <section className="card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 4 }}>
          <span className="muted" style={{ fontSize: 13, fontWeight: 700 }}>First concept</span>
          <strong style={{ fontSize: 20 }}>{firstConcept.title}</strong>
          <span className="muted">{start.title} › {start.modules[0].title}</span>
        </section>
      )}
      <p className="muted" style={{ margin: 0, fontSize: 14 }}>Nothing is marked as done. Every track stays open, and a quiz confirms a concept whenever you like.</p>
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        {placed.map((t, i) => (
          <li key={t.id} className="box" style={{ padding: "12px 16px", display: "flex", gap: 12, alignItems: "center" }}>
            <span className="muted" style={{ width: 20 }}>{t.order}</span>
            <span style={{ flex: 1, fontWeight: 700 }}>{t.title}</span>
            <span className="muted" style={{ fontSize: 14 }}>
              {i < startIndex ? "Looked solid" : i === startIndex ? "Start here" : `${conceptCount(t)} concepts`}
            </span>
          </li>
        ))}
      </ol>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link href="/onboarding/placement" className="btn btn-ghost">Back</Link>
        <Link href={firstConcept ? `/learn/${start.id}/${firstConcept.id}${STEP_PATH[firstConcept.firstStep]}` : `/learn/${start.id}`} className="btn btn-primary btn-lg">Start {start.title}</Link>
      </div>
    </main>
  );
}
