import { and, eq, ne, sql } from "drizzle-orm";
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
import { recordSubmission, submittingTooFast } from "@/lib/submissions";

const bodySchema = z.object({
  track: slugSchema,
  concept: slugSchema,
  code: z.string().min(1).max(40_000),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "sign_in_required" }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const { track, concept, code } = parsed.data;
  if (await isLocked(track, session.user.id)) return NextResponse.json({ error: "pro_required" }, { status: 402 });
  if (await blockedBy(session.user.id, track, concept)) return NextResponse.json({ error: "earlier_step_first" }, { status: 409 });

  const db = getDb();
  if (await submittingTooFast(session.user.id)) {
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

  const { id, passed, assisted } = await recordSubmission(session.user.id, track, concept, code, graded);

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
  return NextResponse.json({ id, ...graded, passed, total: graded.results.length, moment, attempt, faster, assisted });
}
