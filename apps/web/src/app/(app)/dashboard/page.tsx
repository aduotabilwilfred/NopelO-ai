import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Ring } from "@/components/Ring";
import { conceptCount, loadCatalog, STEP_PATH } from "@/lib/content";
import { conceptKey, getMastery, getProgress, totalXp } from "@/lib/progress";
import { getProfile } from "@/lib/profile";

const STATUS_LABEL: Record<string, string> = {
  accepted: "Accepted",
  wrong_answer: "Not yet",
  runtime_error: "Error",
  time_limit_exceeded: "Too slow",
  memory_limit_exceeded: "Too much memory",
  rejected: "Rejected",
};

const arrow = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

function ago(d: Date) {
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session) redirect("/sign-in");

  const catalog = await loadCatalog();
  const [progress, mastery, profile] = await Promise.all([getProgress(session.user.id), getMastery(session.user.id, catalog), getProfile(session.user.id)]);
  const all = catalog.flatMap((t) => t.modules.flatMap((m) => m.concepts.map((c) => ({ track: t, concept: c }))));
  const next = all.find(({ track, concept }) => !progress.solved.has(conceptKey(track.id, concept.id)));
  const titleOf = new Map(all.map(({ track, concept }) => [conceptKey(track.id, concept.id), concept.title]));
  const trackOf = new Map(catalog.map((t) => [t.id, t.title]));
  const available = catalog.reduce((n, t) => n + conceptCount(t), 0);
  const xp = totalXp(catalog, progress.solved);
  const first = (session.user.name ?? "").split(/\s+/)[0] || "there";

  const stats = [
    { label: "XP", value: xp.toLocaleString("en") },
    { label: "Concepts solved", value: `${progress.solved.size} of ${available}` },
    { label: "Acceptance rate", value: progress.acceptance === null ? "–" : `${progress.acceptance}%` },
  ];

  return (
    <main style={{ maxWidth: 1180, margin: "0 auto", padding: "32px 28px 64px", display: "flex", flexDirection: "column", gap: 24 }}>
      <h1 style={{ margin: 0, fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>Hi, {first}.</h1>

      {profile && !profile.onboardingDone && (
        <section className="card" aria-label="Set up" style={{ padding: 20, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
          <div style={{ flex: "1 1 320px" }}>
            <strong style={{ fontSize: 18 }}>Not sure where to start?</strong>
            <p className="muted" style={{ margin: "4px 0 0" }}>Take the 8-question placement check and we’ll suggest a track. There’s no clock, and you can skip any question.</p>
          </div>
          <Link href="/onboarding" className="btn btn-primary">Placement check</Link>
        </section>
      )}

      <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
        {stats.map((s) => (
          <div key={s.label} className="box" style={{ padding: 18 }}>
            <dt className="muted" style={{ fontSize: 14, fontWeight: 700 }}>{s.label}</dt>
            <dd style={{ margin: "4px 0 0", fontSize: 30, fontWeight: 800 }}>{s.value}</dd>
          </div>
        ))}
      </dl>

      <section className="card rise" aria-labelledby="cont-h" style={{ padding: 24, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 20 }}>
        {next ? (
          <>
            <div style={{ flex: "1 1 320px", display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
              <h2 id="cont-h" className="muted" style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>
                {progress.solved.size === 0 ? "Start here" : "Continue where you left off"}
              </h2>
              <strong style={{ fontSize: 24 }}>{next.concept.title}</strong>
              <span className="muted" style={{ fontSize: 14 }}>{next.track.title} · {next.concept.summary}</span>
            </div>
            <Link href={`/learn/${next.track.id}/${next.concept.id}${STEP_PATH[next.concept.firstStep]}`} className="btn btn-primary btn-lg">
              {progress.solved.size === 0 ? "Start" : "Continue"}
              {arrow}
            </Link>
          </>
        ) : (
          <div style={{ flex: 1 }}>
            <h2 id="cont-h" style={{ margin: 0, fontSize: 20 }}>You have solved everything available so far.</h2>
            <p className="muted" style={{ margin: "4px 0 0" }}>More concepts are on the way.</p>
          </div>
        )}
      </section>

      <section aria-labelledby="mast-h" className="box" style={{ padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
          <h2 id="mast-h" style={{ margin: 0, fontSize: 18 }}>Mastery by track</h2>
          <Link href="/learn" style={{ fontSize: 14 }}>Open roadmap</Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 14 }}>
          {catalog.map((t) => {
            const total = conceptCount(t);
            const done = t.modules.flatMap((m) => m.concepts).filter((c) => progress.solved.has(conceptKey(t.id, c.id))).length;
            const pct = total ? (mastery.tracks.get(t.id) ?? 0) : 0;
            return (
              <Link key={t.id} href={total ? `/learn/${t.id}` : "/learn"} className="lift well" style={{ padding: 14, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textDecoration: "none", color: "var(--ink)", textAlign: "center" }}>
                <Ring percent={pct} label={`${t.title}: ${Math.round(pct)}% mastered`} />
                <span style={{ fontWeight: 700, fontSize: 14 }}>{t.title}</span>
                <span className="muted" style={{ fontSize: 12 }}>{total ? `${done} of ${total}` : "Coming soon"}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="box" aria-labelledby="recent-title" style={{ overflow: "hidden" }}>
        <div style={{ padding: "18px 22px 12px" }}>
          <h2 id="recent-title" style={{ margin: 0, fontSize: 18 }}>Recent submissions</h2>
        </div>
        {progress.recent.length === 0 ? (
          <p className="muted" style={{ margin: 0, padding: "0 22px 22px" }}>Nothing yet. Your first answer will show up here.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="tbl">
              <thead>
                <tr>
                  <th scope="col">Problem</th>
                  <th scope="col">Track</th>
                  <th scope="col">Result</th>
                  <th scope="col">Tests</th>
                  <th scope="col">When</th>
                </tr>
              </thead>
              <tbody>
                {progress.recent.map((r) => (
                  <tr key={r.id}>
                    <td><Link href={`/learn/${r.track}/${r.concept}`}>{titleOf.get(conceptKey(r.track, r.concept)) ?? r.concept}</Link></td>
                    <td className="muted">{trackOf.get(r.track) ?? r.track}</td>
                    <td><span className={`status ${r.status === "accepted" ? "s-ok" : "s-bad"}`}>{STATUS_LABEL[r.status] ?? r.status}</span></td>
                    <td className="mono">{r.passed} of {r.total}</td>
                    <td className="muted">{ago(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
