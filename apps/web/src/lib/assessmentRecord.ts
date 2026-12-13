import "server-only";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { assessmentCredits } from "@/db/schema";
import { betterCredit, creditsFromVerdict, fullMarks, type AssessmentVerdict } from "./assessmentGrading";
import { MOCK_XP_PER_CONCEPT } from "./progressMath";

export type Recorded = { xp: number; credited: { track: string; concept: string }[] };

/** Stores the better of old and new per concept. Returns the XP and concepts that are newly credited by this sitting. */
export async function recordAssessment(userId: string, assessmentId: string, verdict: AssessmentVerdict): Promise<Recorded> {
  const db = getDb();
  const existing = await db.select().from(assessmentCredits).where(and(eq(assessmentCredits.userId, userId), eq(assessmentCredits.assessmentId, assessmentId)));
  const old = new Map(existing.map((r) => [`${r.track}/${r.concept}`, r]));
  const credited: Recorded["credited"] = [];
  for (const c of creditsFromVerdict(verdict)) {
    const before = old.get(`${c.track}/${c.concept}`);
    const best = betterCredit(before, c);
    if (fullMarks(best) && !(before && fullMarks(before))) credited.push({ track: c.track, concept: c.concept });
    await db
      .insert(assessmentCredits)
      .values({ userId, assessmentId, track: c.track, concept: c.concept, correct: best.correct, asked: best.asked })
      .onConflictDoUpdate({
        target: [assessmentCredits.userId, assessmentCredits.assessmentId, assessmentCredits.track, assessmentCredits.concept],
        set: { correct: best.correct, asked: best.asked, updatedAt: new Date() },
      });
  }
  return { xp: credited.length * MOCK_XP_PER_CONCEPT, credited };
}

/** Concepts with full marks in any assessment, plus how many assessment-concept pairs earned XP. */
export async function getCredits(userId: string): Promise<{ concepts: Set<string>; xp: number }> {
  const rows = await getDb().select().from(assessmentCredits).where(eq(assessmentCredits.userId, userId));
  const full = rows.filter(fullMarks);
  return { concepts: new Set(full.map((r) => `${r.track}/${r.concept}`)), xp: full.length * MOCK_XP_PER_CONCEPT };
}
