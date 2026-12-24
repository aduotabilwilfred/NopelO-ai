import "server-only";
import { and, eq, gt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { submissions } from "@/db/schema";
import { inAssistedWindow } from "./assisted";
import { getPeek } from "./editorial";
import type { GradeResult } from "./grader";

const MAX_SUBMISSIONS_PER_MINUTE = 10;

export async function submittingTooFast(userId: string): Promise<boolean> {
  const [{ recent }] = await getDb()
    .select({ recent: sql<number>`count(*)::int` })
    .from(submissions)
    .where(and(eq(submissions.userId, userId), gt(submissions.createdAt, new Date(Date.now() - 60_000))));
  return recent >= MAX_SUBMISSIONS_PER_MINUTE;
}

/** Stores a graded submission. Opening the editorial early means a pass in the next 24 hours is recorded but does not count toward progress. */
export async function recordSubmission(userId: string, track: string, concept: string, code: string, graded: GradeResult): Promise<{ id: string; passed: number; assisted: boolean }> {
  const passed = graded.results.filter((r) => r.passed).length;
  const peek = graded.status === "accepted" ? await getPeek(userId, track, concept) : null;
  const assisted = peek !== null && inAssistedWindow(peek, new Date());
  const [row] = await getDb()
    .insert(submissions)
    .values({ userId, track, concept, code, status: assisted ? "accepted_assisted" : graded.status, passed, total: graded.results.length, runtimeMs: graded.runtime_ms })
    .returning({ id: submissions.id });
  return { id: row.id, passed, assisted };
}
