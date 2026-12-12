import type { ByHand, QuizQuestion } from "@nopelo/content-schema";

/** Pure grading for by-hand grids and quiz questions. No file or database access, so it is easy to test. */

/** Reads what a learner typed. Accepts the typographic minus (−) and returns NaN for anything else. */
export function parseNumber(text: string): number {
  const cleaned = text.trim().replace(/−/g, "-");
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(cleaned)) return NaN;
  return Number(cleaned);
}

export const cellKey = (grid: number, row: number, col: number) => `${grid}:${row}:${col}`;

export type CellVerdict = { filled: boolean; correct: boolean };

export type ByHandVerdict = {
  cells: Record<string, CellVerdict>;
  correct: number;
  total: number;
  solved: boolean;
};

export function gradeByHand(spec: ByHand, answers: Record<string, string>): ByHandVerdict {
  const cells: Record<string, CellVerdict> = {};
  let correct = 0;
  let total = 0;
  spec.grids.forEach((grid, g) => {
    if (!grid.blank) return;
    grid.rows.forEach((row, r) =>
      row.forEach((expected, c) => {
        const key = cellKey(g, r, c);
        const typed = answers[key] ?? "";
        const value = parseNumber(typed);
        const filled = typed.trim() !== "";
        const ok = !Number.isNaN(value) && Math.abs(value - expected) <= spec.tolerance;
        cells[key] = { filled, correct: ok };
        total += 1;
        if (ok) correct += 1;
      }),
    );
  });
  return { cells, correct, total, solved: total > 0 && correct === total };
}

/** `answer` is an option or line index for mc and bug questions, and typed text for numeric ones. */
export function isCorrect(question: QuizQuestion, answer: number | string): boolean {
  if (question.type === "numeric") {
    const value = typeof answer === "string" ? parseNumber(answer) : answer;
    return !Number.isNaN(value) && Math.abs(value - question.answer) <= question.tolerance + 1e-9;
  }
  return typeof answer === "number" && answer === question.answer;
}

/** A quiz counts as passed with at least three quarters right. */
export function quizPassed(score: number, total: number): boolean {
  return total > 0 && score * 4 >= total * 3;
}
