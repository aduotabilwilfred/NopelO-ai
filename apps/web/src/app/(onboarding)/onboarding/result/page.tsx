import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { arrowLeft, arrowRight, OnboardingFooter } from "@/components/OnboardingBits";
import { conceptCount, loadCatalog, STEP_PATH } from "@/lib/content";
import { getCredits } from "@/lib/assessmentRecord";
import { getProfile } from "@/lib/profile";

export const metadata: Metadata = { title: "Your starting point | NopelO" };

const TILES = ["f-mint", "f-sky", "f-sun", "f-pink", "f-peach", "f-grape", "f-mint", "f-sky"];

export default async function ResultPage() {
  const session = await auth();
  if (!session) redirect("/sign-in");
  const [profile, catalog, credits] = await Promise.all([getProfile(session.user.id), loadCatalog(), getCredits(session.user.id)]);
  if (!profile?.startTrack || profile.placementScore === null) redirect("/onboarding/placement");
  const placed = catalog.slice(0, 8);
  const startIndex = Math.max(0, placed.findIndex((t) => t.id === profile.startTrack));
  const start = placed[startIndex] ?? catalog[0];
  const first = start.modules[0]?.concepts[0];
  const href = first ? `/learn/${start.id}/${first.id}${STEP_PATH[first.firstStep]}` : `/learn/${start.id}`;

  return (
    <>
      <main style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "48px 40px 0" }}>
        <div style={{ width: "100%", maxWidth: 1080, display: "flex", gap: 40, alignItems: "flex-start", flexWrap: "wrap" }} className="rise">
          <div style={{ flex: "1 1 360px", display: "flex", flexDirection: "column", gap: 20 }}>
            <span className="fill f-sun pop" style={{ alignSelf: "flex-start" }}>Placement done · {profile.placementScore} of 8 known</span>
            <h1 style={{ margin: 0, fontSize: 40, lineHeight: "46px", fontWeight: 800, letterSpacing: "-0.02em" }}>Start with {start.title}</h1>
            <p className="muted" style={{ margin: 0, fontSize: 17, lineHeight: "26px" }}>
              {startIndex === 0
                ? "We’ll begin at the beginning, with the geometry everything else builds on."
                : `The tracks before it looked solid, so you can skip ahead. ${start.title} is where the check found gaps, so that’s where we begin.`}
            </p>
            {first && (
              <div className="card" style={{ padding: 20, display: "flex", gap: 16, alignItems: "center" }}>
                <span className="tile f-sky" style={{ width: 52, height: 52 }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
                    <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
                  </svg>
                </span>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                  <span className="muted" style={{ fontSize: 13 }}>First concept</span>
                  <strong style={{ fontSize: 18 }}>{first.title}</strong>
                  <span className="muted" style={{ fontSize: 14 }}>{start.title} › {start.modules[0].title}</span>
                </div>
              </div>
            )}
            <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: "21px" }}>
              {credits.concepts.size > 0
                ? `Concepts you got right now count toward mastery (${credits.concepts.size} so far, +${credits.xp} XP). Nothing else is marked as done, and every track stays open.`
                : "Nothing is marked as done. Every track stays open, and a quiz confirms a concept whenever you like."}
            </p>
          </div>
          <ol aria-label="Your tracks" style={{ flex: "1 1 360px", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            {placed.map((t, i) => {
              const here = i === startIndex;
              return (
                <li key={t.id} style={{ listStyle: "none", display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderRadius: 16, border: here ? "2.5px solid var(--outline)" : "1.5px solid var(--line)", background: here ? "var(--sunk)" : undefined, boxShadow: here ? "var(--hard)" : undefined }}>
                  <span className={`tile ${TILES[i % TILES.length]}`} style={{ width: 36, height: 36, fontSize: 15 }}>{t.order}</span>
                  <strong style={{ flex: 1, fontSize: 16 }}>{t.title}</strong>
                  {here && <span className="fill f-brand">Start here</span>}
                  <span className="muted" style={{ fontSize: 14, width: 150, textAlign: "right" }}>{i < startIndex ? "Looked solid" : `${conceptCount(t)} concepts`}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </main>
      <OnboardingFooter
        left={<Link href="/onboarding/placement" className="btn btn-ghost">{arrowLeft}Back</Link>}
        right={<Link href={href} className="btn btn-primary btn-lg">Start {start.title}{arrowRight}</Link>}
      />
    </>
  );
}
