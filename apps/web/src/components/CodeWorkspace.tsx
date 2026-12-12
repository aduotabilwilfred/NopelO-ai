"use client";

import type { TestResult } from "@nopelo/content-schema";
import { useCallback, useEffect, useRef, useState } from "react";
import { PythonRunner, type RunnerStatus } from "@/lib/pythonRunner";

type Props = {
  title: string;
  summary: string;
  statement: string;
  starter: string;
  sampleTests: string;
};

export function CodeWorkspace({ title, summary, statement, starter, sampleTests }: Props) {
  const [code, setCode] = useState(starter);
  const [status, setStatus] = useState<RunnerStatus>("loading");
  const [statusDetail, setStatusDetail] = useState("");
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [error, setError] = useState("");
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

  const passed = results?.filter((r) => r.passed).length ?? 0;

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-2">
      <section aria-labelledby="problem-title" className="min-w-0">
        <h1 id="problem-title" className="text-3xl font-extrabold tracking-tight">
          {title}
        </h1>
        <p className="mt-2 text-muted">{summary}</p>
        <pre className="mt-6 whitespace-pre-wrap rounded-xl border border-line bg-panel p-4 font-mono text-sm leading-relaxed">
          {statement}
        </pre>
      </section>

      <section aria-label="Code" className="min-w-0">
        <label htmlFor="code" className="text-sm font-medium text-muted">
          Python with NumPy
        </label>
        <textarea
          id="code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          spellCheck={false}
          rows={14}
          className="mt-2 w-full rounded-xl border-2 border-outline bg-editor p-4 font-mono text-sm leading-relaxed text-ink"
        />
        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={run}
            disabled={status !== "ready" || running}
            className="rounded-xl border-2 border-outline bg-brand px-5 py-2 font-bold text-on shadow-hard disabled:opacity-50"
          >
            {running ? "Running…" : "Run"}
          </button>
          <p role="status" className="text-sm text-muted">
            {status === "loading" && "Starting Python in your browser…"}
            {status === "ready" && "Python is ready."}
            {status === "error" && `Python could not start. ${statusDetail}`}
          </p>
        </div>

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
      </section>
    </main>
  );
}
