/** What a learner is told after an action: pure, so it can be tested without a database. */
export type Moment = {
  concept: { track: string; id: string; title: string };
  xp: number;
  from: number;
  to: number;
  /** The concept just reached 100%. */
  mastered: boolean;
  /** Titles of concepts in the same track that this one unlocked. */
  unlocked: string[];
  nextConcept: { id: string; title: string } | null;
  trackComplete: { id: string; title: string; concepts: number; next: { id: string; title: string } | null } | null;
  /** Set when finishing the track earned a certificate (Pro tracks only). */
  certificateId?: string | null;
  /** A streak milestone reached by this action. */
  streak: number | null;
};

export type Snapshot = { mastery: Map<string, number>; xp: number; streak: number };
export type MomentCatalog = {
  id: string;
  title: string;
  concepts: { id: string; title: string; prerequisites: string[] }[];
}[];

export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100] as const;

export function streakMilestone(before: number, after: number): number | null {
  if (after <= before) return null;
  return [...STREAK_MILESTONES].reverse().find((m) => before < m && after >= m) ?? null;
}

export function buildMoment(before: Snapshot, after: Snapshot, track: string, concept: string, catalog: MomentCatalog): Moment | null {
  const key = (t: string, c: string) => `${t}/${c}`;
  const t = catalog.find((x) => x.id === track);
  const c = t?.concepts.find((x) => x.id === concept);
  if (!t || !c) return null;
  const from = before.mastery.get(key(track, concept)) ?? 0;
  const to = after.mastery.get(key(track, concept)) ?? 0;
  const xp = Math.max(0, after.xp - before.xp);
  const streak = streakMilestone(before.streak, after.streak);
  if (to <= from && xp === 0 && streak === null) return null;

  const mastered = to >= 100 && from < 100;
  const done = (m: Snapshot, id: string) => (m.mastery.get(key(track, id)) ?? 0) >= 100;
  const known = new Set(t.concepts.map((x) => x.id));
  const unlocked = mastered
    ? t.concepts
        .filter((x) => x.prerequisites.includes(concept) && !done(after, x.id))
        .filter((x) => x.prerequisites.filter((p) => known.has(p)).every((p) => done(after, p)))
        .map((x) => x.title)
    : [];
  const idx = t.concepts.findIndex((x) => x.id === concept);
  const nextC = t.concepts.slice(idx + 1).find((x) => !done(after, x.id)) ?? null;
  const allDone = t.concepts.length > 0 && t.concepts.every((x) => done(after, x.id));
  const wasDone = t.concepts.every((x) => done(before, x.id));
  let trackComplete: Moment["trackComplete"] = null;
  if (allDone && !wasDone) {
    const nt = catalog[catalog.findIndex((x) => x.id === track) + 1];
    trackComplete = { id: t.id, title: t.title, concepts: t.concepts.length, next: nt ? { id: nt.id, title: nt.title } : null };
  }
  return { concept: { track, id: concept, title: c.title }, xp, from, to, mastered, unlocked, nextConcept: nextC ? { id: nextC.id, title: nextC.title } : null, trackComplete, streak };
}
