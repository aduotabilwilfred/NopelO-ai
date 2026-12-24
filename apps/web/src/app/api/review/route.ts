import { NextResponse } from "next/server";
import { z } from "zod";
import { slugSchema } from "@nopelo/content-schema";
import { auth } from "@/auth";
import { loadQuiz } from "@/lib/content";
import { isCorrect } from "@/lib/exerciseGrading";
import { recordReview, reviewCandidates } from "@/lib/review";

const body = z.object({
  track: slugSchema,
  concept: slugSchema,
  question: z.number().int().min(0).max(11),
  answer: z.union([z.number().int().min(0).max(50), z.string().max(40)]),
});

/** Grades one review answer on the server and moves the concept's schedule. Only a due concept the learner has solved can be answered. */
export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const { track, concept, question, answer } = parsed.data;
  const now = new Date();
  const candidate = (await reviewCandidates(session.user.id)).find((c) => c.track === track && c.concept === concept);
  if (!candidate || candidate.dueAt > now) return NextResponse.json({ error: "not_due" }, { status: 409 });
  const quiz = await loadQuiz(track, concept);
  const q = quiz?.questions[question];
  if (!quiz || !q) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const correct = isCorrect(q, answer);
  const update = await recordReview(session.user.id, track, concept, correct, now);
  return NextResponse.json({ correct, explanation: correct ? q.explain_right : q.explain_wrong, step: update.step, nextDue: update.nextDue.toISOString() });
}
