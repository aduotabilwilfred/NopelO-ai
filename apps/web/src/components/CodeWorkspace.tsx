"use client";

import { SubmissionsPanel, type PastAttempt } from "./SubmissionsPanel";
import { EditorialPanel } from "./EditorialPanel";
import type { EditorialContent } from "@/lib/editorial";
import { isPassed } from "@/lib/assisted";
import { announce } from "./MomentHost";
import type { TestResult } from "@nopelo/content-schema";
import Link from "next/link";
import { OfflineBanner } from "./OfflineBanner";
import { Scratchpad, type Trace } from "./Scratchpad";
import { useRouter } from "next/navigation";
import { TutorPanel } from "./TutorPanel";
import { HeaderSearch } from "./HeaderSearch";
import type { SearchItem } from "@/lib/searchIndex";
import { ReportIssue } from "./ReportIssue";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Paper } from "@nopelo/content-schema";
import { PaperCard } from "./PaperCard";
import { CodeEditor } from "@/components/CodeEditor";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { StepTabs, type Step } from "@/components/StepTabs";
import { HINT_XP_COST, hintLevelsOpen } from "@/lib/progressMath";
import { PythonRunner, type RunnerStatus } from "@/lib/pythonRunner";

type SubmitStatus =
  | "accepted"
  | "wrong_answer"
  | "runtime_error"
  | "time_limit_exceeded"
  | "memory_limit_exceeded"
  | "rejected";

type SubmitOutcome = {
  status: SubmitStatus;
  passed: number;
  total: number;
  runtime_ms: number;
  attempt?: number;
  faster?: number | null;
  assisted?: boolean;
  moment?: { from: number; to: number; xp: number; streak: number | null; nextConcept: { id: string; title: string } | null } | null;
  results: { name: string; passed: boolean; check_type: string; message: string | null }[];
};

const STATUS_TEXT: Record<SubmitStatus, string> = {
  accepted: "Accepted",
  wrong_answer: "Not quite yet",
  runtime_error: "Your code raised an error",
  time_limit_exceeded: "Took too long",
  memory_limit_exceeded: "Used too much memory",
  rejected: "Code was rejected",
};


const ordinal = (n: number) => { const v = n % 100; return `${n}${["th", "st", "nd", "rd"][(v - 20) % 10] || ["th", "st", "nd", "rd"][v] || "th"}`; };
const draftKey = (track: string, concept: string) => `nopelo-draft:${track}/${concept}`;
const formatWhen = (iso: string) => `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;

type Props = {
  track: string;
  trackTitle: string;
  steps: Step[];
  stepsDone: Record<Step, boolean> | null;
  difficulty: "easy" | "medium" | "hard" | null;
  initials: string | null;
  xp: number | null;
  concept: string;
  prevHref: string | null;
  nextHref: string | null;
  hasQuiz: boolean;
  quizDone: boolean;
  signedIn: boolean;
  solved: boolean;
  /** Hint keys already opened, such as "code:2". */
  hintsUsed: string[];
  /** Every concept, for the header search box. */
  searchItems: SearchItem[];
  discussCount: number;
  trace: Trace;
  history: PastAttempt[];
  editorial: EditorialContent | null;
  assistedActive: boolean;
  title: string;
  summary: string;
  statement: string;
  paper: Paper | null;
  starter: string;
  /** The function the editor should open at, when the file starts with earlier code. */
  openAt?: string;
  sampleTests: string;
  constraints: string[];
  pitfalls: string[];
};

export function CodeWorkspace({ track, trackTitle, steps, stepsDone, difficulty, initials, xp, concept, prevHref, nextHref, hasQuiz, quizDone, signedIn, solved, hintsUsed, searchItems, discussCount, trace, history, editorial, assistedActive, title, summary, statement, paper, starter, openAt, sampleTests, constraints, pitfalls }: Props) {
  const router = useRouter();
  const [opened, setOpened] = useState<Set<string>>(() => new Set(hintsUsed));
  const hintFree = solved || !signedIn;
  async function openHint(n: 2 | 3) {
    if (signedIn) {
      try {
        const r = await fetch("/api/hint", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ track, concept, key: `code:${n}` }) });
        const out = (await r.json()) as { charged?: number };
        if (out.charged) router.refresh();
      } catch {
        // A network blip should not lock the hint away; it just shows.
      }
    }
    setOpened((o) => new Set(o).add(`code:${n}`));
  }
  const gate = (n: 2 | 3) => (
    <section className="well" data-testid={`hint-${n}-gate`} style={{ margin: 0, padding: "12px 14px", display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
      <span style={{ fontSize: 14 }}>Level {n} is open.</span>
      <button type="button" className="btn btn-secondary" data-testid={`hint-${n}-open`} onClick={() => void openHint(n)}>
        {hintFree ? "Show hint" : `Show hint (−${HINT_XP_COST} XP)`}
      </button>
    </section>
  );
  const [code, setCode] = useState(starter);
  const [status, setStatus] = useState<RunnerStatus>("loading");
  const [statusDetail, setStatusDetail] = useState("");
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<SubmitOutcome | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [runFails, setRunFails] = useState(0);
  const [padOpen, setPadOpen] = useState(false);
  const runner = useRef<PythonRunner | null>(null);

  useEffect(() => {
    const instance = new PythonRunner((next, detail) => {
      setStatus(next);
      setStatusDetail(detail ?? "");
    });
    runner.current = instance;
    return () => {
      instance.dispose();
      runner.current = null;
    };
  }, []);

  // Drafts live in this browser only. Wrapped in try/catch because storage can be blocked or full.
  const [draftReady, setDraftReady] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(draftKey(track, concept));
      if (saved) setCode(saved);
    } catch {
      /* storage unavailable: start from the starter code */
    }
    setDraftReady(true);
  }, [track, concept]);
  useEffect(() => {
    if (!draftReady) return;
    const timer = setTimeout(() => {
      try {
        // An untouched starter is not a draft. In a capstone the starter changes when an earlier step improves.
        if (code === starter) localStorage.removeItem(draftKey(track, concept));
        else localStorage.setItem(draftKey(track, concept), code);
      } catch {
        /* ignore */
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [code, draftReady, track, concept, starter]);

  const resetToStarter = useCallback(() => {
    if (code !== starter && !window.confirm("Replace your code with the starter code?")) return;
    setCode(starter);
  }, [code, starter]);

  const run = useCallback(async () => {
    if (!runner.current) return;
    setRunning(true);
    setError("");
    try {
      const next = await runner.current.run(code, sampleTests);
      setResults(next);
      if (next.some((r) => !r.passed)) setRunFails((n) => n + 1);
    } catch (err) {
      setResults(null);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setRunning(false);
    }
  }, [code, sampleTests]);

  const submit = useCallback(async () => {
    setSubmitting(true);
    setSubmitError("");
    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ track, concept, code }),
      });
      if (response.status === 401) throw new Error("Sign in to submit your answer.");
      if (response.status === 409) throw new Error("Pass the earlier steps first. This one builds on them.");
      if (response.status === 429) throw new Error("Slow down a little. Try again in a minute.");
      if (!response.ok) throw new Error("We could not grade that just now. Please try again.");
      const out = (await response.json()) as SubmitOutcome & { moment?: Parameters<typeof announce>[0] };
      setOutcome(out);
      announce(out.moment);
      router.refresh(); // pulls in the updated solved state and attempt history
    } catch (err) {
      setOutcome(null);
      setSubmitError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }, [track, concept, code, router]);

  const passed = results?.filter((r) => r.passed).length ?? 0;

  const [tab, setTab] = useState<"task" | "hints" | "editorial" | "attempts">("task");
  const failedAttempts = history.filter((h) => !isPassed(h.status)).length + runFails;
  const levels = hintLevelsOpen(failedAttempts);
  const lessonLinks = steps.filter((st) => st === "explainer" || st === "by_hand");
  const LESSON = { explainer: { label: "the explainer", path: "/explain" }, by_hand: { label: "the by-hand step", path: "/by-hand" } } as const;
  const diffFill = { easy: "f-mint", medium: "f-sun", hard: "f-peach" } as const;

  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden" style={{ background: "var(--bg)" }}>
      <header style={{ minHeight: 60, padding: "6px 12px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid var(--line)", background: "var(--panel)", flexWrap: "wrap" }}>
        <Link href={`/learn/${track}`} aria-label={`Back to ${trackTitle}`} className="btn btn-ghost btn-icon btn-sm">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
        </Link>
        <Logo size={26} />
        <nav aria-label="Breadcrumb" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, minWidth: 0 }}>
          <Link href="/learn" style={{ color: "var(--muted)", textDecoration: "none" }}>Roadmap</Link>
          <span className="muted">/</span>
          <Link href={`/learn/${track}`} style={{ color: "var(--muted)", textDecoration: "none" }}>{trackTitle}</Link>
          <span className="muted">/</span>
          <span style={{ fontWeight: 700 }} aria-current="page">{title}</span>
        </nav>
        <span style={{ display: "flex", gap: 2 }}>
          {prevHref ? <Link href={prevHref} aria-label="Previous concept" className="btn btn-ghost btn-icon btn-sm">‹</Link> : <span className="btn btn-ghost btn-icon btn-sm" aria-hidden="true" style={{ opacity: 0.3 }}>‹</span>}
          {nextHref ? <Link href={nextHref} aria-label="Next concept" className="btn btn-ghost btn-icon btn-sm">›</Link> : <span className="btn btn-ghost btn-icon btn-sm" aria-hidden="true" style={{ opacity: 0.3 }}>›</span>}
        </span>
        <span style={{ flex: 1 }} />
        <span className="m-hide" style={{ display: "contents" }}><HeaderSearch items={searchItems} askTutor /></span>
        <span style={{ flex: 1 }} />
        {steps.length > 1 && (
          <div className="hidden md:block">
            <StepTabs track={track} concept={concept} steps={steps} active="code" done={stepsDone} />
          </div>
        )}
        {xp !== null && (
          <span className="statpill" title="Experience points">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#ffd84d" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z" />
            </svg>
            {xp.toLocaleString("en")} XP
          </span>
        )}
        <TutorPanel track={track} concept={concept} step="code" signedIn={signedIn} searchBox />
        <button type="button" onClick={run} disabled={status !== "ready" || running} className="btn btn-secondary btn-sm">
          {running ? "Running…" : "Run"}
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={submitting || !signedIn}
          title={signedIn ? undefined : "Sign in to submit"}
          className="btn btn-go btn-sm"
        >
          {submitting ? "Grading…" : "Submit"}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" aria-expanded={padOpen} onClick={() => setPadOpen((o) => !o)}>Visualize</button>
        <Link href={`/discuss/${track}/${concept}`} className="btn btn-ghost btn-sm">Discuss ({discussCount})</Link>
        <ReportIssue track={track} concept={concept} step="code" signedIn={signedIn} getCode={() => code} />
        <ThemeToggle />
        {initials ? (
          <Link href="/dashboard" className="avatar" aria-label="Your dashboard" style={{ width: 36, height: 36 }}>
            {initials}
          </Link>
        ) : (
          <Link href="/sign-in" className="btn btn-primary btn-sm">Sign in</Link>
        )}
      </header>
      <OfflineBanner />
      <Scratchpad open={padOpen} onClose={() => setPadOpen(false)} results={results} trace={trace} track={track} concept={concept} />

      <div className="grid min-h-0 flex-1 gap-2 p-2 lg:grid-cols-2">
        <section aria-label="Problem" className="flex min-h-[320px] min-w-0 flex-col overflow-hidden" style={{ background: "var(--panel)", border: "1px solid var(--line)", borderRadius: 16 }}>
          <div role="tablist" aria-label="Problem panels" className="tabs" style={{ padding: "0 8px" }}>
            <button type="button" role="tab" aria-selected={tab === "task"} onClick={() => setTab("task")} className="tab">Task</button>
            <button type="button" role="tab" aria-selected={tab === "hints"} onClick={() => setTab("hints")} className="tab" data-testid="tab-hints">Hints</button>
            <button type="button" role="tab" aria-selected={tab === "editorial"} onClick={() => setTab("editorial")} className="tab" data-testid="tab-editorial">Editorial</button>
            {signedIn && (
              <button type="button" role="tab" aria-selected={tab === "attempts"} onClick={() => setTab("attempts")} className="tab" data-testid="tab-submissions">
                Submissions{history.length > 0 ? ` (${history.length})` : ""}
              </button>
            )}
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "22px 24px" }}>
            {tab === "task" ? (
              <article style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <span className="fill f-grape">{trackTitle}</span>
                  {difficulty && <span className={`fill ${diffFill[difficulty]}`}>{difficulty}</span>}
                </div>
                <h1 id="problem-title" style={{ margin: 0, fontSize: 24, lineHeight: "30px", display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                  {title}
                  {solved && <span className="fill f-mint">Solved ✓</span>}
                </h1>
                <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: "24px" }}>{summary}</p>
                <pre className="code box" style={{ margin: 0, padding: "14px 16px", fontSize: 13, lineHeight: "22px", whiteSpace: "pre-wrap" }}>{statement}</pre>
                {paper && <PaperCard paper={paper} />}
              </article>
            ) : tab === "hints" ? (
              <div data-testid="hints" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: "22px" }}>
                  Hints open up as you try. Run your code or Submit, and the next level unlocks if it does not pass yet. Level 1 is free. Levels 2 and 3 cost 2 XP each, once, and cost nothing after you have solved the problem. Nothing here shows the answer.
                </p>
                <section className="box" data-testid="hint-1" style={{ padding: "14px 16px" }}>
                  <h2 style={{ margin: 0, fontSize: 15 }}>Level 1 · Re-read the rules</h2>
                  {constraints.length > 0 ? (
                    <ul style={{ margin: "8px 0 0", paddingLeft: 20, fontSize: 14, lineHeight: "22px" }}>
                      {constraints.map((c) => <li key={c}>{c}</li>)}
                    </ul>
                  ) : (
                    <p style={{ margin: "8px 0 0", fontSize: 14 }}>Run the sample tests and compare the Expected and Got lines for the first one that fails.</p>
                  )}
                </section>
                {levels >= 2 && opened.has("code:2") ? (
                  <section className="box" data-testid="hint-2" style={{ padding: "14px 16px" }}>
                    <h2 style={{ margin: 0, fontSize: 15 }}>Level 2 · Mistakes the tests are built to catch</h2>
                    {pitfalls.length > 0 ? (
                      <ul style={{ margin: "8px 0 0", paddingLeft: 20, fontSize: 14, lineHeight: "22px" }}>
                        {pitfalls.map((p) => <li key={p}>{p}</li>)}
                      </ul>
                    ) : (
                      <p style={{ margin: "8px 0 0", fontSize: 14 }}>Check the edge cases first: empty or single-element input, and values at the limits.</p>
                    )}
                  </section>
                ) : levels >= 2 ? (
                  gate(2)
                ) : (
                  <p className="well muted" data-testid="hint-2-locked" style={{ margin: 0, padding: "12px 14px", fontSize: 14 }}>Level 2 opens after your first attempt that does not pass.</p>
                )}
                {levels >= 3 && opened.has("code:3") ? (
                  <section className="box" data-testid="hint-3" style={{ padding: "14px 16px" }}>
                    <h2 style={{ margin: 0, fontSize: 15 }}>Level 3 · Go back to the lesson</h2>
                    <p style={{ margin: "8px 0 0", fontSize: 14, lineHeight: "22px" }}>
                      Work one small case by hand, then make your code give the same number.
                      {lessonLinks.length > 0 && " Revisit "}
                      {lessonLinks.map((st, i) => (
                        <span key={st}>
                          {i > 0 && " or "}
                          <Link href={`/learn/${track}/${concept}${LESSON[st as "explainer" | "by_hand"].path}`}>{LESSON[st as "explainer" | "by_hand"].label}</Link>
                        </span>
                      ))}
                      {lessonLinks.length > 0 && "."}
                    </p>
                  </section>
                ) : levels >= 3 ? (
                  gate(3)
                ) : (
                  <p className="well muted" data-testid="hint-3-locked" style={{ margin: 0, padding: "12px 14px", fontSize: 14 }}>Level 3 opens after your second attempt that does not pass.</p>
                )}
              </div>
            ) : tab === "editorial" ? (
              <EditorialPanel key={editorial ? "open" : "locked"} track={track} concept={concept} signedIn={signedIn} initial={editorial} assistedActive={assistedActive} onHints={() => setTab("hints")} />
            ) : (
              <SubmissionsPanel history={history} onLoad={setCode} />
            )}
          </div>
        </section>

        <section aria-label="Code" className="flex min-h-[420px] min-w-0 flex-col overflow-hidden" style={{ background: "var(--panel)", border: "1px solid var(--line)", borderRadius: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px 8px 16px", borderBottom: "1px solid var(--line)" }}>
            <span id="code-label" className="mono" style={{ fontSize: 13 }}>
              solution.py <span className="muted">· Python with NumPy</span>
            </span>
            <button type="button" onClick={resetToStarter} className="btn btn-ghost btn-sm">Reset to starter</button>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 12 }}>
            <CodeEditor value={code} onChange={setCode} label="Python code" reveal={draftReady && openAt ? `def ${openAt}(` : undefined} />
            <p className="muted" style={{ margin: 0, fontSize: 12 }}>Tab indents. Press Esc, then Tab, to leave the editor. Your draft is saved in this browser.</p>
            {status === "loading" && (
              <div className="well" data-testid="python-loading" style={{ padding: "14px 16px", display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span aria-hidden="true" className="spin" style={{ width: 22, height: 22, borderRadius: 99, border: "3px solid var(--line)", borderTopColor: "var(--brand)", flex: "none", marginTop: 2 }} />
                <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <strong style={{ fontSize: 15 }}>Starting Python in your browser…</strong>
                  <span className="muted" style={{ fontSize: 13, lineHeight: "19px" }}>First time only. After this it’s cached, so the next exercise opens straight away, even on a slow connection. You can keep writing while it starts.</span>
                </span>
              </div>
            )}
            <p role="status" className="muted" style={{ margin: 0, fontSize: 13 }}>
              {status === "ready" && "Python is ready."}
              {status === "error" && `Python could not start in this browser, so Run is unavailable. You can still Submit. ${statusDetail}`}
            </p>

            {!signedIn && (
              <p className="well muted" style={{ margin: 0, padding: "12px 14px", fontSize: 14 }}>
                <Link href="/sign-in">Sign in</Link> or <Link href="/sign-up">create an account</Link> to submit your answer and keep your progress.
              </p>
            )}

            {submitError && <p role="alert" className="errtext" style={{ margin: 0 }}>{submitError}</p>}

            {outcome && (
              <div
                aria-live="polite"
                data-testid="submit-outcome"
                className="card pop"
                style={{
                  padding: 16,
                  background: outcome.status === "accepted" ? "var(--success-soft)" : "var(--danger-soft)",
                  borderColor: outcome.status === "accepted" ? "var(--success)" : "var(--danger)",
                  borderRadius: 16,
                }}
              >
                <h2 style={{ margin: 0, fontSize: 18 }}>
                  {outcome.status === "accepted" && outcome.attempt ? `${outcome.assisted ? "Passed with the editorial, on" : "Accepted on"} your ${ordinal(outcome.attempt)} try` : STATUS_TEXT[outcome.status]}
                </h2>
                {outcome.status === "accepted" && outcome.assisted && (
                  <p className="well" data-testid="assisted-outcome" style={{ margin: "8px 0 0", padding: "8px 12px", fontSize: 13 }}>
                    You opened the editorial first, so this pass is recorded as assisted and doesn’t count toward mastery, XP or your streak. Solve it fresh tomorrow to count it.
                  </p>
                )}
                {outcome.status === "accepted" && !outcome.assisted && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "8px 0 0" }}>
                    {outcome.moment && outcome.moment.to > outcome.moment.from && <span className="chip mono" style={{ fontSize: 12 }}>Mastery {outcome.moment.from}% → {outcome.moment.to}%</span>}
                    {outcome.moment && outcome.moment.xp > 0 && <span className="chip" style={{ fontSize: 12 }}>+{outcome.moment.xp} XP</span>}
                    {typeof outcome.faster === "number" && <span className="chip" style={{ fontSize: 12 }}>Faster than {outcome.faster}%</span>}
                    {outcome.moment?.streak && <span className="chip" style={{ fontSize: 12 }}>Streak {outcome.moment.streak} days</span>}
                  </div>
                )}
                <p style={{ margin: "2px 0 0", fontSize: 14 }}>
                  {outcome.passed} of {outcome.total} tests pass
                  {outcome.status === "accepted" && ` · ${outcome.runtime_ms} ms`}
                </p>
                <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 4, fontSize: 13 }}>
                  {outcome.results.map((r) => (
                    <li key={r.name} className="mono">
                      <span style={{ color: r.passed ? "var(--success)" : "var(--danger)" }}>{r.passed ? "Pass" : "Fail"}</span>: {r.name}
                      {!r.passed && r.message && <span style={{ fontFamily: "inherit" }}> — {r.message}</span>}
                    </li>
                  ))}
                </ul>
                {outcome.status === "accepted" && (hasQuiz && !quizDone ? (
                  <Link href={`/learn/${track}/${concept}/quiz`} className="btn btn-primary btn-sm" style={{ marginTop: 10 }}>Next: take the quiz</Link>
                ) : outcome.moment?.nextConcept ? (
                  <Link href={`/learn/${track}/${outcome.moment.nextConcept.id}`} className="btn btn-primary btn-sm" style={{ marginTop: 10 }}>Next: {outcome.moment.nextConcept.title}</Link>
                ) : nextHref ? (
                  <Link href={nextHref} className="btn btn-primary btn-sm" style={{ marginTop: 10 }}>Next concept</Link>
                ) : null)}
                <p className="muted" style={{ margin: "8px 0 0", fontSize: 12 }}>Some tests are hidden, so you cannot code to them.</p>
              </div>
            )}

            {error && <p role="alert" className="errtext" style={{ margin: 0 }}>{error}</p>}

            {results && (
              <div aria-live="polite">
                <h2 style={{ margin: 0, fontSize: 16 }}>{passed} of {results.length} sample tests pass</h2>
                <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
                  {results.map((result) => (
                    <li
                      key={result.name}
                      className="box"
                      style={{
                        padding: 12,
                        fontSize: 14,
                        background: result.passed ? "var(--success-soft)" : "var(--danger-soft)",
                        borderColor: result.passed ? "var(--success)" : "var(--danger)",
                      }}
                    >
                      <p className="mono" style={{ margin: 0, fontWeight: 700 }}>{result.passed ? "Pass" : "Fail"}: {result.name}</p>
                      {result.message && <p style={{ margin: "4px 0 0" }}>{result.message}</p>}
                      {(result.expected || result.actual) && (
                        <dl className="mono" style={{ margin: "4px 0 0", display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 12, fontSize: 12 }}>
                          {result.expected && (<><dt>Expected</dt><dd style={{ margin: 0 }}>{result.expected}</dd></>)}
                          {result.actual && (<><dt>Got</dt><dd style={{ margin: 0 }}>{result.actual}</dd></>)}
                        </dl>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
