export type Difficulty = "easy" | "medium" | "hard" | null;

/** XP is earned once per concept, the first time it is accepted. There is no timer and no speed bonus. */
export const XP_BY_DIFFICULTY = { easy: 10, medium: 20, hard: 30 } as const;

export function xpFor(difficulty: Difficulty): number {
  return difficulty ? XP_BY_DIFFICULTY[difficulty] : XP_BY_DIFFICULTY.easy;
}

/** XP for a concept answered with full marks inside a mock or the placement check. Once per assessment and concept, and far less than solving it in code. */
export const MOCK_XP_PER_CONCEPT = 5;

/** Share of submissions that were accepted, as a whole percentage. Null before the first submission. */
export function acceptanceRate(accepted: number, total: number): number | null {
  if (total <= 0) return null;
  return Math.round((accepted / total) * 100);
}

export function pluralise(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

export type StepName = "explainer" | "derivation" | "by_hand" | "shape" | "code" | "quiz";

/** What each step is worth towards a concept's mastery. Code carries the most weight because it is graded on hidden tests. */
export const STEP_WEIGHT: Record<StepName, number> = { explainer: 10, derivation: 20, by_hand: 20, shape: 10, code: 40, quiz: 20 };

/**
 * Mastery of one concept as a whole percentage: the weight of the finished steps over the weight of the steps the concept
 * has. A concept with no shape puzzle is not marked down for it. Returns 0 for a concept with no steps.
 */
export function conceptMastery(steps: StepName[], done: Partial<Record<StepName, boolean>>): number {
  let have = 0;
  let total = 0;
  for (const step of new Set(steps)) {
    total += STEP_WEIGHT[step];
    if (done[step]) have += STEP_WEIGHT[step];
  }
  return total === 0 ? 0 : Math.round((have / total) * 100);
}

/** Plain average of several mastery percentages, rounded. Empty input gives 0. */
export function averageMastery(values: number[]): number {
  if (values.length === 0) return 0;
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
}

/** How many hint levels are open. Level 1 is always open, level 2 after a failed attempt, level 3 after two. */
export function hintLevelsOpen(failedAttempts: number): 1 | 2 | 3 {
  if (failedAttempts >= 2) return 3;
  return failedAttempts >= 1 ? 2 : 1;
}

/** "forgets_the_biases" becomes "Forgets the biases". */
export function humaniseMistake(fileStem: string): string {
  const words = fileStem.replace(/[_-]+/g, " ").trim();
  return words ? words[0]!.toUpperCase() + words.slice(1) : words;
}

/** The bullet points under the "Constraints" heading of a problem statement. */
export function constraintsOf(statement: string): string[] {
  const lines = statement.split("\n");
  const start = lines.findIndex((l) => /^#{1,6}\s*constraints\s*$/i.test(l.trim()));
  if (start < 0) return [];
  const out: string[] = [];
  for (const line of lines.slice(start + 1)) {
    if (/^#{1,6}\s/.test(line.trim())) break;
    const m = /^\s*[-*]\s+(.*\S)\s*$/.exec(line);
    if (m) out.push(m[1]!.replace(/`/g, ""));
  }
  return out;
}

/** Opening a hint costs this much XP, once per hint. Taking away XP never drops the total below zero. */
export const HINT_XP_COST = 2;

/** A hint that costs XP: code levels 2 and 3, or one derivation hint (line, number). Level 1 of the code hints is free. */
export const HINT_KEY = /^(code:[23]|derivation:\d{1,2}:[0-2])$/;

/** XP charged for opening a hint. Nothing once the concept is already solved, because its XP is already earned. */
export function hintCostFor(alreadySolved: boolean): number {
  return alreadySolved ? 0 : HINT_XP_COST;
}

/** Earned XP less hint costs, never below zero. */
export function xpAfterHints(earned: number, hintCost: number): number {
  return Math.max(0, earned - Math.max(0, hintCost));
}
