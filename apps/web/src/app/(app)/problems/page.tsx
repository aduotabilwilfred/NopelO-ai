import Link from "next/link";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { loadCatalog, STEP_PATH, type CatalogTrack } from "@/lib/content";
import { getActivity } from "@/lib/activity";
import { getMastery, type Mastery } from "@/lib/progress";
import { loadProblems } from "@/lib/problems";
import { dailyPick, filterProblems, LEVEL_LABEL, PAGE_SIZE, paginate, parseFilters, queryOf, type Filters, type Level, type Problem, type Status } from "@/lib/problemsMath";
import { EmptyState } from "@/components/EmptyState";
import { xpFor } from "@/lib/progressMath";
import { getStudyLists } from "@/lib/studyLists";

export const metadata: Metadata = { title: "Problems | NopelO" };

const LEVELS: Level[] = ["easy", "medium", "hard"];
const LEVEL_BG: Record<Level, string> = { easy: "#8ee0b8", medium: "#ffd84d", hard: "#f7a1c0" };
const LEVEL_BAR: Record<Level, string> = { easy: "var(--mint)", medium: "var(--accent)", hard: "var(--pink)" };
const TRACK_COLOURS = ["#8ee0b8", "#6ea8fe", "#ffd84d", "#f7a1c0", "#f4876a", "#b08cff"];
const STATUSES: { value: Status | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "todo", label: "Not started" },
  { value: "attempted", label: "Attempted" },
  { value: "solved", label: "Solved" },
];

type Search = Promise<Record<string, string | string[] | undefined>>;

const Icon = ({ children, size = 18, stroke = "currentColor" }: { children: React.ReactNode; size?: number; stroke?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

function StatusMark({ status }: { status: Status | null }) {
  if (status === "solved")
    return <span style={{ display: "inline-flex", color: "var(--success)" }} title="Solved"><Icon><circle cx="12" cy="12" r="9" /><path d="M8 12.5l3 3 5-6" /></Icon><span className="sr-only">Solved</span></span>;
  if (status === "attempted")
    return <span style={{ display: "inline-flex", color: "var(--accent-text)" }} title="Attempted"><Icon><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Icon><span className="sr-only">Attempted</span></span>;
  if (status === "todo")
    return <span style={{ display: "inline-flex", color: "var(--muted)" }} title="Not started"><Icon><circle cx="12" cy="12" r="9" /></Icon><span className="sr-only">Not started</span></span>;
  return <span className="muted" style={{ fontSize: 13 }}>Sign in</span>;
}

/** Three arcs, one per difficulty, with the total solved in the middle. */
function Donut({ parts, solved, total }: { parts: { level: Level; n: number }[]; solved: number; total: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div style={{ position: "relative", width: 132, height: 132, flex: "none" }}>
      <svg width="132" height="132" viewBox="0 0 132 132" role="img" aria-label={`${solved} of ${total} solved`}>
        <circle cx="66" cy="66" r={r} fill="none" stroke="var(--line)" strokeWidth="14" />
        {solved > 0 &&
          parts.map((p) => {
            const len = (p.n / total) * c;
            const el = <circle key={p.level} cx="66" cy="66" r={r} fill="none" stroke={LEVEL_BG[p.level]} strokeWidth="14" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} transform="rotate(-90 66 66)" />;
            offset += len;
            return el;
          })}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: 28, lineHeight: "30px", fontWeight: 800 }}>{solved}</span>
        <span className="muted" style={{ fontSize: 12 }}>of {total} solved</span>
      </div>
    </div>
  );
}

function upNext(catalog: CatalogTrack[], mastery: Mastery): { track: CatalogTrack; pct: number; done: number; total: number; href: string; title: string } | null {
  const started = catalog.filter((t) => (mastery.tracks.get(t.id) ?? 0) > 0 && (mastery.tracks.get(t.id) ?? 0) < 100);
  const track = started[0] ?? catalog.find((t) => t.modules.some((m) => m.concepts.length));
  if (!track) return null;
  const concepts = track.modules.flatMap((m) => m.concepts);
  const done = concepts.filter((c) => (mastery.concepts.get(`${track.id}/${c.id}`) ?? 0) >= 80).length;
  const next = concepts.find((c) => (mastery.concepts.get(`${track.id}/${c.id}`) ?? 0) < 80) ?? concepts[0];
  if (!next) return null;
  return { track, pct: Math.round(mastery.tracks.get(track.id) ?? 0), done, total: concepts.length, title: next.title, href: `/learn/${track.id}/${next.id}${STEP_PATH[next.firstStep]}` };
}

export default async function ProblemsPage({ searchParams }: { searchParams: Search }) {
  const [session, catalog] = await Promise.all([auth(), loadCatalog()]);
  const userId = session?.user.id ?? null;
  const [all, activity, mastery, lists] = await Promise.all([
    loadProblems(userId),
    userId ? getActivity(userId) : Promise.resolve(null),
    userId ? getMastery(userId, catalog) : Promise.resolve(null),
    getStudyLists(userId),
  ]);
  const open = catalog.filter((t) => all.some((p) => p.track === t.id));
  const f = parseFilters(await searchParams, open.map((t) => t.id));
  const matches = filterProblems(all, f);
  const { rows, page, pages } = paginate(matches, f.page);
  const now = new Date();
  const daily = dailyPick(all, now);
  const signedIn = !!session;
  const order = new Map(catalog.map((t) => [t.id, t.order]));
  const colour = (track: string) => TRACK_COLOURS[((order.get(track) ?? 1) - 1) % TRACK_COLOURS.length];

  const solvedBy = (level: Level) => all.filter((p) => p.difficulty === level && p.status === "solved").length;
  const totalBy = (level: Level) => all.filter((p) => p.difficulty === level).length;
  const solved = all.filter((p) => p.status === "solved").length;
  const href = (over: Partial<Filters>) => `/problems${queryOf({ ...f, page: 1, ...over })}`;
  const chipStyle = (on: boolean): React.CSSProperties => (on ? { background: "var(--inv)", color: "var(--on-inv)", borderColor: "var(--inv)" } : {});
  const next = mastery ? upNext(catalog, mastery) : null;
  const doneToday = activity ? activity.days.has(now.toISOString().slice(0, 10)) : false;
  const weekDay = (now.getUTCDay() + 6) % 7;
  const practisedThisWeek = activity ? Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - weekDay + i));
    return { key: d.toISOString().slice(0, 10), today: i === weekDay, future: i > weekDay };
  }) : [];

  const pageLinks: (number | "…")[] = [];
  for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - page) <= 1) pageLinks.push(i);
  else if (pageLinks[pageLinks.length - 1] !== "…") pageLinks.push("…");

  const row = (p: Problem) => (
    <tr key={`${p.track}/${p.concept}`}>
      <td><StatusMark status={p.status} /></td>
      <td>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Link href={`/learn/${p.track}/${p.concept}`} style={{ color: "var(--ink)", textDecoration: "none", fontWeight: 700, fontSize: 15 }}>{p.title}</Link>
            {(order.get(p.track) ?? 1) > 3 && <span className="fill f-grape" style={{ fontSize: 11, padding: "1px 8px" }}>Pro</span>}
          </span>
        </div>
      </td>
      <td><span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14 }}><span style={{ width: 8, height: 8, borderRadius: 99, background: colour(p.track), flex: "none" }} />{p.trackTitle}</span></td>
      <td><code className="mono" style={{ fontSize: 12.5, color: "var(--muted)" }}>{p.signature}</code></td>
      <td><span style={{ display: "inline-block", background: LEVEL_BG[p.difficulty], color: "#1a1a2e", borderRadius: 999, padding: "3px 10px", fontSize: 12, fontWeight: 700 }}>{LEVEL_LABEL[p.difficulty]}</span></td>
      <td style={{ textAlign: "right" }}><span className="mono" style={{ fontSize: 13 }}>{p.acceptance === null ? "New" : `${p.acceptance}%`}</span></td>
    </tr>
  );

  return (
    <main style={{ maxWidth: 1376, margin: "0 auto", padding: "32px 32px 64px", display: "flex", flexWrap: "wrap", gap: 32, alignItems: "flex-start" }}>
      <div style={{ flex: "999 1 640px", minWidth: 0, display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <h1 style={{ margin: 0, fontSize: 36, lineHeight: "42px", fontWeight: 800, letterSpacing: "-0.03em" }}>Problems</h1>
            <p className="muted" style={{ margin: 0, fontSize: 16, lineHeight: "24px" }}>Pick a track, or filter by what you want to practise next.</p>
          </div>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            {LEVELS.map((l) => {
              const n = signedIn ? solvedBy(l) : 0;
              const t = totalBy(l);
              return (
                <div key={l} style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 140 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                    <span style={{ fontWeight: 700 }}>{LEVEL_LABEL[l]}</span>
                    <span className="mono muted">{signedIn ? `${n}/${t}` : t}</span>
                  </div>
                  <div style={{ height: 10, borderRadius: 999, background: "var(--sunk)", border: "1.5px solid var(--line)", overflow: "hidden" }}>
                    <div style={{ width: `${t ? Math.round((n / t) * 100) : 0}%`, height: "100%", background: LEVEL_BAR[l] }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {daily && (
          <Link href={`/learn/${daily.track}/${daily.concept}`} className="tilt" aria-label="Daily problem" style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap", background: "var(--accent-soft)", border: "2.5px solid var(--outline)", borderRadius: 24, padding: "18px 22px", textDecoration: "none", color: "var(--ink)" }}>
            <span className="tile f-sun" style={{ width: 52, height: 52, borderRadius: 16 }}><Icon size={26} stroke="#1a1a2e"><path d="M12 3l2.5 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.5 6.8 19.3l1.1-5.9L3.5 9.3l6-.8z" /></Icon></span>
            <span style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1, minWidth: 220 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--accent-text)" }}>Daily problem · {now.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}</span>
              <span style={{ fontSize: 19, fontWeight: 800 }}>{daily.title}</span>
              <span className="muted" style={{ fontSize: 14 }}>
                {daily.trackTitle} · {LEVEL_LABEL[daily.difficulty]}
                {daily.acceptance !== null && ` · ${daily.acceptance}% acceptance`}
                {activity && activity.streak > 0 && !doneToday && ` · keeps your ${activity.streak}-day streak`}
              </span>
            </span>
            <span style={{ background: "var(--accent)", color: "#1a1a2e", borderRadius: 999, padding: "4px 12px", fontSize: 13, fontWeight: 700 }}>+{xpFor(daily.difficulty)} XP</span>
            <span className="btn btn-primary">Solve</span>
          </Link>
        )}

        <div role="group" aria-label="Track" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <Link href={href({ track: "" })} className="chip pchip" aria-pressed={!f.track} style={chipStyle(!f.track)}>All <span className="mono" style={{ fontSize: 12, opacity: 0.75 }}>{all.length}</span></Link>
          {open.map((t) => (
            <Link key={t.id} href={href({ track: t.id })} className="chip pchip" aria-pressed={f.track === t.id} style={chipStyle(f.track === t.id)}>
              {t.title} <span className="mono" style={{ fontSize: 12, opacity: 0.75 }}>{all.filter((p) => p.track === t.id).length}</span>
            </Link>
          ))}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
            <div role="group" aria-label="Difficulty" style={{ display: "flex", background: "var(--sunk)", border: "2.5px solid var(--outline)", borderRadius: 999, padding: 3 }}>
              {[{ value: "" as const, label: "All" }, ...LEVELS.map((l) => ({ value: l, label: LEVEL_LABEL[l] }))].map((d) => (
                <Link key={d.value} href={href({ level: d.value })} className="chip pchip" aria-pressed={f.level === d.value} style={{ border: "none", ...chipStyle(f.level === d.value) }}>{d.label}</Link>
              ))}
            </div>
            {signedIn && (
              <div role="group" aria-label="Status" style={{ display: "flex", background: "var(--sunk)", border: "2.5px solid var(--outline)", borderRadius: 999, padding: 3 }}>
                {STATUSES.map((s) => (
                  <Link key={s.value} href={href({ status: s.value })} className="chip pchip" aria-pressed={f.status === s.value} style={{ border: "none", ...chipStyle(f.status === s.value) }}>{s.label}</Link>
                ))}
              </div>
            )}
            <form method="get" action="/problems" role="search" style={{ display: "flex", gap: 8 }}>
              {f.track && <input type="hidden" name="track" value={f.track} />}
              {f.level && <input type="hidden" name="level" value={f.level} />}
              {f.status && <input type="hidden" name="status" value={f.status} />}
              <input className="input" name="q" defaultValue={f.q} placeholder="Title or function" aria-label="Search problems" autoComplete="off" style={{ minHeight: 44, width: 200 }} />
              <button type="submit" className="btn btn-secondary btn-sm">Search</button>
            </form>
          </div>
          <a href="/problems/random" className="btn btn-secondary">
            <Icon size={16}><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" /></Icon>Pick one for me
          </a>
          <Link href="/interview" className="btn btn-secondary">Interview practice</Link>
        </div>

        <div style={{ background: "var(--panel)", border: "2.5px solid var(--outline)", borderRadius: 24, overflow: "hidden" }}>
          {rows.length === 0 ? (
            <div style={{ padding: 16 }}>
              <EmptyState icon="search" tone="sun" title="No problems match" action={<Link href="/problems" className="btn btn-secondary">Clear filters</Link>}>
                {[f.level && `${LEVEL_LABEL[f.level]}`, f.status && STATUSES.find((s) => s.value === f.status)?.label, f.track && `in ${open.find((t) => t.id === f.track)?.title}`, f.q && `matching “${f.q}”`].filter(Boolean).length > 0
                  ? `Nothing is ${[f.level && `${LEVEL_LABEL[f.level]}`, f.status && STATUSES.find((s) => s.value === f.status)?.label, f.track && `in ${open.find((t) => t.id === f.track)?.title}`, f.q && `matching “${f.q}”`].filter(Boolean).join(" and ")} yet. Loosen a filter or pick another track.`
                  : "Loosen a filter or pick another track."}
              </EmptyState>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="pt" style={{ width: "100%", minWidth: 820, borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th scope="col" style={{ width: "8%" }}>Status</th>
                    <th scope="col" style={{ width: "34%" }}>Title</th>
                    <th scope="col" style={{ width: "19%" }}>Track</th>
                    <th scope="col" style={{ width: "19%" }}>Signature</th>
                    <th scope="col" style={{ width: "11%" }}>Difficulty</th>
                    <th scope="col" style={{ width: "9%", textAlign: "right" }}>Accepted</th>
                  </tr>
                </thead>
                <tbody>{rows.map(row)}</tbody>
              </table>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "12px 16px", borderTop: "1px solid var(--line)", background: "var(--sunk)", fontSize: 13, color: "var(--muted)", flexWrap: "wrap" }}>
            <span data-testid="shown">Showing {rows.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–{(page - 1) * PAGE_SIZE + rows.length} of {matches.length}</span>
            {pages > 1 && (
              <nav aria-label="Pages" style={{ display: "flex", gap: 6, alignItems: "center" }}>
                {page > 1 && <Link href={href({ page: page - 1 })} rel="prev" style={{ marginRight: 6 }}>Previous</Link>}
                {pageLinks.map((p, i) =>
                  p === "…" ? <span key={`e${i}`}>…</span> : (
                    <Link key={p} href={href({ page: p })} aria-current={p === page ? "page" : undefined} aria-label={`Page ${p} of ${pages}`} style={{ width: 32, height: 32, display: "grid", placeItems: "center", borderRadius: 999, textDecoration: "none", fontWeight: 700, color: p === page ? "var(--on-inv)" : "var(--ink)", background: p === page ? "var(--inv)" : "transparent" }}>{p}</Link>
                  ),
                )}
                {page < pages && <Link href={href({ page: page + 1 })} rel="next" style={{ marginLeft: 6 }}>Next</Link>}
              </nav>
            )}
          </div>
        </div>
      </div>

      <aside aria-label="Your progress" style={{ flex: "1 1 320px", minWidth: 0, maxWidth: 380, display: "flex", flexDirection: "column", gap: 20 }}>
        {activity ? (
          <section className="card" aria-labelledby="pstreak-h" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span className="tile f-peach" style={{ width: 52, height: 52 }}><Icon size={24} stroke="#1a1a2e"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.3 1 2 1.8 2.2C10.5 8 11 5.5 12 3z" /></Icon></span>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <strong id="pstreak-h" style={{ fontSize: 28, lineHeight: "32px" }}>{activity.streak} {activity.streak === 1 ? "day" : "days"}</strong>
                <span className="muted" style={{ fontSize: 13 }}>Longest streak: {activity.best} {activity.best === 1 ? "day" : "days"}</span>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 6, textAlign: "center", fontSize: 12 }} className="muted">
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i}>{d}</span>)}
              {practisedThisWeek.map((d) => {
                const on = activity.days.has(d.key);
                if (on) return <span key={d.key} role="img" aria-label="Practised" style={{ height: 32, borderRadius: 10, background: "var(--accent)", border: "2px solid #1a1a2e", display: "grid", placeItems: "center" }}><Icon size={16} stroke="#1a1a2e"><path d="M5 12l5 5L20 7" /></Icon></span>;
                if (d.today) return <span key={d.key} role="img" aria-label="Today, not done yet" style={{ height: 32, borderRadius: 10, border: "2.5px dashed var(--brand)", display: "grid", placeItems: "center" }}><span style={{ width: 8, height: 8, borderRadius: 99, background: "var(--brand)" }} /></span>;
                return <span key={d.key} style={{ height: 32, borderRadius: 10, background: "var(--sunk)", border: "1.5px solid var(--line)" }} />;
              })}
            </div>
            <p style={{ margin: 0, fontSize: 14, lineHeight: "20px" }} className="muted">{doneToday ? "Today is done. See you tomorrow." : "Do one item today to keep it going."}</p>
          </section>
        ) : (
          <section className="card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10 }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>Track your streak</h2>
            <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: "20px" }}>Sign in to keep a daily streak, see what you have solved and pick up where you left off.</p>
            <Link href="/sign-in" className="btn btn-primary btn-sm" style={{ alignSelf: "flex-start" }}>Sign in</Link>
          </section>
        )}

        <section className="card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: 18, lineHeight: "24px", fontWeight: 700 }}>Solved by difficulty</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <Donut parts={LEVELS.map((l) => ({ level: l, n: solvedBy(l) }))} solved={solved} total={all.length} />
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10, fontSize: 14, flex: 1 }}>
              {LEVELS.map((l) => (
                <li key={l} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 12, height: 12, borderRadius: 4, background: LEVEL_BG[l] }} />
                  <span style={{ flex: 1 }}>{LEVEL_LABEL[l]}</span>
                  <span className="mono">{signedIn ? solvedBy(l) : totalBy(l)}</span>
                </li>
              ))}
            </ul>
          </div>
          {!signedIn && <p className="muted" style={{ margin: 0, fontSize: 13 }}>{all.length} problems to practise. <Link href="/sign-in">Sign in</Link> to track what you solve.</p>}
        </section>

        {mastery && (
          <section className="card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <h2 style={{ margin: 0, fontSize: 18, lineHeight: "24px", fontWeight: 700 }}>Mastery by track</h2>
              <Link href="/learn" style={{ fontSize: 13, fontWeight: 700 }}>Roadmap</Link>
            </div>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
              {open.map((t) => {
                const pct = Math.round(mastery.tracks.get(t.id) ?? 0);
                return (
                  <li key={t.id} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}>
                      <span style={{ width: 10, height: 10, borderRadius: 99, background: colour(t.id), border: "1.5px solid #1a1a2e" }} />
                      <span style={{ flex: 1 }}>{t.title}</span>
                      {t.order > 3 && <span className="fill f-grape" style={{ fontSize: 11, padding: "0 7px" }}>Pro</span>}
                      <span className="mono" style={{ fontWeight: 700 }}>{pct}%</span>
                    </div>
                    <div role="img" aria-label={`${t.title}: ${pct}% mastered`} style={{ height: 10, borderRadius: 999, background: "var(--sunk)", border: "1.5px solid var(--line)", overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: colour(t.id) }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {next && (
          <section className="card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="tile f-sky" style={{ width: 40, height: 40, borderRadius: 12, fontFamily: "var(--font-mono, monospace)", fontWeight: 700 }}>{String(next.track.order).padStart(2, "0")}</span>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span className="muted" style={{ fontSize: 12 }}>Continue the roadmap</span>
                <span style={{ fontSize: 16, fontWeight: 700 }}>{next.track.title}</span>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ height: 12, borderRadius: 999, background: "var(--sunk)", border: "1.5px solid var(--line)", overflow: "hidden" }}><div style={{ width: `${next.pct}%`, height: "100%", background: "var(--brand)" }} /></div>
              <span className="muted" style={{ fontSize: 13 }}>{next.done} of {next.total} concepts · {next.pct}% mastery</span>
            </div>
            <Link href={next.href} className="lift" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--brand)", color: "#1a1a2e", border: "2.5px solid var(--outline)", borderRadius: 16, padding: "12px 16px", textDecoration: "none" }}>
              <span style={{ display: "flex", flexDirection: "column" }}><span style={{ fontSize: 12, fontWeight: 500 }}>Up next</span><span style={{ fontSize: 15, fontWeight: 700 }}>{next.title}</span></span>
              <Icon size={20}><path d="M5 12h14M13 6l6 6-6 6" /></Icon>
            </Link>
          </section>
        )}

        <section className="card" aria-labelledby="lists-h" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
            <h2 id="lists-h" style={{ margin: 0, fontSize: 18, lineHeight: "24px", fontWeight: 700 }}>Study lists</h2>
            <Link href="/lists" style={{ fontSize: 13, fontWeight: 700 }}>All lists</Link>
          </div>
          {lists.slice(0, 5).map((l) => (
            <Link key={l.id} href={`/lists/${l.id}`} className="lift" style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 8px", borderRadius: 12, color: "var(--ink)", textDecoration: "none" }}>
              <span className={`tile f-${l.color}`} style={{ width: 32, height: 32, borderRadius: 10 }}><Icon size={16} stroke="#1a1a2e"><path d="M4 6h16M4 12h16M4 18h10" /></Icon></span>
              <span style={{ flex: 1, fontSize: 15, fontWeight: 500 }}>{l.title}</span>
              <span className="mono muted" style={{ fontSize: 12 }}>{l.items.length}</span>
            </Link>
          ))}
        </section>
      </aside>
    </main>
  );
}
