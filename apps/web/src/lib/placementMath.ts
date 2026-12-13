/** Pure helpers for onboarding: what the placement check suggests, and the fixed lists of goals and countries. */

export const GOALS = [
  { id: "internship", title: "Land an ML internship", detail: "Interview-ready on the maths and the NumPy questions that come up." },
  { id: "switch", title: "Switch into ML", detail: "You already code. Build the maths foundations in order." },
  { id: "gaps", title: "Fill specific gaps", detail: "You know some ML. Find the holes and patch them." },
] as const;
export type GoalId = (typeof GOALS)[number]["id"];
export const isGoal = (v: unknown): v is GoalId => GOALS.some((g) => g.id === v);

export const COUNTRIES = [
  "Ghana", "Nigeria", "Kenya", "South Africa", "Senegal", "Côte d’Ivoire", "Cameroon", "Ethiopia", "Egypt", "Rwanda",
  "United Kingdom", "United States", "Canada", "India", "Germany", "France", "Brazil", "Other",
] as const;
export const isCountry = (v: unknown): v is (typeof COUNTRIES)[number] => COUNTRIES.some((c) => c === v);

export type PlacementOutcome = { known: number; total: number; startTrack: string };

/**
 * Questions arrive in track order, one per track. A learner starts at the first track where an answer was
 * wrong or skipped; if every answer was right, at the last track. Earlier tracks looked solid, not "mastered":
 * nothing is marked done.
 */
export function placementOutcome(questions: { track: string; correct: boolean }[]): PlacementOutcome {
  const known = questions.filter((q) => q.correct).length;
  const firstMiss = questions.find((q) => !q.correct);
  const startTrack = firstMiss?.track ?? questions[questions.length - 1]?.track ?? "vectors-and-geometry";
  return { known, total: questions.length, startTrack };
}
