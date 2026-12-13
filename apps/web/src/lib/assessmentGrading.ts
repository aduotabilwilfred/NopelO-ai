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
