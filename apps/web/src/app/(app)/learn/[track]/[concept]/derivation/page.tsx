import { notFound } from "next/navigation";
import { ConceptFrame } from "@/components/ConceptFrame";
import { DerivationExercise } from "@/components/DerivationExercise";
import { loadDerivation, loadSteps, STEP_PATH } from "@/lib/content";
import { publicDerivation } from "@/lib/exercisePublic";

type Params = Promise<{ track: string; concept: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { concept } = await params;
  return { title: `Derivation: ${concept.replace(/-/g, " ")} | NopelO` };
}

export default async function DerivationPage({ params }: { params: Params }) {
  const { track, concept } = await params;
  const [spec, steps] = await Promise.all([loadDerivation(track, concept), loadSteps(track, concept)]);
  if (!spec) notFound();
  const next = steps[steps.indexOf("derivation") + 1];
  return (
    <ConceptFrame track={track} concept={concept} active="derivation">
      {({ signedIn }) => (
        <DerivationExercise track={track} concept={concept} exercise={publicDerivation(spec)} signedIn={signedIn} nextHref={next ? `/learn/${track}/${concept}${STEP_PATH[next]}` : null} />
      )}
    </ConceptFrame>
  );
}
