import "server-only";
import { and, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { submissions } from "@/db/schema";
import { capstoneGate, carryForward } from "./capstoneMath";
import { loadCatalog, type CatalogTrack } from "./content";

const PASSED = ["accepted", "accepted_assisted"];

export const capstoneSteps = (track: CatalogTrack) => track.modules.flatMap((m) => m.concepts).map((c) => ({ id: c.id, title: c.title }));

/** Steps with a pass of either kind. An assisted pass opens the next step, though it does not count as solved. */
export async function passedSteps(userId: string, track: string): Promise<Set<string>> {
  const rows = await getDb()
    .selectDistinct({ concept: submissions.concept })
    .from(submissions)
    .where(and(eq(submissions.userId, userId), eq(submissions.track, track), inArray(submissions.status, PASSED)));
  return new Set(rows.map((r) => r.concept));
}

export async function latestPassedCode(userId: string, track: string, concept: string): Promise<string | null> {
  const [row] = await getDb()
    .select({ code: submissions.code })
    .from(submissions)
    .where(and(eq(submissions.userId, userId), eq(submissions.track, track), eq(submissions.concept, concept), inArray(submissions.status, PASSED)))
    .orderBy(desc(submissions.createdAt))
    .limit(1);
  return row?.code ?? null;
}

/** The step a learner must finish before this one, or null when it is open (or the track is not a capstone). */
export async function blockedBy(userId: string, track: string, concept: string): Promise<{ id: string; title: string } | null> {
  const t = (await loadCatalog()).find((x) => x.id === track);
  if (t?.kind !== "capstone") return null;
  return capstoneGate(capstoneSteps(t), await passedSteps(userId, track), concept)?.needs ?? null;
}

/** The starter with the learner's own code from the step before in front of it. Other tracks keep their starter. */
export async function starterFor(userId: string | null, track: CatalogTrack | undefined, concept: string, stub: string): Promise<string> {
  if (!userId || track?.kind !== "capstone") return stub;
  const steps = capstoneSteps(track);
  const at = steps.findIndex((s) => s.id === concept);
  if (at < 1) return stub;
  const previous = await latestPassedCode(userId, track.id, steps[at - 1].id);
  return previous === null ? stub : carryForward(previous, stub, steps[at].title);
}
