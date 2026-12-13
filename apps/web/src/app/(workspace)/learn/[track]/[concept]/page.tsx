import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { CodeWorkspace } from "@/components/CodeWorkspace";
import { PhoneCodeGate } from "@/components/PhoneCodeGate";
import { loadCatalog, loadCodeItem, loadSteps } from "@/lib/content";
import { countThreads } from "@/lib/discuss";
import { conceptKey, getConceptSubmissions, getProgress, getStepsDone, totalXp } from "@/lib/progress";

type Params = Promise<{ track: string; concept: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { track, concept } = await params;
  const item = await loadCodeItem(track, concept);
  return { title: item ? `${item.concept.title} | NopelO` : "Not found | NopelO" };
}

export default async function ConceptPage({ params }: { params: Params }) {
  const { track, concept } = await params;
  const item = await loadCodeItem(track, concept);
  if (!item) notFound();
  const session = await auth();
  const signedIn = Boolean(session);
  const [catalog, progress, history] = session
    ? await Promise.all([loadCatalog(), getProgress(session.user.id), getConceptSubmissions(session.user.id, track, concept)])
    : [await loadCatalog(), null, []];
  const [steps, stepsDone] = await Promise.all([loadSteps(track, concept), session ? getStepsDone(session.user.id, track, concept) : null]);
  const discussCount = await countThreads(track, concept);
  const trackTitle = catalog.find((t) => t.id === track)?.title ?? track;
  const name = session?.user.name ?? "";
  const initials = session
    ? name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?"
    : null;

  return (
    <PhoneCodeGate title={item.concept.title} track={track} concept={concept} signature={item.starter.split("\n").find((l) => l.startsWith("def "))?.replace(/:\s*$/, "") ?? item.concept.title} hasQuiz={steps.includes("quiz")}>
    <CodeWorkspace
      track={track}
      trackTitle={trackTitle}
      steps={steps}
      stepsDone={stepsDone}
      difficulty={catalog.find((t) => t.id === track)?.modules.flatMap((m) => m.concepts).find((c) => c.id === concept)?.difficulty ?? null}
      initials={initials}
      xp={progress ? totalXp(catalog, progress.solved, progress.mockXp) : null}
      concept={concept}
      discussCount={discussCount}
      signedIn={signedIn}
      solved={progress ? progress.solved.has(conceptKey(track, concept)) : false}
      history={history.map((h) => ({ ...h, createdAt: h.createdAt.toISOString() }))}
      title={item.concept.title}
      summary={item.concept.summary}
      statement={item.statement}
      starter={item.starter}
      sampleTests={item.sampleTests}
      constraints={item.constraints}
      pitfalls={item.pitfalls}
    />
    </PhoneCodeGate>
  );
}
