import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { Ring } from "@/components/Ring";
import { getActivity } from "@/lib/activity";
import { conceptCount, loadCatalog, STEP_PATH } from "@/lib/content";
import { loadProblems } from "@/lib/problems";
import { dailyPick, LEVEL_LABEL } from "@/lib/problemsMath";
import { conceptKey, getMastery, getProgress, getStepsDone, totalXp } from "@/lib/progress";
import { xpFor } from "@/lib/progressMath";
import { getProfile } from "@/lib/profile";
import { reviewDueCount } from "@/lib/review";
import { monthCells } from "@/lib/streakMath";

export const metadata: Metadata = { title: "Dashboard | NopelO" };

const STATUS_LABEL: Record<string, string> = {
  accepted: "Accepted",
  accepted_assisted: "Accepted (assisted)",
  wrong_answer: "Wrong answer",
  runtime_error: "Error",
  time_limit_exceeded: "Too slow",
  memory_limit_exceeded: "Too much memory",
  rejected: "Rejected",
};
const STEP_LABEL = { explainer: "Explain", derivation: "Derivation", by_hand: "By hand", shape: "Shapes", code: "Code", quiz: "Quiz" } as const;

const svg = (size: number, d: React.ReactNode, stroke = "currentColor") => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>{d}</svg>
);
const arrow = svg(18, <path d="M5 12h14M13 6l6 6-6 6" />);

function ago(d: Date) {
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session) redirect("/sign-in");
  const now = new Date();

  const catalog = await loadCatalog();
  const [progress, mastery, profile, activity, problems, reviewDue] = await Promise.all([
    getProgress(session.user.id),
    getMastery(session.user.id, catalog),
    getProfile(session.user.id),
    getActivity(session.user.id, now),
    loadProblems(session.user.id),
    reviewDueCount(session.user.id, now),
  ]);
  const all = catalog.flatMap((t) => t.modules.flatMap((m) => m.concepts.map((c) => ({ track: t, module: m, concept: c }))));
  const nextIndex = all.findIndex(({ track, concept }) => !progress.solved.has(conceptKey(track.id, concept.id)));
  const next = nextIndex >= 0 ? all[nextIndex] : null;
  const after = nextIndex >= 0 ? all.slice(nextIndex + 1).find(({ track, concept }) => !progress.solved.has(conceptKey(track.id, concept.id))) : null;
  const steps = next ? await getStepsDone(session.user.id, next.track.id, next.concept.id) : null;
  const titleOf = new Map(all.map(({ track, concept }) => [conceptKey(track.id, concept.id), concept.title]));
  const trackOf = new Map(catalog.map((t) => [t.id, t.title]));
  const xp = totalXp(catalog, progress.solved, progress.mockXp, progress.hintCost);
  const first = (session.user.name ?? "").split(/\s+/)[0] || "there";
  const daily = dailyPick(problems, now);
  const stepsTotal = next ? next.concept.steps.length : 0;
  const stepsDone = next && steps ? next.concept.steps.filter((s) => steps[s === "explainer" ? "explainer" : s]).length : 0;
  const stepPct = stepsTotal ? Math.round((stepsDone / stepsTotal) * 100) : 0;
  const cells = monthCells(activity.days, now);
  const maxWeek = Math.max(1, ...activity.week.map((d) => d.count));
  const weekTotal = activity.week.reduce((n, d) => n + d.count, 0);

  return (
    <main className="dash-grid" style={{ padding: "28px 28px 40px", maxWidth: 1360, margin: "0 auto" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, minWidth: 0 }}>
        <h1 style={{ margin: 0, fontSize: 30, lineHeight: "36px", fontWeight: 800 }}>Hi, {first}</h1>

        {profile && !profile.onboardingDone && (
          <section className="card" aria-label="Set up" style={{ padding: 20, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
            <div style={{ flex: "1 1 320px" }}>
              <strong style={{ fontSize: 18 }}>Not sure where to start?</strong>
              <p className="muted" style={{ margin: "4px 0 0" }}>Take the 8-question placement check and we’ll suggest a track. There’s no clock, and you can skip any question.</p>
            </div>
            <Link href="/onboarding" className="btn btn-primary">Placement check</Link>
          </section>
        )}

        <section className="card rise" aria-labelledby="cont-h" style={{ padding: 24, display: "flex", gap: 24, alignItems: "center", boxShadow: "var(--hard)", flexWrap: "wrap" }}>
          {next && steps ? (
            <>
              <Ring percent={stepPct} size={92} label={`${next.concept.title}, ${stepPct}% of steps done`} />
              <div style={{ flex: "1 1 360px", display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
                <span id="cont-h" className="muted" style={{ fontSize: 13, fontWeight: 700 }}>{progress.solved.size === 0 && stepsDone === 0 ? "Start here" : "Continue where you left off"}</span>
                <strong style={{ fontSize: 24, lineHeight: "30px" }}>{next.concept.title}</strong>
                <span className="muted" style={{ fontSize: 15 }}>{next.track.title} › {next.module.title}</span>
                <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                  {next.concept.steps.map((s) => (
                    <span key={s} className="chip" style={steps[s] ? { borderColor: "var(--success)" } : undefined}>{STEP_LABEL[s]}{steps[s] ? " ✓" : ""}</span>
                  ))}
                </div>
              </div>
              <Link href={`/learn/${next.track.id}/${next.concept.id}${STEP_PATH[next.concept.firstStep]}`} className="btn btn-primary btn-lg">
                {progress.solved.size === 0 && stepsDone === 0 ? "Start" : "Continue"}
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

        <section aria-labelledby="mast-h" className="box" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <h2 id="mast-h" style={{ margin: 0, fontSize: 18 }}>Mastery by track</h2>
            <Link href="/learn" style={{ fontSize: 14 }}>Open roadmap</Link>
          </div>
          <div className="mastery-grid">
            {catalog.map((t) => {
              const total = conceptCount(t);
              const pct = total ? (mastery.tracks.get(t.id) ?? 0) : 0;
              return (
                <Link key={t.id} href={total ? `/learn/${t.id}` : "/learn"} className="lift" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "14px 6px", borderRadius: 18, textDecoration: "none", color: "var(--ink)", border: "1.5px solid var(--line)" }}>
                  <Ring percent={pct} size={64} label={`${t.title}: ${Math.round(pct)}% mastered`} />
                  <span style={{ fontSize: 13, fontWeight: 700, textAlign: "center", lineHeight: "17px" }}>{t.title}</span>
                  {t.order <= 3 ? <span className="muted" style={{ fontSize: 11 }}>Free</span> : <span className="fill f-grape" style={{ fontSize: 10, padding: "1px 7px" }}>Pro</span>}
                </Link>
              );
            })}
          </div>
        </section>

        {reviewDue > 0 && (
          <section className="card" aria-labelledby="review-h" style={{ padding: 20, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
            <div style={{ flex: "1 1 320px" }}>
              <h2 id="review-h" style={{ margin: 0, fontSize: 18 }}>{reviewDue} {reviewDue === 1 ? "concept" : "concepts"} to review</h2>
              <p className="muted" style={{ margin: "4px 0 0" }}>A five-minute refresher on what you solved before, so it sticks. No clock.</p>
            </div>
            <Link href="/review" className="btn btn-primary">Start review {arrow}</Link>
          </section>
        )}

        <div className="dash-two">
          <section className="card tilt" aria-labelledby="daily-h" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 12, background: "var(--accent-soft)" }}>
            {daily ? (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {svg(18, <path d="M12 3l2.4 5.8 6.1.5-4.6 4 1.4 6-5.3-3.2L6.7 19.3l1.4-6-4.6-4 6.1-.5z" />, "var(--accent-text)")}
                  <h2 id="daily-h" style={{ margin: 0, fontSize: 16 }}>Daily problem · {now.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}</h2>
                  <span className="fill f-sun" style={{ marginLeft: "auto" }}>+{xpFor(daily.difficulty)} XP</span>
                </div>
                <strong style={{ fontSize: 20, lineHeight: "26px" }}>{daily.title}</strong>
                <p style={{ margin: 0, fontSize: 15, lineHeight: "22px" }}>{daily.signature ? <code className="mono">{daily.signature}</code> : null}</p>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <span className="fill f-mint">{daily.trackTitle}</span>
                  <span className="chip">{LEVEL_LABEL[daily.difficulty]}</span>
                  {daily.acceptance !== null && <span className="muted" style={{ fontSize: 13 }}>{daily.acceptance}% acceptance</span>}
                </div>
                <Link href={`/learn/${daily.track}/${daily.concept}`} className="btn btn-accent" style={{ alignSelf: "flex-start" }}>Solve today’s problem{arrow}</Link>
              </>
            ) : (
              <h2 id="daily-h" style={{ margin: 0, fontSize: 16 }}>Daily problem</h2>
            )}
          </section>
          <section className="box" aria-labelledby="next-h" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 id="next-h" style={{ margin: 0, fontSize: 16 }}>Recommended next</h2>
            {after ? (
              <>
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <span className="tile f-sky" style={{ width: 48, height: 48 }}>
                    {svg(22, <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>, "#1a1a2e")}
                  </span>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <strong style={{ fontSize: 18 }}>{after.concept.title}</strong>
                    <span className="muted" style={{ fontSize: 14 }}>{after.track.title} › {after.module.title}</span>
                  </div>
                </div>
                <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: "21px" }}>{after.concept.summary}</p>
                <Link href={`/learn/${after.track.id}/${after.concept.id}${STEP_PATH[after.concept.firstStep]}`} className="btn btn-secondary" style={{ alignSelf: "flex-start" }}>Start concept</Link>
              </>
            ) : (
              <p className="muted" style={{ margin: 0 }}>Nothing else is queued. Take a mock assessment from the roadmap.</p>
            )}
          </section>
        </div>

        {progress.solved.size >= 5 && (
          <section className="card" aria-labelledby="int-h" style={{ padding: 20, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
            <div style={{ flex: "1 1 320px" }}>
              <h2 id="int-h" style={{ margin: 0, fontSize: 18 }}>Interview practice</h2>
              <p className="muted" style={{ margin: "4px 0 0" }}>Three coding problems and five questions with no hints, then a report on what to work on. No clock.</p>
            </div>
            <Link href="/interview" className="btn btn-secondary">Try one {arrow}</Link>
          </section>
        )}

        <section className="box" aria-labelledby="sub-h" style={{ overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", display: "flex", justifyContent: "space-between" }}>
            <h2 id="sub-h" style={{ margin: 0, fontSize: 16 }}>Recent submissions</h2>
            <Link href="/problems" style={{ fontSize: 14 }}>All problems</Link>
          </div>
          {progress.recent.length === 0 ? (
            <p className="muted" style={{ margin: 0, padding: "0 20px 20px" }}>Nothing yet. Your first answer will show up here.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="tbl">
                <thead>
                  <tr>
                    <th scope="col">Problem</th>
                    <th scope="col">Track</th>
                    <th scope="col">Result</th>
                    <th scope="col">Runtime</th>
                    <th scope="col">Tests</th>
                    <th scope="col">When</th>
                  </tr>
                </thead>
                <tbody>
                  {progress.recent.map((r) => (
                    <tr key={r.id}>
                      <td><Link href={`/learn/${r.track}/${r.concept}`} style={{ color: "var(--ink)", fontWeight: 600, textDecoration: "none" }}>{titleOf.get(conceptKey(r.track, r.concept)) ?? r.concept}</Link></td>
                      <td className="muted">{trackOf.get(r.track) ?? r.track}</td>
                      <td><span className={`status ${r.status === "accepted" ? "s-ok" : "s-bad"}`}>{STATUS_LABEL[r.status] ?? r.status}</span></td>
                      <td className="mono">{r.status === "accepted" ? `${r.runtimeMs} ms` : "—"}</td>
                      <td className="muted">{r.passed} of {r.total}</td>
                      <td className="muted">{ago(r.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <aside style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <section className="card" aria-labelledby="streak-h" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span className="tile f-peach" style={{ width: 52, height: 52 }}>{svg(24, <path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.3 1 2 1.8 2.2C10.5 8 11 5.5 12 3z" />, "#1a1a2e")}</span>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <strong id="streak-h" style={{ fontSize: 26, lineHeight: "30px" }}>{activity.streak} {activity.streak === 1 ? "day" : "days"}</strong>
              <span className="muted" style={{ fontSize: 13 }}>Best: {activity.best} {activity.best === 1 ? "day" : "days"}</span>
            </div>
          </div>
          <p style={{ margin: 0, fontSize: 14, lineHeight: "20px" }}>One item a day keeps it going. Any item counts, even a quiz question.</p>
          <strong style={{ fontSize: 14 }}>{now.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}</strong>
          <div role="grid" aria-label="Practice calendar" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
              <span key={i} className="muted" style={{ fontSize: 11, textAlign: "center", fontWeight: 700 }}>{d}</span>
            ))}
            {cells.map((c, i) =>
              c ? (
                <span
                  key={i}
                  role="gridcell"
                  aria-label={`${c.day}${c.practised ? ", practised" : ""}${c.today ? ", today" : ""}`}
                  style={{ height: 34, borderRadius: 10, display: "grid", placeItems: "center", fontSize: 13, ...(c.practised ? { background: "var(--mint)", color: "#1a1a2e", fontWeight: 700, border: "2px solid #1a1a2e" } : { color: c.future ? "var(--muted)" : "var(--ink)" }), ...(c.today ? { outline: "2px solid var(--brand)", outlineOffset: 1 } : {}) }}
                >
                  {c.day}
                </span>
              ) : (
                <span key={i} />
              ),
            )}
          </div>
        </section>

        <section className="box" aria-labelledby="xp-h" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {svg(18, <path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z" />, "var(--accent-text)")}
            <strong id="xp-h" style={{ fontSize: 20 }}>{xp.toLocaleString("en")} XP</strong>
            <span className="muted" style={{ marginLeft: "auto", fontSize: 13 }}>{weekTotal} {weekTotal === 1 ? "item" : "items"} this week</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8, alignItems: "end", height: 76 }} role="img" aria-label="Items practised in the last seven days">
            {activity.week.map((d, i) => (
              <span key={d.key} style={{ height: `${Math.max(6, Math.round((d.count / maxWeek) * 100))}%`, borderRadius: 6, background: i === 6 ? "var(--accent)" : "var(--line)" }} />
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8 }}>
            {activity.week.map((d) => (
              <span key={d.key} className="muted" style={{ fontSize: 11, textAlign: "center" }}>{d.label}</span>
            ))}
          </div>
        </section>

        <section className="box" aria-labelledby="wk-h" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10 }}>
          <strong id="wk-h" style={{ fontSize: 15 }}>This week</strong>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}><span className="muted">Concepts mastered</span><strong>{activity.weekConcepts}</strong></div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}><span className="muted">Exercises accepted</span><strong>{activity.weekAccepted} of {activity.weekSubmitted}</strong></div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}><span className="muted">Acceptance rate</span><strong>{progress.acceptance === null ? "–" : `${progress.acceptance}%`}</strong></div>
        </section>
      </aside>
    </main>
  );
}
