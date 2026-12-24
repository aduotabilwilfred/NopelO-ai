import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { reviewState, submissions } from "@/db/schema";
import { getAccess } from "./billing";
import { isProTrackOrder } from "./plans";
import { loadCatalog, loadQuiz } from "./content";
import { publicQuiz, type PublicQuestion } from "./exercisePublic";
import { applyAnswer, dayKey, dueCount, firstDue, pickQuestion, selectDue, type ReviewCandidate } from "./reviewMath";

export type ReviewItem = { track: string; trackTitle: string; concept: string; conceptTitle: string; question: number; prompt: PublicQuestion };

/** Every solved concept that can be reviewed now, with when it is due. Pro tracks are left out when Pro has lapsed. */
export async function reviewCandidates(userId: string): Promise<(ReviewCandidate & { step: number })[]> {
  const db = getDb();
  const [catalog, access, solved, states] = await Promise.all([
    loadCatalog(),
    getAccess(userId),
    db
      .select({ track: submissions.track, concept: submissions.concept, first: sql<Date>`min(${submissions.createdAt})` })
      .from(submissions)
      .where(and(eq(submissions.userId, userId), eq(submissions.status, "accepted")))
      .groupBy(submissions.track, submissions.concept),
    db.select().from(reviewState).where(eq(reviewState.userId, userId)),
  ]);
  const stateOf = new Map(states.map((s) => [`${s.track}/${s.concept}`, s]));
  const hasQuiz = new Set<string>();
  const open = new Set<string>();
  for (const t of catalog) {
    const locked = isProTrackOrder(t.order) && !access.pro;
    for (const m of t.modules) for (const c of m.concepts) {
      if (locked) continue;
      open.add(`${t.id}/${c.id}`);
      if (c.steps.includes("quiz")) hasQuiz.add(`${t.id}/${c.id}`);
    }
  }
  const out: (ReviewCandidate & { step: number })[] = [];
  for (const s of solved) {
    const key = `${s.track}/${s.concept}`;
    if (!open.has(key) || !hasQuiz.has(key)) continue;
    const st = stateOf.get(key);
    out.push({ track: s.track, concept: s.concept, dueAt: st ? st.nextDue : firstDue(new Date(s.first)), step: st?.step ?? 0 });
  }
  return out;
}

/** How many concepts are due for review right now. */
export async function reviewDueCount(userId: string, now = new Date()): Promise<number> {
  return dueCount(await reviewCandidates(userId), now);
}

/** The questions for today's review session, answers left out. */
export async function loadReviewSession(userId: string, now = new Date()): Promise<{ items: ReviewItem[]; due: number }> {
  const candidates = await reviewCandidates(userId);
  const chosen = selectDue(candidates, now);
  const catalog = await loadCatalog();
  const items: ReviewItem[] = [];
  for (const c of chosen) {
    const quiz = await loadQuiz(c.track, c.concept);
    const track = catalog.find((t) => t.id === c.track);
    const title = track?.modules.flatMap((m) => m.concepts).find((x) => x.id === c.concept)?.title;
    if (!quiz || !track || !title) continue;
    const question = pickQuestion(c.track, c.concept, dayKey(now), quiz.questions.length);
    items.push({ track: c.track, trackTitle: track.title, concept: c.concept, conceptTitle: title, question, prompt: publicQuiz(quiz).questions[question] });
  }
  return { items, due: candidates.filter((c) => c.dueAt <= now).length };
}

/** Records one review answer: moves the concept up a step when right, back to the start when wrong. */
export async function recordReview(userId: string, track: string, concept: string, correct: boolean, now = new Date()): Promise<{ step: number; nextDue: Date }> {
  const db = getDb();
  const [existing] = await db
    .select()
    .from(reviewState)
    .where(and(eq(reviewState.userId, userId), eq(reviewState.track, track), eq(reviewState.concept, concept)))
    .limit(1);
  const update = applyAnswer(existing?.step ?? 0, correct, now);
  await db
    .insert(reviewState)
    .values({ userId, track, concept, step: update.step, nextDue: update.nextDue, reviews: 1, correct: correct ? 1 : 0, lastReviewedAt: now })
    .onConflictDoUpdate({
      target: [reviewState.userId, reviewState.track, reviewState.concept],
      set: {
        step: update.step,
        nextDue: update.nextDue,
        reviews: sql`${reviewState.reviews} + 1`,
        correct: sql`${reviewState.correct} + ${correct ? 1 : 0}`,
        lastReviewedAt: now,
      },
    });
  return update;
}
