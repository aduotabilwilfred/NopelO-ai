"use client";

import type { TestResult } from "@nopelo/content-schema";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { CodeEditor } from "@/components/CodeEditor";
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

export type PastAttempt = { id: string; status: string; passed: number; total: number; code: string; createdAt: string };

const draftKey = (track: string, concept: string) => `nopelo-draft:${track}/${concept}`;
const formatWhen = (iso: string) => `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;

type Props = {
  track: string;
  concept: string;
  signedIn: boolean;
  solved: boolean;
  history: PastAttempt[];
  title: string;
  summary: string;
  statement: string;
  starter: string;
  sampleTests: string;
};

export function CodeWorkspace({ track, concept, signedIn, solved, history, title, summary, statement, starter, sampleTests }: Props) {
  const router = useRouter();
  const [code, setCode] = useState(starter);
  const [status, setStatus] = useState<RunnerStatus>("loading");
  const [statusDetail, setStatusDetail] = useState("");
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<SubmitOutcome | null>(null);
  const [submitError, setSubmitError] = useState("");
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
        localStorage.setItem(draftKey(track, concept), code);
      } catch {
        /* ignore */
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [code, draftReady, track, concept]);

  const resetToStarter = useCallback(() => {
    if (code !== starter && !window.confirm("Replace your code with the starter code?")) return;
    setCode(starter);
  }, [code, starter]);

  const run = useCallback(async () => {
    if (!runner.current) return;
    setRunning(true);
    setError("");
    try {
      setResults(await runner.current.run(code, sampleTests));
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
      if (response.status === 429) throw new Error("Slow down a little. Try again in a minute.");
      if (!response.ok) throw new Error("We could not grade that just now. Please try again.");
      setOutcome((await response.json()) as SubmitOutcome);
      router.refresh(); // pulls in the updated solved state and attempt history
    } catch (err) {
      setOutcome(null);
      setSubmitError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }, [track, concept, code, router]);

  const passed = results?.filter((r) => r.passed).length ?? 0;

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-2">
      <section aria-labelledby="problem-title" className="min-w-0">
        <h1 id="problem-title" className="flex flex-wrap items-center gap-3 text-3xl font-extrabold tracking-tight">
          {title}
          {solved && (
            <span className="rounded-full bg-success-soft px-3 py-1 text-sm font-bold text-success">Solved ✓</span>
          )}
        </h1>
        <p className="mt-2 text-muted">{summary}</p>
        <pre className="mt-6 whitespace-pre-wrap rounded-xl border border-line bg-panel p-4 font-mono text-sm leading-relaxed">
          {statement}
        </pre>
      </section>

      <section aria-label="Code" className="min-w-0">
        <div className="flex items-center justify-between">
          <span id="code-label" className="text-sm font-medium text-muted">
            Python with NumPy
          </span>
          <button type="button" onClick={resetToStarter} className="text-sm font-bold text-muted underline">
            Reset to starter
          </button>
        </div>
        <CodeEditor value={code} onChange={setCode} label="Python code" />
        <p className="mt-1 text-xs text-muted">Tab indents. Press Esc, then Tab, to leave the editor. Your draft is saved in this browser.</p>
        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={run}
            disabled={status !== "ready" || running}
            className="rounded-xl border-2 border-outline bg-brand px-5 py-2 font-bold text-on shadow-hard disabled:opacity-50"
          >
            {running ? "Running…" : "Run"}
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={submitting || !signedIn}
            title={signedIn ? undefined : "Sign in to submit"}
            className="rounded-xl border-2 border-outline bg-accent px-5 py-2 font-bold text-on shadow-hard disabled:opacity-50"
          >
            {submitting ? "Grading…" : "Submit"}
          </button>
          <p role="status" className="text-sm text-muted">
            {status === "loading" && "Starting Python in your browser…"}
            {status === "ready" && "Python is ready."}
            {status === "error" && `Python could not start. ${statusDetail}`}
          </p>
        </div>

        {!signedIn && (
          <p className="mt-3 text-sm text-muted">
            <Link href="/sign-in">Sign in</Link> or <Link href="/sign-up">create an account</Link> to submit your
            answer and keep your progress.
          </p>
        )}

        {submitError && (
          <p role="alert" className="mt-4 rounded-xl border border-danger bg-danger-soft p-3 text-sm">
            {submitError}
          </p>
        )}

        {outcome && (
          <div
            aria-live="polite"
            data-testid="submit-outcome"
            className={`mt-4 rounded-xl border-2 p-4 ${
              outcome.status === "accepted" ? "border-success bg-success-soft" : "border-danger bg-danger-soft"
            }`}
          >
            <h2 className="text-lg font-extrabold">{STATUS_TEXT[outcome.status]}</h2>
            <p className="text-sm">
              {outcome.passed} of {outcome.total} tests pass
              {outcome.status === "accepted" && ` · ${outcome.runtime_ms} ms`}
            </p>
            <ul className="mt-2 space-y-1 text-sm">
              {outcome.results.map((r) => (
                <li key={r.name} className="font-mono">
                  {r.passed ? "Pass" : "Fail"}: {r.name}
                  {!r.passed && r.message && <span className="font-sans"> — {r.message}</span>}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">Some tests are hidden, so you cannot code to them.</p>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-4 rounded-xl border border-danger bg-danger-soft p-3 text-sm">
            {error}
          </p>
        )}

        {results && (
          <div className="mt-4" aria-live="polite">
            <h2 className="font-bold">
              {passed} of {results.length} sample tests pass
            </h2>
            <ul className="mt-2 space-y-2">
              {results.map((result) => (
                <li
                  key={result.name}
                  className={`rounded-xl border p-3 text-sm ${
                    result.passed ? "border-success bg-success-soft" : "border-danger bg-danger-soft"
                  }`}
                >
                  <p className="font-mono font-bold">
                    {result.passed ? "Pass" : "Fail"}: {result.name}
                  </p>
                  {result.message && <p className="mt-1">{result.message}</p>}
                  {(result.expected || result.actual) && (
                    <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 font-mono text-xs">
                      {result.expected && (
                        <>
                          <dt>Expected</dt>
                          <dd>{result.expected}</dd>
                        </>
                      )}
                      {result.actual && (
                        <>
                          <dt>Got</dt>
                          <dd>{result.actual}</dd>
                        </>
                      )}
                    </dl>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {signedIn && history.length > 0 && (
          <details className="mt-6 rounded-xl border border-line bg-panel p-4">
            <summary className="cursor-pointer font-bold">Your earlier attempts ({history.length})</summary>
            <ul className="mt-3 space-y-2 text-sm">
              {history.map((attempt) => (
                <li key={attempt.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <span className={attempt.status === "accepted" ? "font-bold text-success" : "font-bold"}>
                      {STATUS_TEXT[attempt.status as SubmitStatus] ?? attempt.status}
                    </span>{" "}
                    <span className="text-muted">
                      · {attempt.passed}/{attempt.total} · {formatWhen(attempt.createdAt)}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setCode(attempt.code)}
                    className="rounded-lg border border-outline px-2 py-1 text-xs font-bold"
                  >
                    Load this code
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>
    </main>
  );
}
