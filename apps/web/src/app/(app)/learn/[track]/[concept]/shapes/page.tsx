import { notFound } from "next/navigation";
import { ConceptFrame } from "@/components/ConceptFrame";
import { ShapeExercise } from "@/components/ShapeExercise";
import { loadShapes, loadSteps } from "@/lib/content";
import { publicShape } from "@/lib/exercisePublic";

type Params = Promise<{ track: string; concept: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { concept } = await params;
  return { title: `Shapes: ${concept.replace(/-/g, " ")} | NopelO` };
}

const PATH = { code: "", quiz: "/quiz" } as const;
const LABEL = { code: "Next: code it", quiz: "Next: take the quiz" } as const;

export default async function ShapesPage({ params }: { params: Params }) {
  const { track, concept } = await params;
  const [spec, steps] = await Promise.all([loadShapes(track, concept), loadSteps(track, concept)]);
  if (!spec) notFound();
  const next = steps.find((s): s is "code" | "quiz" => s === "code" || s === "quiz") ?? null;
  return (
    <ConceptFrame track={track} concept={concept} active="shape">
      {({ signedIn }) => (
        <ShapeExercise
          track={track}
          concept={concept}
          exercise={publicShape(spec)}
          signedIn={signedIn}
          nextHref={next ? `/learn/${track}/${concept}${PATH[next]}` : null}
          nextLabel={next ? LABEL[next] : ""}
        />
      )}
    </ConceptFrame>
  );
}
