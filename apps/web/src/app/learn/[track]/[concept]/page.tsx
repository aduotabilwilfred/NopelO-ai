import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { CodeWorkspace } from "@/components/CodeWorkspace";
import { loadCodeItem } from "@/lib/content";
import { conceptKey, getConceptSubmissions, getProgress } from "@/lib/progress";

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
  const [progress, history] = session
    ? await Promise.all([getProgress(session.user.id), getConceptSubmissions(session.user.id, track, concept)])
    : [null, []];

  return (
    <CodeWorkspace
      track={track}
      concept={concept}
      signedIn={signedIn}
      solved={progress ? progress.solved.has(conceptKey(track, concept)) : false}
      history={history.map((h) => ({ ...h, createdAt: h.createdAt.toISOString() }))}
      title={item.concept.title}
      summary={item.concept.summary}
      statement={item.statement}
      starter={item.starter}
      sampleTests={item.sampleTests}
    />
  );
}
