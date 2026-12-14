import "server-only";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { hintUses, submissions } from "@/db/schema";
import { hintCostFor, HINT_KEY } from "./progressMath";

export type HintUse = { charged: number; alreadyOpened: boolean };

/**
 * Records that a learner opened a hint. Charged once per hint: opening the same hint again is free.
 * Nothing is charged for a concept that is already solved.
 */
export async function recordHintUse(userId: string, track: string, concept: string, hintKey: string): Promise<HintUse> {
  if (!HINT_KEY.test(hintKey)) throw new Error("bad_hint_key");
  const db = getDb();
  const solved = await db
    .select({ id: submissions.id })
    .from(submissions)
    .where(and(eq(submissions.userId, userId), eq(submissions.track, track), eq(submissions.concept, concept), eq(submissions.status, "accepted")))
    .limit(1);
  const cost = hintCostFor(solved.length > 0);
  const inserted = await db
    .insert(hintUses)
    .values({ userId, track, concept, hintKey, cost })
    .onConflictDoNothing()
    .returning({ id: hintUses.id });
  return inserted.length ? { charged: cost, alreadyOpened: false } : { charged: 0, alreadyOpened: true };
}

/** The hint keys this learner has opened on a concept. */
export async function getHintKeys(userId: string, track: string, concept: string): Promise<string[]> {
  const rows = await getDb()
    .select({ k: hintUses.hintKey })
    .from(hintUses)
    .where(and(eq(hintUses.userId, userId), eq(hintUses.track, track), eq(hintUses.concept, concept)));
  return rows.map((r) => r.k);
}
