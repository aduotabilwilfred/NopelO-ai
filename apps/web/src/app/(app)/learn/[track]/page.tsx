import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { CapstonePanel } from "@/components/CapstonePanel";
import { ConceptRow } from "@/components/ConceptRow";
import { capstoneSteps, latestPassedCode, passedSteps } from "@/lib/capstone";
import { downloadableFile } from "@/lib/capstoneMath";
import { conceptCount, loadCatalog, STEP_PATH } from "@/lib/content";
import { MasteryBar } from "@/components/MasteryBar";
import { conceptKey, getMastery, getProgress } from "@/lib/progress";

type Params = Promise<{ track: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { track } = await params;
  const found = (await loadCatalog()).find((t) => t.id === track);
  return { title: found ? `${found.title} | NopelO` : "Not found | NopelO" };
}

export default async function TrackPage({ params }: { params: Params }) {
  const { track: trackId } = await params;
  const [catalog, session] = await Promise.all([loadCatalog(), auth()]);
  const track = catalog.find((t) => t.id === trackId);
  if (!track || conceptCount(track) === 0) notFound();
  const [solved, mastery] = session
    ? await Promise.all([getProgress(session.user.id).then((p) => p.solved), getMastery(session.user.id, catalog)])
    : [null, null];
  const titles = new Map(track.modules.flatMap((m) => m.concepts).map((c) => [c.id, c.title]));

  let capstone: React.ComponentProps<typeof CapstonePanel> | null = null;
  if (track.kind === "capstone") {
    const steps = capstoneSteps(track);
    const passed = session ? await passedSteps(session.user.id, track.id) : new Set<string>();
    const nextStep = steps.find((s) => !passed.has(s.id)) ?? null;
    const done = nextStep ? steps.indexOf(nextStep) : steps.length;
    const code = session && done > 0 ? await latestPassedCode(session.user.id, track.id, steps[done - 1].id) : null;
    capstone = {
      done,
      total: steps.length,
      next: nextStep && { href: `/learn/${track.id}/${nextStep.id}/explain`, title: nextStep.title },
      file: code && downloadableFile(code, nextStep === null),
      signedIn: Boolean(session),
    };
  }

  return (
    <main style={{ maxWidth: 860, margin: "0 auto", padding: "32px 28px 64px" }}>
      <p style={{ margin: 0, fontSize: 14 }}>
        <Link href="/learn">Roadmap</Link>
      </p>
      <h1 style={{ margin: "8px 0 0", fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>{track.title}</h1>
      <p className="muted" style={{ margin: "6px 0 0", fontSize: 16 }}>{track.summary}</p>
      {mastery && (
        <p style={{ margin: "14px 0 0" }}>
          <MasteryBar percent={mastery.tracks.get(track.id) ?? 0} label={`${track.title} mastery`} width={200} />
        </p>
      )}
      {capstone && <CapstonePanel {...capstone} />}
      {track.modules.map((mod) => (
        <section key={mod.id} aria-labelledby={`module-${mod.id}`} style={{ marginTop: 36 }}>
          <h2 id={`module-${mod.id}`} className="mono muted" style={{ margin: 0, fontSize: 14 }}>
            {mod.title}
          </h2>
          {mastery && (
            <p style={{ margin: "6px 0 0" }}>
              <MasteryBar percent={mastery.modules.get(`${track.id}/${mod.id}`) ?? 0} label={`${mod.title} mastery`} />
            </p>
          )}
          <ol style={{ listStyle: "none", margin: "12px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
            {mod.concepts.map((concept) => (
              <ConceptRow
                key={concept.id}
                href={`/learn/${track.id}/${concept.id}${STEP_PATH[concept.firstStep]}`}
                title={concept.title}
                summary={concept.summary}
                difficulty={concept.difficulty}
                solved={solved ? solved.has(conceptKey(track.id, concept.id)) : null}
                mastery={mastery ? (mastery.concepts.get(conceptKey(track.id, concept.id)) ?? 0) : null}
                needs={
                  solved
                    ? concept.prerequisites
                        .filter((p) => !solved.has(conceptKey(track.id, p)))
                        .map((p) => titles.get(p) ?? p)
                    : []
                }
              />
            ))}
          </ol>
        </section>
      ))}
    </main>
  );
}
