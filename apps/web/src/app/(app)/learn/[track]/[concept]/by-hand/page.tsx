import { notFound } from "next/navigation";
import { ByHandExercise } from "@/components/ByHandExercise";
import { ConceptFrame } from "@/components/ConceptFrame";
import { loadByHand } from "@/lib/content";
import { publicByHand } from "@/lib/exercisePublic";

type Params = Promise<{ track: string; concept: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { concept } = await params;
  return { title: `By hand: ${concept.replace(/-/g, " ")} | NopelO` };
}

export default async function ByHandPage({ params }: { params: Params }) {
  const { track, concept } = await params;
  const spec = await loadByHand(track, concept);
  if (!spec) notFound();
  const exercise = publicByHand(spec);
  return (
    <ConceptFrame track={track} concept={concept} active="by_hand">
      {({ signedIn }) => (
        <ByHandExercise track={track} concept={concept} exercise={exercise} signedIn={signedIn} nextHref={`/learn/${track}/${concept}`} />
      )}
    </ConceptFrame>
  );
}
