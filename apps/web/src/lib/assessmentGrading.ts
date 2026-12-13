import type { Assessment } from "@nopelo/content-schema";
import { isCorrect } from "./exerciseGrading";

export type AssessmentAnswer = number | string | null;
export type QuestionVerdict = { correct: boolean; answered: boolean; explanation: string; track: string; concept: string };
export type AssessmentVerdict = { score: number; total: number; questions: QuestionVerdict[]; revisit: { track: string; concept: string; missed: number }[] };

/** Grades every answer at once. A blank answer counts as wrong. Pure, so it is easy to test. */
export function gradeAssessment(a: Assessment, answers: AssessmentAnswer[]): AssessmentVerdict {
  const questions = a.questions.map(({ track, concept, question }, i): QuestionVerdict => {
    const given = answers[i] ?? null;
    const answered = given !== null && given !== "";
    const correct = answered && isCorrect(question, given as number | string);
    return { correct, answered, explanation: correct ? question.explain_right : question.explain_wrong, track, concept };
  });
  const missed = new Map<string, { track: string; concept: string; missed: number }>();
  for (const q of questions) {
    if (q.correct) continue;
    const key = `${q.track}/${q.concept}`;
    const row = missed.get(key) ?? { track: q.track, concept: q.concept, missed: 0 };
    row.missed += 1;
    missed.set(key, row);
  }
  return { score: questions.filter((q) => q.correct).length, total: questions.length, questions, revisit: [...missed.values()] };
}

export type ConceptCredit = { track: string; concept: string; correct: number; asked: number };

/** One row per concept: how many of its questions in this sitting were right. */
export function creditsFromVerdict(v: AssessmentVerdict): ConceptCredit[] {
  const by = new Map<string, ConceptCredit>();
  for (const q of v.questions) {
    const key = `${q.track}/${q.concept}`;
    const row = by.get(key) ?? { track: q.track, concept: q.concept, correct: 0, asked: 0 };
    row.asked += 1;
    if (q.correct) row.correct += 1;
    by.set(key, row);
  }
  return [...by.values()];
}

/** A concept counts only when every question asked about it was right. */
export const fullMarks = (c: { correct: number; asked: number }): boolean => c.asked > 0 && c.correct === c.asked;

/** The stored result is the better of old and new, so a worse retake never takes credit away. */
export function betterCredit(old: { correct: number; asked: number } | undefined, next: { correct: number; asked: number }): { correct: number; asked: number } {
  if (!old) return next;
  if (fullMarks(old)) return old;
  if (fullMarks(next)) return next;
  return next.correct > old.correct ? next : old;
}
