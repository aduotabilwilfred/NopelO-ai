import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import { parse } from "yaml";
import { conceptSchema } from "@nopelo/content-schema";
import { getDb } from "@/db";
import { editorialPeeks, submissions } from "@/db/schema";
import { findConceptDir } from "./content";
import { parseEditorial, type EditorialBlock } from "./editorialMath";

export type EditorialContent = { blocks: EditorialBlock[]; solution: string };

/** The written walkthrough (editorial.md, optional) and the reference solution. Only call this for a learner who may see it. */
export async function loadEditorial(track: string, conceptId: string): Promise<EditorialContent | null> {
  const dir = await findConceptDir(track, conceptId);
  if (!dir) return null;
  const concept = conceptSchema.parse(parse(await readFile(path.join(dir, "concept.yaml"), "utf8")));
  const item = concept.items.find((i) => i.type === "code");
  if (!item) return null;
  const codeDir = path.join(/*turbopackIgnore: true*/ dir, item.path);
  if (!codeDir.startsWith(dir + path.sep)) return null;
  const solution = await readFile(path.join(/*turbopackIgnore: true*/ codeDir, "solution.py"), "utf8").catch(() => null);
  if (solution === null) return null;
  const md = await readFile(path.join(/*turbopackIgnore: true*/ codeDir, "editorial.md"), "utf8").catch(() => "");
  return { blocks: parseEditorial(md), solution };
}

export async function getPeek(userId: string, track: string, concept: string): Promise<Date | null> {
  const [row] = await getDb().select({ at: editorialPeeks.openedAt }).from(editorialPeeks).where(and(eq(editorialPeeks.userId, userId), eq(editorialPeeks.track, track), eq(editorialPeeks.concept, concept)));
  return row?.at ?? null;
}

export async function recordPeek(userId: string, track: string, concept: string): Promise<void> {
  await getDb().insert(editorialPeeks).values({ userId, track, concept }).onConflictDoNothing();
}

/** Has this learner ever had this problem accepted (counted or assisted)? */
export async function hasPassed(userId: string, track: string, concept: string): Promise<boolean> {
  const rows = await getDb().select({ s: submissions.status }).from(submissions).where(and(eq(submissions.userId, userId), eq(submissions.track, track), eq(submissions.concept, concept)));
  return rows.some((r) => r.s === "accepted" || r.s === "accepted_assisted");
}
