import { cellExplanation, type ByHand, type QuizQuestion, type ShapePuzzle } from "@nopelo/content-schema";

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

/** Every cell's explanation by cell key, for the cells that have one. Sent only once the grid is solved. */
export function byHandExplanations(spec: ByHand): Record<string, string> {
  const out: Record<string, string> = {};
  spec.grids.forEach((grid, g) => {
    if (!grid.blank) return;
    grid.rows.forEach((row, r) =>
      row.forEach((_, c) => {
        const text = cellExplanation(grid, r, c);
        if (text) out[cellKey(g, r, c)] = text;
      }),
    );
  });
  return out;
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

export type ShapeStepVerdict = { filled: boolean; correct: boolean; explain?: string; cells: boolean[] };
export type ShapeVerdict = { steps: Record<string, ShapeStepVerdict>; correct: number; total: number; solved: boolean };

export const shapeKey = (step: number, dim: number) => `${step}_${dim}`;

/** A dimension must be a whole number: "8" or "8.0" pass, "eight" and "8.5" do not. */
const parseDim = (text: string): number => {
  const n = parseNumber(text);
  return Number.isInteger(n) ? n : NaN;
};

/** Grades each step on its own. The explanation is only sent for a step that is filled in and wrong. */
export function gradeShapes(spec: ShapePuzzle, answers: Record<string, string>): ShapeVerdict {
  const steps: Record<string, ShapeStepVerdict> = {};
  let correct = 0;
  let total = 0;
  spec.steps.forEach((st, i) => {
    if (st.given) return;
    const cells = st.shape.map((expected, d) => parseDim(answers[shapeKey(i, d)] ?? "") === expected);
    const filled = st.shape.every((_, d) => (answers[shapeKey(i, d)] ?? "").trim() !== "");
    const ok = filled && cells.every(Boolean);
    total += 1;
    if (ok) correct += 1;
    steps[String(i)] = { filled, correct: ok, cells, ...(filled && !ok ? { explain: st.explain } : {}) };
  });
  return { steps, correct, total, solved: total > 0 && correct === total };
}
