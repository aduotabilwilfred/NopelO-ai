import "server-only";
import { spawn } from "node:child_process";
import path from "node:path";
import { z } from "zod";

const publicResultSchema = z.object({
  name: z.string(),
  passed: z.boolean(),
  check_type: z.string(),
  message: z.string().nullable(),
});

const gradeSchema = z.object({
  status: z.enum([
    "accepted",
    "wrong_answer",
    "runtime_error",
    "time_limit_exceeded",
    "memory_limit_exceeded",
    "rejected",
  ]),
  results: z.array(publicResultSchema),
  runtime_ms: z.number().int().nonnegative(),
});

export type GradeResult = z.infer<typeof gradeSchema>;

export class GraderUnavailableError extends Error {}

/**
 * Grade learner code. Learner code NEVER runs inside the web server process.
 *  - Production: GRADER_URL + GRADER_TOKEN point at the sandboxed grader (Modal).
 *  - Development only: a local Python subprocess (services/grader/grade.py), no network isolation.
 */
export async function gradeSubmission(solutionCode: string, testsSource: string): Promise<GradeResult> {
  const url = process.env.GRADER_URL;
  if (url) return remoteGrade(url, solutionCode, testsSource);
  if (process.env.NODE_ENV !== "production") return localGrade(solutionCode, testsSource);
  throw new GraderUnavailableError("GRADER_URL is not set");
}

async function remoteGrade(url: string, solutionCode: string, testsSource: string): Promise<GradeResult> {
  const token = process.env.GRADER_TOKEN;
  if (!token) throw new GraderUnavailableError("GRADER_TOKEN is not set");
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ solution_code: solutionCode, tests_source: testsSource }),
      signal: AbortSignal.timeout(25_000),
    });
  } catch {
    throw new GraderUnavailableError("grader did not respond");
  }
  if (!response.ok) throw new GraderUnavailableError(`grader returned ${response.status}`);
  return gradeSchema.parse(await response.json());
}

function localGrade(solutionCode: string, testsSource: string): Promise<GradeResult> {
  const repoRoot = path.resolve(process.cwd(), "../..");
  return new Promise((resolve, reject) => {
    const child = spawn("uv", ["run", "--quiet", "python", "services/grader/grade.py"], {
      cwd: repoRoot,
      stdio: ["pipe", "pipe", "ignore"],
    });
    let out = "";
    child.stdout.on("data", (chunk) => (out += chunk));
    child.on("error", () => reject(new GraderUnavailableError("could not start the local grader (is `uv` installed?)")));
    child.on("close", () => {
      try {
        resolve(gradeSchema.parse(JSON.parse(out.trim().split("\n").at(-1) ?? "")));
      } catch {
        reject(new GraderUnavailableError("local grader returned no result"));
      }
    });
    child.stdin.end(JSON.stringify({ solution_code: solutionCode, tests_source: testsSource }));
  });
}
