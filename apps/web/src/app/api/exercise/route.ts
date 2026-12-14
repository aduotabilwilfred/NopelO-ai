import { and, eq, gt, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { cellExplanation, slugSchema } from "@nopelo/content-schema";
import { isLocked } from "@/lib/gate";
import { auth } from "@/auth";
import { getDb } from "@/db";
import { exerciseAttempts } from "@/db/schema";
import { loadByHand, loadDerivation, loadExplainer, loadQuiz, loadShapes } from "@/lib/content";
import { momentSince, takeSnapshot } from "@/lib/moments";
import { gradeDerivation, hintFor } from "@/lib/derivationGrade";
import { recordHintUse } from "@/lib/hints";
import { byHandExplanations, gradeByHand, gradeShapes, isCorrect } from "@/lib/exerciseGrading";

/**
 * Grades by-hand grids and quiz answers on the server, so the answers never reach the browser.
 * Signed-out visitors can try exercises: they get the same answers back, but nothing is recorded.
 *  - explainer: marks the "See it" step as seen.
 *  - by_hand: checking is free and repeatable; a fully correct grid is recorded once per check that solves it.
 *  - shape: grades each step's dimensions; the explanation for a wrong step is sent back only after it is checked.
 *  - quiz "check": right or wrong for one question, with its explanation. Nothing is recorded.
 *  - quiz "finish": grades every answer again and records the score.
 */
const base = { track: slugSchema, concept: slugSchema };
const answerText = z.string().max(40);
const bodySchema = z.union([
  z.object({ ...base, kind: z.literal("shape"), answers: z.record(z.string().max(8), answerText).refine((a) => Object.keys(a).length <= 40) }),
  z.object({ ...base, kind: z.literal("explainer") }),
  z.object({ ...base, kind: z.literal("derivation"), action: z.literal("check"), answers: z.record(z.string().max(3), z.string().max(200)).refine((a) => Object.keys(a).length <= 12) }),
  z.object({ ...base, kind: z.literal("derivation"), action: z.literal("hint"), line: z.number().int().min(0).max(30), n: z.number().int().min(0).max(2) }),
  z.object({ ...base, kind: z.literal("by_hand"), answers: z.record(z.string().max(12), answerText).refine((a) => Object.keys(a).length <= 64), assisted: z.boolean().optional() }),
  z.object({ ...base, kind: z.literal("by_hand_reveal"), cell: z.string().regex(/^\d{1,2}:\d{1,2}:\d{1,2}$/) }),
  z.object({ ...base, kind: z.literal("quiz"), action: z.literal("check"), question: z.number().int().min(0).max(11), answer: z.union([z.number().int().min(0).max(50), answerText]) }),
  z.object({ ...base, kind: z.literal("quiz"), action: z.literal("finish"), answers: z.array(z.union([z.number().int().min(0).max(50), answerText, z.null()])).min(1).max(12) }),
]);

const MAX_PER_MINUTE = 60;

export async function POST(request: Request) {
  const session = await auth();
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const body = parsed.data;
  const userId = session?.user.id ?? null;
  // Pro tracks: the explainer is free, every other step needs Pro.
  if (body.kind !== "explainer" && (await isLocked(body.track, userId))) return NextResponse.json({ error: "pro_required" }, { status: 402 });

  if (userId) {
    const [{ recent }] = await getDb()
      .select({ recent: sql<number>`count(*)::int` })
      .from(exerciseAttempts)
      .where(and(eq(exerciseAttempts.userId, userId), gt(exerciseAttempts.createdAt, new Date(Date.now() - 60_000))));
    if (recent >= MAX_PER_MINUTE) return NextResponse.json({ error: "too_many_attempts" }, { status: 429 });
  }
  const recordsSomething = (body.kind !== "quiz" && body.kind !== "by_hand_reveal" && !(body.kind === "derivation" && body.action === "hint")) || (body.kind === "quiz" && body.action === "finish");
  const before = userId && recordsSomething ? await takeSnapshot(userId) : null;
  const moment = async () => (userId && before ? await momentSince(userId, before, body.track, body.concept) : null);
  const record = async (kind: "explainer" | "derivation" | "by_hand" | "shape" | "quiz", score: number, total: number) => {
    if (userId) await getDb().insert(exerciseAttempts).values({ userId, track: body.track, concept: body.concept, kind, score, total });
  };

  if (body.kind === "explainer") {
    if (!(await loadExplainer(body.track, body.concept))) return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (userId) {
      // Seeing it once is enough: do not pile up a row each time the page is opened.
      const [{ seen }] = await getDb()
        .select({ seen: sql<number>`count(*)::int` })
        .from(exerciseAttempts)
        .where(and(eq(exerciseAttempts.userId, userId), eq(exerciseAttempts.track, body.track), eq(exerciseAttempts.concept, body.concept), eq(exerciseAttempts.kind, "explainer")));
      if (seen === 0) await record("explainer", 1, 1);
    }
    return NextResponse.json({ ok: true, moment: await moment() });
  }

  if (body.kind === "shape") {
    const spec = await loadShapes(body.track, body.concept);
    if (!spec) return NextResponse.json({ error: "not_found" }, { status: 404 });
    const verdict = gradeShapes(spec, body.answers);
    if (verdict.solved) await record("shape", verdict.correct, verdict.total);
    return NextResponse.json({ ...verdict, moment: verdict.solved ? await moment() : null });
  }

  if (body.kind === "derivation") {
    const spec = await loadDerivation(body.track, body.concept);
    if (!spec) return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (body.action === "hint") {
      const hint = hintFor(spec, body.line, body.n);
      if (!hint) return NextResponse.json({ error: "not_found" }, { status: 404 });
      const use = userId ? await recordHintUse(userId, body.track, body.concept, `derivation:${body.line}:${body.n}`) : null;
      return NextResponse.json({ hint, charged: use?.charged ?? 0 });
    }
    const verdict = gradeDerivation(spec, body.answers);
    if (verdict.solved) await record("derivation", verdict.correct, verdict.total);
    return NextResponse.json({ ...verdict, moment: verdict.solved ? await moment() : null });
  }

  if (body.kind === "by_hand_reveal") {
    const spec = await loadByHand(body.track, body.concept);
    const [g, r, c] = body.cell.split(":").map(Number);
    const value = spec?.grids[g]?.blank ? spec.grids[g].rows[r]?.[c] : undefined;
    if (value === undefined) return NextResponse.json({ error: "not_found" }, { status: 404 });
    const explain = cellExplanation(spec!.grids[g], r, c);
    return NextResponse.json({ value, ...(explain ? { explain } : {}) });
  }

  if (body.kind === "by_hand") {
    const spec = await loadByHand(body.track, body.concept);
    if (!spec) return NextResponse.json({ error: "not_found" }, { status: 404 });
    const verdict = gradeByHand(spec, body.answers);
    // A grid finished with revealed cells is practice, not proof: it does not count toward mastery.
    const counts = verdict.solved && !body.assisted;
    if (counts) await record("by_hand", verdict.correct, verdict.total);
    return NextResponse.json({ ...verdict, ...(verdict.solved ? { explanations: byHandExplanations(spec) } : {}), assisted: Boolean(body.assisted), moment: counts ? await moment() : null });
  }

  const quiz = await loadQuiz(body.track, body.concept);
  if (!quiz) return NextResponse.json({ error: "not_found" }, { status: 404 });

  if (body.action === "check") {
    const q = quiz.questions[body.question];
    if (!q) return NextResponse.json({ error: "not_found" }, { status: 404 });
    const correct = isCorrect(q, body.answer);
    return NextResponse.json({ correct, explanation: correct ? q.explain_right : q.explain_wrong });
  }

  const results = quiz.questions.map((q, i) => {
    const given = body.answers[i];
    return given !== null && given !== undefined && isCorrect(q, given);
  });
  const score = results.filter(Boolean).length;
  await record("quiz", score, quiz.questions.length);
  return NextResponse.json({ results, score, total: quiz.questions.length, moment: await moment() });
}
