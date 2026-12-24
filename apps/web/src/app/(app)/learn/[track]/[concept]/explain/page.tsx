import { notFound } from "next/navigation";
import { ConceptFrame } from "@/components/ConceptFrame";
import { ExplainerView } from "@/components/ExplainerView";
import { loadExplainer, loadPaper, loadSteps } from "@/lib/content";

type Params = Promise<{ track: string; concept: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { concept } = await params;
  return { title: `Explain: ${concept.replace(/-/g, " ")} | NopelO` };
}

const PATH = { derivation: "/derivation", by_hand: "/by-hand", code: "", quiz: "/quiz" } as const;
const LABEL = { derivation: "Work the derivation", by_hand: "Try it by hand", code: "Code it", quiz: "Take the quiz" } as const;

export default async function ExplainPage({ params }: { params: Params }) {
  const { track, concept } = await params;
  const [explainer, steps, paper] = await Promise.all([loadExplainer(track, concept), loadSteps(track, concept), loadPaper(track, concept)]);
  if (!explainer) notFound();
  const next = steps.find((s): s is "derivation" | "by_hand" | "code" | "quiz" => s !== "explainer") ?? "code";
  return (
    <ConceptFrame track={track} concept={concept} active="explainer">
      {({ signedIn }) => (
        <ExplainerView
          track={track}
          concept={concept}
          explainer={explainer}
          paper={paper}
          signedIn={signedIn}
          nextHref={`/learn/${track}/${concept}${PATH[next]}`}
          nextLabel={LABEL[next]}
        />
      )}
    </ConceptFrame>
  );
}
