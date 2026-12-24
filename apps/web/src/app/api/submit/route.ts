import { and, eq, gt, ne, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { slugSchema } from "@nopelo/content-schema";
import { auth } from "@/auth";
import { getDb } from "@/db";
import { submissions } from "@/db/schema";
import { GraderUnavailableError, gradeSubmission } from "@/lib/grader";
import { isLocked } from "@/lib/gate";
import { blockedBy } from "@/lib/capstone";
import { fasterThan } from "@/lib/rank";
import { momentSince, takeSnapshot } from "@/lib/moments";
import { loadGradingTests } from "@/lib/gradingContent";
import { getPeek } from "@/lib/editorial";
import { inAssistedWindow } from "@/lib/assisted";

const bodySchema = z.object({
  track: slugSchema,
  concept: slugSchema,
  code: z.string().min(1).max(40_000),
});

const MAX_SUBMISSIONS_PER_MINUTE = 10;

export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "sign_in_required" }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const { track, concept, code } = parsed.data;
  if (await isLocked(track, session.user.id)) return NextResponse.json({ error: "pro_required" }, { status: 402 });
  if (await blockedBy(session.user.id, track, concept)) return NextResponse.json({ error: "earlier_step_first" }, { status: 409 });

  const db = getDb();
  const [{ recent }] = await db
    .select({ recent: sql<number>`count(*)::int` })
    .from(submissions)
    .where(and(eq(submissions.userId, session.user.id), gt(submissions.createdAt, new Date(Date.now() - 60_000))));
  if (recent >= MAX_SUBMISSIONS_PER_MINUTE) {
    return NextResponse.json({ error: "too_many_submissions" }, { status: 429 });
  }

  const tests = await loadGradingTests(track, concept);
  if (!tests) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const before = await takeSnapshot(session.user.id);
  let graded;
  try {
    graded = await gradeSubmission(code, tests);
  } catch (error) {
    if (error instanceof GraderUnavailableError) {
      console.error("grader unavailable:", error.message);
      return NextResponse.json({ error: "grader_unavailable" }, { status: 503 });
    }
    throw error;
  }

  const passed = graded.results.filter((r) => r.passed).length;
  // Opening the editorial early means a pass in the next 24 hours is recorded but does not count toward progress.
  const peek = graded.status === "accepted" ? await getPeek(session.user.id, track, concept) : null;
  const assisted = peek !== null && inAssistedWindow(peek, new Date());
  const [row] = await db
    .insert(submissions)
    .values({
      userId: session.user.id,
      track,
      concept,
      code,
      status: assisted ? "accepted_assisted" : graded.status,
      passed,
      total: graded.results.length,
      runtimeMs: graded.runtime_ms,
    })
    .returning({ id: submissions.id });

  const moment = await momentSince(session.user.id, before, track, concept);
  const [{ attempt }] = await db
    .select({ attempt: sql<number>`count(*)::int` })
    .from(submissions)
    .where(and(eq(submissions.userId, session.user.id), eq(submissions.track, track), eq(submissions.concept, concept)));
  let faster: number | null = null;
  if (graded.status === "accepted" && !assisted) {
    const peers = await db
      .select({ best: sql<number>`min(${submissions.runtimeMs})::int` })
      .from(submissions)
      .where(and(eq(submissions.track, track), eq(submissions.concept, concept), eq(submissions.status, "accepted"), ne(submissions.userId, session.user.id)))
      .groupBy(submissions.userId);
    faster = fasterThan(graded.runtime_ms, peers.map((p) => p.best));
  }
  return NextResponse.json({ id: row.id, ...graded, passed, total: graded.results.length, moment, attempt, faster, assisted });
}
