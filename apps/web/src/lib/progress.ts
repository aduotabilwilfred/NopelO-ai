import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { submissions } from "@/db/schema";
import { acceptanceRate, xpFor, type Difficulty } from "./progressMath";
import type { CatalogTrack } from "./content";

export type RecentSubmission = {
  id: string;
  track: string;
  concept: string;
  status: string;
  passed: number;
  total: number;
  createdAt: Date;
};

export type Progress = {
  /** "track/concept" keys the learner has had accepted at least once. */
  solved: Set<string>;
  submissionCount: number;
  acceptedCount: number;
  acceptance: number | null;
  recent: RecentSubmission[];
};

export const conceptKey = (track: string, concept: string) => `${track}/${concept}`;

export async function getProgress(userId: string): Promise<Progress> {
  const db = getDb();
  const [solvedRows, totals, recent] = await Promise.all([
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
        createdAt: submissions.createdAt,
      })
      .from(submissions)
      .where(eq(submissions.userId, userId))
      .orderBy(desc(submissions.createdAt))
      .limit(8),
  ]);
  const { total, accepted } = totals[0];
  return {
    solved: new Set(solvedRows.map((r) => conceptKey(r.track, r.concept))),
    submissionCount: total,
    acceptedCount: accepted,
    acceptance: acceptanceRate(accepted, total),
    recent,
  };
}

/** XP from the catalog: each solved concept counts once, by its difficulty. */
export function totalXp(catalog: CatalogTrack[], solved: Set<string>): number {
  let xp = 0;
  for (const track of catalog) {
    for (const mod of track.modules) {
      for (const concept of mod.concepts) {
        if (solved.has(conceptKey(track.id, concept.id))) xp += xpFor(concept.difficulty as Difficulty);
      }
    }
  }
  return xp;
}

export type PastSubmission = { id: string; status: string; passed: number; total: number; code: string; createdAt: Date };

/** The learner's last attempts at one concept, newest first, with the code so they can restore it. */
export async function getConceptSubmissions(userId: string, track: string, concept: string): Promise<PastSubmission[]> {
  return getDb()
    .select({
      id: submissions.id,
      status: submissions.status,
      passed: submissions.passed,
      total: submissions.total,
      code: submissions.code,
      createdAt: submissions.createdAt,
    })
    .from(submissions)
    .where(and(eq(submissions.userId, userId), eq(submissions.track, track), eq(submissions.concept, concept)))
    .orderBy(desc(submissions.createdAt))
    .limit(5);
}
