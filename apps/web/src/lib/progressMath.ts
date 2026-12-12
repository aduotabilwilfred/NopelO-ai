export type Difficulty = "easy" | "medium" | "hard" | null;

/** XP is earned once per concept, the first time it is accepted. There is no timer and no speed bonus. */
export const XP_BY_DIFFICULTY = { easy: 10, medium: 20, hard: 30 } as const;

export function xpFor(difficulty: Difficulty): number {
  return difficulty ? XP_BY_DIFFICULTY[difficulty] : XP_BY_DIFFICULTY.easy;
}

/** Share of submissions that were accepted, as a whole percentage. Null before the first submission. */
export function acceptanceRate(accepted: number, total: number): number | null {
  if (total <= 0) return null;
  return Math.round((accepted / total) * 100);
}

export function pluralise(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}
