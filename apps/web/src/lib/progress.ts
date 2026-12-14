import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { exerciseAttempts, hintUses, submissions } from "@/db/schema";
import { quizPassed } from "./exerciseGrading";
import { acceptanceRate, averageMastery, conceptMastery, xpAfterHints, xpFor, type Difficulty, type StepName } from "./progressMath";
import type { CatalogTrack } from "./content";
import { getCredits } from "./assessmentRecord";

export type RecentSubmission = {
  id: string;
  track: string;
  concept: string;
  status: string;
  passed: number;
  total: number;
  runtimeMs: number;
  createdAt: Date;
};

export type Progress = {
  /** "track/concept" keys the learner has had accepted at least once. */
  solved: Set<string>;
  submissionCount: number;
  acceptedCount: number;
  acceptance: number | null;
  recent: RecentSubmission[];
  /** XP from full marks in mock assessments and the placement check. */
  mockXp: number;
  /** Total XP spent on hints. */
  hintCost: number;
};

export const conceptKey = (track: string, concept: string) => `${track}/${concept}`;

export async function getProgress(userId: string): Promise<Progress> {
  const db = getDb();
  const [credits, solvedRows, totals, recent, hintRows] = await Promise.all([
    getCredits(userId),
    db
      .selectDistinct({ track: submissions.track, concept: submissions.concept })
      .from(submissions)
      .where(and(eq(submissions.userId, userId), eq(submissions.status, "accepted"))),
    db
      .select({
        total: sql<number>`count(*)::int`,
        accepted: sql<number>`(count(*) filter (where ${submissions.status} = 'accepted'))::int`,
      })
      .from(submissions)
      .where(eq(submissions.userId, userId)),
    db
      .select({
        id: submissions.id,
        track: submissions.track,
        concept: submissions.concept,
        status: submissions.status,
        passed: submissions.passed,
        total: submissions.total,
        runtimeMs: submissions.runtimeMs,
        createdAt: submissions.createdAt,
      })
      .from(submissions)
      .where(eq(submissions.userId, userId))
      .orderBy(desc(submissions.createdAt))
      .limit(8),
    db.select({ cost: sql<number>`coalesce(sum(${hintUses.cost}), 0)::int` }).from(hintUses).where(eq(hintUses.userId, userId)),
  ]);
  const { total, accepted } = totals[0];
  return {
    solved: new Set(solvedRows.map((r) => conceptKey(r.track, r.concept))),
    submissionCount: total,
    acceptedCount: accepted,
    acceptance: acceptanceRate(accepted, total),
    recent,
    mockXp: credits.xp,
    hintCost: hintRows[0]?.cost ?? 0,
  };
}

/** XP from the catalog: each solved concept counts once, by its difficulty. */
export function totalXp(catalog: CatalogTrack[], solved: Set<string>, mockXp = 0, hintCost = 0): number {
  let xp = mockXp;
  for (const track of catalog) {
    for (const mod of track.modules) {
      for (const concept of mod.concepts) {
        if (solved.has(conceptKey(track.id, concept.id))) xp += xpFor(concept.difficulty as Difficulty);
      }
    }
  }
  return xpAfterHints(xp, hintCost);
}

export type PastSubmission = { id: string; status: string; passed: number; total: number; runtimeMs: number; code: string; createdAt: Date };

/** The learner's last attempts at one concept, newest first, with the code so they can restore it. */
export async function getConceptSubmissions(userId: string, track: string, concept: string): Promise<PastSubmission[]> {
  return getDb()
    .select({
      id: submissions.id,
      status: submissions.status,
      passed: submissions.passed,
      total: submissions.total,
      runtimeMs: submissions.runtimeMs,
      code: submissions.code,
      createdAt: submissions.createdAt,
    })
    .from(submissions)
    .where(and(eq(submissions.userId, userId), eq(submissions.track, track), eq(submissions.concept, concept)))
    .orderBy(desc(submissions.createdAt))
    .limit(50);
}

export type StepKind = "explainer" | "derivation" | "by_hand" | "shape" | "code" | "quiz";

/** Which steps of one concept the learner has finished. Code counts once a submission is accepted. */
export async function getStepsDone(userId: string, track: string, concept: string): Promise<Record<StepKind, boolean>> {
  const db = getDb();
  const [credits, attempts, accepted] = await Promise.all([
    getCredits(userId),
    db
      .select({ kind: exerciseAttempts.kind, score: exerciseAttempts.score, total: exerciseAttempts.total })
      .from(exerciseAttempts)
      .where(and(eq(exerciseAttempts.userId, userId), eq(exerciseAttempts.track, track), eq(exerciseAttempts.concept, concept))),
    db
      .select({ id: submissions.id })
      .from(submissions)
      .where(
        and(
          eq(submissions.userId, userId),
          eq(submissions.track, track),
          eq(submissions.concept, concept),
          eq(submissions.status, "accepted"),
        ),
      )
      .limit(1),
  ]);
  return {
    explainer: attempts.some((a) => a.kind === "explainer"),
    derivation: attempts.some((a) => a.kind === "derivation" && a.total > 0 && a.score === a.total),
    by_hand: attempts.some((a) => a.kind === "by_hand" && a.total > 0 && a.score === a.total),
    shape: attempts.some((a) => a.kind === "shape" && a.total > 0 && a.score === a.total),
    quiz: attempts.some((a) => a.kind === "quiz" && quizPassed(a.score, a.total)) || credits.concepts.has(conceptKey(track, concept)),
    code: accepted.length > 0,
  };
}

export type Mastery = {
  /** "track/concept" -> whole percentage. */
  concepts: Map<string, number>;
  /** track id -> whole percentage over all its concepts. */
  tracks: Map<string, number>;
  /** "track/module" -> whole percentage over the module's concepts. */
  modules: Map<string, number>;
  /** "track/concept" -> the steps finished. */
  steps: Map<string, Partial<Record<StepName, boolean>>>;
};

/** Mastery for every concept in the catalog from two queries, however many concepts there are. */
export async function getMastery(userId: string, catalog: CatalogTrack[]): Promise<Mastery> {
  const db = getDb();
  const [credits, attempts, accepted] = await Promise.all([
    getCredits(userId),
    db
      .select({ track: exerciseAttempts.track, concept: exerciseAttempts.concept, kind: exerciseAttempts.kind, score: exerciseAttempts.score, total: exerciseAttempts.total })
      .from(exerciseAttempts)
      .where(eq(exerciseAttempts.userId, userId)),
    db
      .selectDistinct({ track: submissions.track, concept: submissions.concept })
      .from(submissions)
      .where(and(eq(submissions.userId, userId), eq(submissions.status, "accepted"))),
  ]);
  const done = new Map<string, Partial<Record<StepName, boolean>>>();
  const mark = (track: string, concept: string, step: StepName) => {
    const key = conceptKey(track, concept);
    done.set(key, { ...done.get(key), [step]: true });
  };
  for (const a of attempts) {
    if (a.kind === "explainer") mark(a.track, a.concept, "explainer");
    else if (a.kind === "derivation" && a.total > 0 && a.score === a.total) mark(a.track, a.concept, "derivation");
    else if (a.kind === "by_hand" && a.total > 0 && a.score === a.total) mark(a.track, a.concept, "by_hand");
    else if (a.kind === "shape" && a.total > 0 && a.score === a.total) mark(a.track, a.concept, "shape");
    else if (a.kind === "quiz" && quizPassed(a.score, a.total)) mark(a.track, a.concept, "quiz");
  }
  for (const s of accepted) mark(s.track, s.concept, "code");
  // Full marks on a concept in a mock or the placement check stands in for its quiz step.
  for (const key of credits.concepts) {
    const [track, concept] = key.split("/");
    mark(track, concept, "quiz");
  }

  const concepts = new Map<string, number>();
  const modules = new Map<string, number>();
  const tracks = new Map<string, number>();
  for (const t of catalog) {
    const all: number[] = [];
    for (const m of t.modules) {
      const values = m.concepts.map((c) => conceptMastery(c.steps, done.get(conceptKey(t.id, c.id)) ?? {}));
      m.concepts.forEach((c, i) => concepts.set(conceptKey(t.id, c.id), values[i]!));
      modules.set(`${t.id}/${m.id}`, averageMastery(values));
      all.push(...values);
    }
    tracks.set(t.id, averageMastery(all));
  }
  return { concepts, tracks, modules, steps: done };
}
