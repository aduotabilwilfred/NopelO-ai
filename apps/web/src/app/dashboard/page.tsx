import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { conceptCount, loadCatalog } from "@/lib/content";
import { conceptKey, getProgress, totalXp } from "@/lib/progress";

const STATUS_LABEL: Record<string, string> = {
  accepted: "Accepted",
  wrong_answer: "Not yet",
  runtime_error: "Error",
  time_limit_exceeded: "Too slow",
  memory_limit_exceeded: "Too much memory",
  rejected: "Rejected",
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session) redirect("/sign-in");

  const [catalog, progress] = await Promise.all([loadCatalog(), getProgress(session.user.id)]);
  const all = catalog.flatMap((t) => t.modules.flatMap((m) => m.concepts.map((c) => ({ track: t, concept: c }))));
  const next = all.find(({ track, concept }) => !progress.solved.has(conceptKey(track.id, concept.id)));
  const titleOf = new Map(all.map(({ track, concept }) => [conceptKey(track.id, concept.id), concept.title]));
  const available = catalog.reduce((n, t) => n + conceptCount(t), 0);
  const xp = totalXp(catalog, progress.solved);

  const stats = [
    { label: "XP", value: String(xp) },
    { label: "Concepts solved", value: `${progress.solved.size} of ${available}` },
    { label: "Acceptance rate", value: progress.acceptance === null ? "–" : `${progress.acceptance}%` },
  ];

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-4xl font-extrabold tracking-tight">Hi, {session.user.name}.</h1>

      <dl className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border-2 border-outline bg-panel p-4 shadow-hard">
            <dt className="text-sm font-bold text-muted">{s.label}</dt>
            <dd className="mt-1 text-3xl font-extrabold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-10" aria-labelledby="next-title">
        <h2 id="next-title" className="text-xl font-extrabold">
          {progress.solved.size === 0 ? "Start here" : "Pick up where you left off"}
        </h2>
        {next ? (
          <Link
            href={`/learn/${next.track.id}/${next.concept.id}`}
            className="mt-3 block rounded-2xl border-2 border-outline bg-panel p-5 text-ink no-underline shadow-hard"
          >
            <span className="text-sm font-bold text-muted">{next.track.title}</span>
            <span className="mt-1 block text-xl font-extrabold">{next.concept.title}</span>
            <span className="mt-1 block text-sm text-muted">{next.concept.summary}</span>
          </Link>
        ) : (
          <p className="mt-3 text-muted">You have solved everything available so far. More concepts are on the way.</p>
        )}
        <p className="mt-3 text-sm">
          <Link href="/learn">Browse all tracks</Link>
        </p>
      </section>

      <section className="mt-10" aria-labelledby="recent-title">
        <h2 id="recent-title" className="text-xl font-extrabold">
          Recent submissions
        </h2>
        {progress.recent.length === 0 ? (
          <p className="mt-3 text-muted">Nothing yet. Your first answer will show up here.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {progress.recent.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/learn/${r.track}/${r.concept}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-panel px-4 py-3 text-ink no-underline"
                >
                  <span className="font-bold">{titleOf.get(conceptKey(r.track, r.concept)) ?? r.concept}</span>
                  <span className="text-sm">
                    <span className={r.status === "accepted" ? "font-bold text-success" : "font-bold"}>
                      {STATUS_LABEL[r.status] ?? r.status}
                    </span>
                    <span className="text-muted">
                      {" "}
                      · {r.passed} of {r.total} tests pass
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
