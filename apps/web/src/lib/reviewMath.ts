/** Spaced review: pure scheduling rules, with no database access so they are easy to test. */

/** Days until the next review after a correct answer at each step. The last value repeats. */
export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 21, 60] as const;
/** The most concepts one review session asks about. */
export const REVIEW_SESSION_SIZE = 8;
const DAY_MS = 86_400_000;

/** A concept enters review one day after it was first solved. */
export function firstDue(firstSolved: Date): Date {
  return new Date(firstSolved.getTime() + REVIEW_INTERVALS_DAYS[0] * DAY_MS);
}

export type ReviewUpdate = { step: number; nextDue: Date };

/**
 * A correct answer moves up one step and waits longer; a wrong answer goes back to step 0 and comes back after one day.
 * `step` is the number of correct reviews in a row, so a brand new concept is at step 0.
 */
export function applyAnswer(step: number, correct: boolean, now: Date): ReviewUpdate {
  const last = REVIEW_INTERVALS_DAYS.length - 1;
  if (!correct) return { step: 0, nextDue: new Date(now.getTime() + REVIEW_INTERVALS_DAYS[0] * DAY_MS) };
  // The first review is one day after solving; each correct answer then waits for the next, longer interval.
  const next = Math.min(Math.max(step, 0) + 1, REVIEW_INTERVALS_DAYS.length);
  return { step: next, nextDue: new Date(now.getTime() + REVIEW_INTERVALS_DAYS[Math.min(next, last)] * DAY_MS) };
}

export type ReviewCandidate = { track: string; concept: string; dueAt: Date };

/** The concepts due now, most overdue first, at most one session's worth. */
export function selectDue(candidates: ReviewCandidate[], now: Date, limit = REVIEW_SESSION_SIZE): ReviewCandidate[] {
  return candidates
    .filter((c) => c.dueAt.getTime() <= now.getTime())
    .sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime() || `${a.track}/${a.concept}`.localeCompare(`${b.track}/${b.concept}`))
    .slice(0, Math.max(0, limit));
}

/** How many concepts are due, whatever the session size. */
export function dueCount(candidates: ReviewCandidate[], now: Date): number {
  return candidates.filter((c) => c.dueAt.getTime() <= now.getTime()).length;
}

/** A small deterministic generator, so the same concept on the same day shows the same question. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h;
}

/** Which question of a quiz to ask today. Changes day to day so a learner does not memorise one answer. */
export function pickQuestion(track: string, concept: string, day: string, questionCount: number): number {
  if (questionCount <= 0) return 0;
  return hash(`${track}/${concept}/${day}`) % questionCount;
}

export const dayKey = (d: Date) => d.toISOString().slice(0, 10);
