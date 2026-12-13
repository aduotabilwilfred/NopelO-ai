import Link from "next/link";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { loadCatalog } from "@/lib/content";
import { loadProblems } from "@/lib/problems";
import { dailyPick, filterProblems, LEVEL_LABEL, PAGE_SIZE, paginate, parseFilters, queryOf, type Level, type Problem } from "@/lib/problemsMath";
import { pluralise } from "@/lib/progressMath";

export const metadata: Metadata = { title: "Problems | NopelO" };

const LEVELS: Level[] = ["easy", "medium", "hard"];
const STATUS_TEXT = { solved: "Solved", attempted: "Attempted", todo: "Not started" } as const;
const BADGE: Record<Level, string> = { easy: "f-mint", medium: "f-sun", hard: "f-pink" };

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function ProblemsPage({ searchParams }: { searchParams: Search }) {
  const [session, catalog] = await Promise.all([auth(), loadCatalog()]);
  const all = await loadProblems(session?.user.id ?? null);
  const open = catalog.filter((t) => all.some((p) => p.track === t.id));
  const f = parseFilters(await searchParams, open.map((t) => t.id));
  const matches = filterProblems(all, f);
  const { rows, page, pages } = paginate(matches, f.page);
  const daily = dailyPick(all, new Date());
  const signedIn = !!session;

  const solvedBy = (level: Level) => all.filter((p) => p.difficulty === level && p.status === "solved").length;
  const totalBy = (level: Level) => all.filter((p) => p.difficulty === level).length;
  const solved = all.filter((p) => p.status === "solved").length;
  const href = (over: Partial<typeof f>) => `/problems${queryOf({ ...f, ...over })}`;

  const row = (p: Problem) => (
    <tr key={`${p.track}/${p.concept}`}>
      <td style={{ padding: "12px 14px", width: 110 }}>{p.status ? STATUS_TEXT[p.status] : <span className="muted">Sign in</span>}</td>
      <td style={{ padding: "12px 14px" }}>
        <Link href={`/learn/${p.track}/${p.concept}`} style={{ fontWeight: 700 }}>{p.title}</Link>
      </td>
      <td className="muted" style={{ padding: "12px 14px" }}>{p.trackTitle}</td>
      <td className="mono" style={{ padding: "12px 14px", fontSize: 13 }}>{p.signature}</td>
      <td style={{ padding: "12px 14px" }}><span className={`tile ${BADGE[p.difficulty]}`} style={{ width: "auto", height: 26, padding: "0 10px", borderRadius: 13, fontSize: 12 }}>{LEVEL_LABEL[p.difficulty]}</span></td>
      <td style={{ padding: "12px 14px", textAlign: "right" }}>{p.acceptance === null ? <span className="muted">New</span> : `${p.acceptance}%`}</td>
    </tr>
  );

  return (
    <main style={{ maxWidth: 1180, margin: "0 auto", padding: "32px 28px 64px", display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 20, minWidth: 0, flex: "3 1 560px" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>Problems</h1>
          <p className="muted" style={{ margin: "6px 0 0", fontSize: 16 }}>Pick a track, or filter by what you want to practise next.</p>
        </div>

        {daily && (
          <section className="card" aria-label="Daily problem" style={{ padding: 22, display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 240 }}>
              <div className="muted" style={{ fontSize: 13, fontWeight: 700 }}>Daily problem · {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}</div>
              <div style={{ fontSize: 20, fontWeight: 800, margin: "4px 0" }}>{daily.title}</div>
              <div className="muted" style={{ fontSize: 14 }}>
                {daily.trackTitle} · {LEVEL_LABEL[daily.difficulty]}
                {daily.acceptance !== null && ` · ${daily.acceptance}% acceptance`}
              </div>
            </div>
            <Link href={`/learn/${daily.track}/${daily.concept}`} className="btn btn-primary">Solve</Link>
          </section>
        )}

        <form method="get" action="/problems" role="search" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "end" }}>
          <label className="field" style={{ flex: "1 1 200px" }}>
            <span className="lbl">Search</span>
            <input className="input" name="q" defaultValue={f.q} placeholder="Title or function" autoComplete="off" />
          </label>
          <label className="field">
            <span className="lbl">Track</span>
            <select className="input" name="track" defaultValue={f.track}>
              <option value="">All tracks</option>
              {open.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
          </label>
          <label className="field">
            <span className="lbl">Difficulty</span>
            <select className="input" name="level" defaultValue={f.level}>
              <option value="">Any</option>
              {LEVELS.map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}
            </select>
          </label>
          {signedIn && (
            <label className="field">
              <span className="lbl">Status</span>
              <select className="input" name="status" defaultValue={f.status}>
                <option value="">Any</option>
                <option value="todo">Not started</option>
                <option value="attempted">Attempted</option>
                <option value="solved">Solved</option>
              </select>
            </label>
          )}
          <button type="submit" className="btn btn-primary">Filter</button>
          <a href="/problems/random" className="btn btn-ghost">Pick one for me</a>
        </form>

        {rows.length === 0 ? (
          <div className="card" style={{ padding: 32, textAlign: "center" }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>No problems match these filters</h2>
            <p className="muted" style={{ margin: "6px 0 14px" }}>Try another difficulty or status.</p>
            <Link href="/problems" className="btn btn-ghost">Clear filters</Link>
          </div>
        ) : (
          <div className="card" style={{ overflowX: "auto", padding: 0 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 15 }}>
              <thead>
                <tr className="muted" style={{ textAlign: "left", fontSize: 13 }}>
                  <th style={{ padding: "12px 14px" }}>Status</th>
                  <th style={{ padding: "12px 14px" }}>Title</th>
                  <th style={{ padding: "12px 14px" }}>Track</th>
                  <th style={{ padding: "12px 14px" }}>Signature</th>
                  <th style={{ padding: "12px 14px" }}>Difficulty</th>
                  <th style={{ padding: "12px 14px", textAlign: "right" }}>Acceptance</th>
                </tr>
              </thead>
              <tbody>{rows.map(row)}</tbody>
            </table>
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <span className="muted" data-testid="shown">Showing {rows.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–{(page - 1) * PAGE_SIZE + rows.length} of {matches.length}</span>
          {pages > 1 && (
            <nav aria-label="Pages" style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {page > 1 && <Link href={href({ page: page - 1 })} rel="prev">Previous</Link>}
              <span>Page {page} of {pages}</span>
              {page < pages && <Link href={href({ page: page + 1 })} rel="next">Next</Link>}
            </nav>
          )}
        </div>
      </div>

      <aside style={{ display: "flex", flexDirection: "column", gap: 16, flex: "1 1 260px" }} aria-label="Your progress">
        <section className="card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Solved by difficulty</h2>
          {signedIn ? (
            <>
              <div style={{ fontWeight: 800 }}>{solved} of {all.length} solved</div>
              {LEVELS.map((l) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", fontSize: 15 }}>
                  <span>{LEVEL_LABEL[l]}</span>
                  <span className="muted">{solvedBy(l)}/{totalBy(l)}</span>
                </div>
              ))}
            </>
          ) : (
            <>
              <p className="muted" style={{ margin: 0, fontSize: 14 }}>{pluralise(all.length, "problem", "problems")} to practise. <Link href="/sign-in">Sign in</Link> to track what you solve.</p>
              {LEVELS.map((l) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", fontSize: 15 }}>
                  <span>{LEVEL_LABEL[l]}</span>
                  <span className="muted">{totalBy(l)}</span>
                </div>
              ))}
            </>
          )}
        </section>
        <section className="card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Tracks</h2>
          {open.map((t) => (
            <Link key={t.id} href={href({ track: t.id, page: 1 })} style={{ display: "flex", justifyContent: "space-between", fontSize: 15, textDecoration: "none", color: "var(--ink)" }}>
              <span>{t.title}</span>
              <span className="muted">{all.filter((p) => p.track === t.id).length}</span>
            </Link>
          ))}
        </section>
      </aside>
    </main>
  );
}
