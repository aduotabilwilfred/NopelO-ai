import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { CodeWorkspace } from "@/components/CodeWorkspace";
import { loadCodeItem } from "@/lib/content";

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
  const signedIn = Boolean(await auth());

  return (
    <CodeWorkspace
      track={track}
      concept={concept}
      signedIn={signedIn}
      title={item.concept.title}
      summary={item.concept.summary}
      statement={item.statement}
      starter={item.starter}
      sampleTests={item.sampleTests}
    />
  );
}
