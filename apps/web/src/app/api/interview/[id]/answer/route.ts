import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { loadQuiz } from "@/lib/content";
import { isCorrect } from "@/lib/exerciseGrading";
import { GraderUnavailableError, gradeSubmission } from "@/lib/grader";
import { loadGradingTests } from "@/lib/gradingContent";
import { finishInterview, getInterview, saveAnswer, type NewAnswer } from "@/lib/interview";
import { momentSince, takeSnapshot } from "@/lib/moments";
import { recordSubmission, submittingTooFast } from "@/lib/submissions";

const body = z.object({
  position: z.number().int().min(0).max(20),
  /** An option or line number, typed text, or code. Null skips the item. */
  answer: z.union([z.number().int().min(0).max(50), z.string().min(1).max(40_000), z.null()]),
});

/** Takes one final answer. The reply never says whether it was right: that waits for the report. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "sign_in_required" }, { status: 401 });
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const { position, answer } = parsed.data;
  const userId = session.user.id;
  const { id } = await params;
  const found = await getInterview(userId, id);
  if (!found) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const { row, answers } = found;
  // Items are answered in order and once each.
  if (row.status !== "open" || position !== answers.length || position >= row.items.length) return NextResponse.json({ error: "not_current" }, { status: 409 });
  const item = row.items[position];

  let saved: NewAnswer;
  if (answer === null) saved = { answer: null, correct: false };
  else if (item.kind === "question") {
    const q = (await loadQuiz(item.track, item.concept))?.questions[item.question];
    saved = { answer: String(answer).slice(0, 40), correct: q ? isCorrect(q, answer) : false };
  } else {
    if (typeof answer !== "string") return NextResponse.json({ error: "invalid_request" }, { status: 400 });
    if (await submittingTooFast(userId)) return NextResponse.json({ error: "too_many_submissions" }, { status: 429 });
    const tests = await loadGradingTests(item.track, item.concept);
    if (!tests) return NextResponse.json({ error: "not_found" }, { status: 404 });
    let graded;
    try {
      graded = await gradeSubmission(answer, tests);
    } catch (error) {
      if (!(error instanceof GraderUnavailableError)) throw error;
      console.error("grader unavailable:", error.message);
      return NextResponse.json({ error: "grader_unavailable" }, { status: 503 });
    }
    saved = {
      answer,
      correct: graded.status === "accepted",
      passed: graded.results.filter((r) => r.passed).length,
      total: graded.results.length,
      failed: graded.results.length > 0 ? graded.results.filter((r) => !r.passed).map((r) => ({ name: r.name, message: r.message })) : [{ name: graded.status, message: null }],
    };
    if (!(await saveAnswer(id, position, saved))) return NextResponse.json({ error: "not_current" }, { status: 409 });
    // Real work, so it counts like any other submission: progress, streak, and the certificate if it completes a track.
    const before = await takeSnapshot(userId);
    await recordSubmission(userId, item.track, item.concept, answer, graded);
    await momentSince(userId, before, item.track, item.concept);
  }
  if (item.kind === "question" || answer === null) {
    if (!(await saveAnswer(id, position, saved))) return NextResponse.json({ error: "not_current" }, { status: 409 });
  }
  const done = position + 1 >= row.items.length;
  if (done) await finishInterview(userId, id);
  return NextResponse.json({ done });
}
