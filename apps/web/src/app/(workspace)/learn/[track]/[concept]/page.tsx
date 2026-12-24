import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { CodeWorkspace } from "@/components/CodeWorkspace";
import type { Trace } from "@/components/Scratchpad";
import { Paywall } from "@/components/Paywall";
import { isLocked } from "@/lib/gate";
import { PhoneCodeGate } from "@/components/PhoneCodeGate";
import { loadCatalog, loadCodeItem, loadShapes, loadSteps, STEP_PATH, searchItemsFromCatalog } from "@/lib/content";
import { countThreads } from "@/lib/discuss";
import { getPeek, hasPassed, loadEditorial } from "@/lib/editorial";
import { getHintKeys } from "@/lib/hints";
import { inAssistedWindow } from "@/lib/assisted";
import { blockedBy, starterFor } from "@/lib/capstone";
import { CapstoneLocked } from "@/components/CapstoneLocked";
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
  if (await isLocked(track, session?.user.id)) {
    const cat = await loadCatalog();
    return (
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--bg)" }}>
        <Paywall title={item.concept.title} trackTitle={cat.find((t) => t.id === track)?.title ?? track} signedIn={signedIn} freeHref="/learn" />
      </main>
    );
  }
  const needs = session ? await blockedBy(session.user.id, track, concept) : null;
  if (needs) return <CapstoneLocked title={item.concept.title} track={track} concept={concept} needs={needs} />;
  const [catalog, progress, history] = session
    ? await Promise.all([loadCatalog(), getProgress(session.user.id), getConceptSubmissions(session.user.id, track, concept)])
    : [await loadCatalog(), null, []];
  const [steps, stepsDone] = await Promise.all([loadSteps(track, concept), session ? getStepsDone(session.user.id, track, concept) : null]);
  const discussCount = await countThreads(track, concept);
  // The editorial (with the reference solution) is only sent to the browser once the learner has solved the problem or chosen to give up.
  const [passedBefore, peek] = session ? await Promise.all([hasPassed(session.user.id, track, concept), getPeek(session.user.id, track, concept)]) : [false, null];
  const editorial = passedBefore || peek ? await loadEditorial(track, concept) : null;
  const assistedActive = !passedBefore && peek !== null && inAssistedWindow(peek, new Date());
  // The trace is the Shapes answer key, so it only opens once that step is solved.
  const shapes = steps.includes("shape") ? await loadShapes(track, concept) : null;
  const trace: Trace = !shapes
    ? null
    : stepsDone?.shape
      ? { state: "ready", steps: shapes.steps.map((s) => ({ code: s.code, op: s.op, shape: s.shape, comment: s.comment })) }
      : { state: "locked", reason: session ? "solve" : "signin" };
  const flat = (catalog.find((t) => t.id === track)?.modules ?? []).flatMap((m) => m.concepts);
  const at = flat.findIndex((c) => c.id === concept);
  const hrefOf = (c: (typeof flat)[number] | undefined) => (c ? `/learn/${track}/${c.id}${STEP_PATH[c.firstStep]}` : null);
  const prevHref = hrefOf(flat[at - 1]);
  const nextHref = hrefOf(flat[at + 1]);
  const starter = await starterFor(session?.user.id ?? null, catalog.find((t) => t.id === track), concept, item.starter);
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
      xp={progress ? totalXp(catalog, progress.solved, progress.mockXp, progress.hintCost) : null}
      concept={concept}
      prevHref={prevHref}
      nextHref={nextHref}
      hasQuiz={steps.includes("quiz")}
      quizDone={Boolean(stepsDone?.quiz)}
      discussCount={discussCount}
      trace={trace}
      signedIn={signedIn}
      solved={progress ? progress.solved.has(conceptKey(track, concept)) : false}
      history={history.map((h) => ({ ...h, createdAt: h.createdAt.toISOString() }))}
      editorial={editorial}
      searchItems={searchItemsFromCatalog(catalog)}
      hintsUsed={session?.user?.id ? await getHintKeys(session.user.id, track, concept) : []}
      assistedActive={assistedActive}
      title={item.concept.title}
      summary={item.concept.summary}
      statement={item.statement}
      paper={item.concept.paper ?? null}
      starter={starter}
      openAt={starter === item.starter ? undefined : item.entry}
      sampleTests={item.sampleTests}
      constraints={item.constraints}
      pitfalls={item.pitfalls}
    />
    </PhoneCodeGate>
  );
}
