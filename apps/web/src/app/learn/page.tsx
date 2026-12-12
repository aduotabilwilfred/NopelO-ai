import Link from "next/link";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { conceptCount, loadCatalog } from "@/lib/content";
import { conceptKey, getProgress } from "@/lib/progress";
import { pluralise } from "@/lib/progressMath";

export const metadata: Metadata = { title: "Learn | NopelO" };

export default async function LearnPage() {
  const [catalog, session] = await Promise.all([loadCatalog(), auth()]);
  const solved = session ? (await getProgress(session.user.id)).solved : null;

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-4xl font-extrabold tracking-tight">Learn</h1>
      <p className="mt-2 text-muted">Six tracks, from vectors to a small GPT. Start at the top and work down.</p>
      <ol className="mt-8 grid gap-4 sm:grid-cols-2">
        {catalog.map((track) => {
          const total = conceptCount(track);
          const done = solved
            ? track.modules.flatMap((m) => m.concepts).filter((c) => solved.has(conceptKey(track.id, c.id))).length
            : 0;
          const open = total > 0;
          const body = (
            <>
              <span className="text-sm font-bold text-muted">Track {track.order}</span>
              <span className="mt-1 block text-xl font-extrabold">{track.title}</span>
              <span className="mt-2 block text-sm text-muted">{track.summary}</span>
              <span className="mt-4 block text-sm font-bold">
                {open ? (
                  solved ? `${done} of ${pluralise(total, "concept", "concepts")} solved` : pluralise(total, "concept", "concepts")
                ) : (
                  "Coming soon"
                )}
              </span>
              {open && solved && (
                <span className="mt-2 block h-2 overflow-hidden rounded-full bg-sunk" aria-hidden="true">
                  <span className="block h-full bg-success" style={{ width: `${Math.round((done / total) * 100)}%` }} />
                </span>
              )}
            </>
          );
          return (
            <li key={track.id}>
              {open ? (
                <Link
                  href={`/learn/${track.id}`}
                  className="block h-full rounded-2xl border-2 border-outline bg-panel p-5 text-ink no-underline shadow-hard"
                >
                  {body}
                </Link>
              ) : (
                <div className="h-full rounded-2xl border-2 border-line bg-panel p-5 opacity-70">{body}</div>
              )}
            </li>
          );
        })}
      </ol>
    </main>
  );
}
