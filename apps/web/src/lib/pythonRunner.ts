import type { TestResult } from "@nopelo/content-schema";

export type RunnerStatus = "loading" | "ready" | "error";

type Pending = {
  resolve: (results: TestResult[]) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
};

const RUN_TIMEOUT_MS = 8000;

/**
 * Runs Python in a Web Worker (Pyodide). One worker per page; if a run times out
 * (an infinite loop, say) the worker is thrown away and a new one starts loading.
 */
export class PythonRunner {
  private worker: Worker | null = null;
  private pending = new Map<number, Pending>();
  private nextId = 1;
  private status: RunnerStatus = "loading";
  private loadError = "";

  constructor(private onStatus: (status: RunnerStatus, error?: string) => void) {
    this.start();
  }

  private start() {
    this.status = "loading";
    this.onStatus("loading");
    const worker = new Worker("/runner/worker.js");
    this.worker = worker;

    worker.onmessage = (event: MessageEvent) => {
      const data = event.data;
      if (data.type === "ready") {
        this.status = "ready";
        this.onStatus("ready");
      } else if (data.type === "load-error") {
        this.status = "error";
        this.loadError = data.error;
        this.onStatus("error", data.error);
        this.failAll(new Error(`Python could not start: ${data.error}`));
      } else if (data.type === "result") {
        const entry = this.pending.get(data.id);
        if (!entry) return;
        clearTimeout(entry.timer);
        this.pending.delete(data.id);
        if (data.ok) entry.resolve(data.results as TestResult[]);
        else entry.reject(new Error(data.error));
      }
    };
    worker.onerror = (event) => {
      this.status = "error";
      this.loadError = event.message;
      this.onStatus("error", event.message);
      this.failAll(new Error(`Python worker failed: ${event.message}`));
    };
  }

  private failAll(error: Error) {
    for (const entry of this.pending.values()) {
      clearTimeout(entry.timer);
      entry.reject(error);
    }
    this.pending.clear();
  }

  run(code: string, tests: string): Promise<TestResult[]> {
    if (!this.worker || this.status === "error") {
      return Promise.reject(new Error(this.loadError || "Python is not available"));
    }
    const id = this.nextId++;
    const worker = this.worker;
    return new Promise<TestResult[]>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        worker.terminate();
        this.failAll(new Error("Run was cancelled"));
        this.start();
        reject(new Error(`Your code took longer than ${RUN_TIMEOUT_MS / 1000} seconds and was stopped.`));
      }, RUN_TIMEOUT_MS);
      this.pending.set(id, { resolve, reject, timer });
      worker.postMessage({ id, code, tests });
    });
  }

  dispose() {
    this.failAll(new Error("Runner closed"));
    this.worker?.terminate();
    this.worker = null;
  }
}
