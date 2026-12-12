import { notFound } from "next/navigation";
import { ConceptFrame } from "@/components/ConceptFrame";
import { QuizExercise } from "@/components/QuizExercise";
import { loadQuiz } from "@/lib/content";
import { publicQuiz } from "@/lib/exercisePublic";

type Params = Promise<{ track: string; concept: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { concept } = await params;
  return { title: `Quiz: ${concept.replace(/-/g, " ")} | NopelO` };
}

export default async function QuizPage({ params }: { params: Params }) {
  const { track, concept } = await params;
  const quiz = await loadQuiz(track, concept);
  if (!quiz) notFound();
  const publicView = publicQuiz(quiz);
  return (
    <ConceptFrame track={track} concept={concept} active="quiz">
      {({ signedIn, trackHref }) => (
        <QuizExercise track={track} concept={concept} quiz={publicView} signedIn={signedIn} nextHref={trackHref} />
      )}
    </ConceptFrame>
  );
}
