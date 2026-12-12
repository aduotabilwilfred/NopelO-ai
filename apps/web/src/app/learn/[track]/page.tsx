import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { ConceptRow } from "@/components/ConceptRow";
import { conceptCount, loadCatalog } from "@/lib/content";
import { conceptKey, getProgress } from "@/lib/progress";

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
  const solved = session ? (await getProgress(session.user.id)).solved : null;
  const titles = new Map(track.modules.flatMap((m) => m.concepts).map((c) => [c.id, c.title]));

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <p className="text-sm">
        <Link href="/learn">All tracks</Link>
      </p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight">{track.title}</h1>
      <p className="mt-2 text-muted">{track.summary}</p>
      {track.modules.map((mod) => (
        <section key={mod.id} className="mt-10" aria-labelledby={`module-${mod.id}`}>
          <h2 id={`module-${mod.id}`} className="text-xl font-extrabold">
            {mod.title}
          </h2>
          <ol className="mt-3 space-y-3">
            {mod.concepts.map((concept) => (
              <ConceptRow
                key={concept.id}
                href={`/learn/${track.id}/${concept.id}`}
                title={concept.title}
                summary={concept.summary}
                difficulty={concept.difficulty}
                solved={solved ? solved.has(conceptKey(track.id, concept.id)) : null}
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
