import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { submissions } from "@/db/schema";
import { conceptSchema } from "@nopelo/content-schema";
import { parse } from "yaml";
import { CONTENT_ROOT, loadCatalog } from "./content";
import { acceptanceRate } from "./progressMath";
import { conceptKey } from "./progress";
import { signatureOf, type Problem, type Status } from "./problemsMath";

/** Every concept's coding problem, in roadmap order, with the learner's own status when signed in. */
export async function loadProblems(userId: string | null): Promise<Problem[]> {
  const catalog = await loadCatalog();
  const db = getDb();
  const [totals, mine] = await Promise.all([
    db
      .select({
        track: submissions.track,
        concept: submissions.concept,
        total: sql<number>`count(*)::int`,
        accepted: sql<number>`(count(*) filter (where ${submissions.status} = 'accepted'))::int`,
      })
      .from(submissions)
      .groupBy(submissions.track, submissions.concept),
    userId
      ? db
          .select({
            track: submissions.track,
            concept: submissions.concept,
            accepted: sql<number>`(count(*) filter (where ${submissions.status} = 'accepted'))::int`,
          })
          .from(submissions)
          .where(and(eq(submissions.userId, userId)))
          .groupBy(submissions.track, submissions.concept)
      : Promise.resolve([]),
  ]);
  const rate = new Map(totals.map((r) => [conceptKey(r.track, r.concept), acceptanceRate(r.accepted, r.total)]));
  const status = new Map<string, Status>(mine.map((r) => [conceptKey(r.track, r.concept), r.accepted > 0 ? "solved" : "attempted"]));

  const out: Problem[] = [];
  for (const track of catalog) {
    for (const mod of track.modules) {
      for (const c of mod.concepts) {
        if (!c.steps.includes("code")) continue;
        const dir = path.join(CONTENT_ROOT, track.id, mod.id, c.id);
        const concept = conceptSchema.parse(parse(await readFile(path.join(dir, "concept.yaml"), "utf8")));
        const item = concept.items.find((i) => i.type === "code");
        if (!item) continue;
        const starter = await readFile(path.join(/*turbopackIgnore: true*/ dir, item.path, "starter.py"), "utf8");
        const key = conceptKey(track.id, c.id);
        out.push({
          track: track.id,
          trackTitle: track.title,
          concept: c.id,
          title: c.title,
          difficulty: c.difficulty ?? "medium",
          signature: signatureOf(starter),
          acceptance: rate.get(key) ?? null,
          capstone: track.kind === "capstone",
          status: userId ? (status.get(key) ?? "todo") : null,
        });
      }
    }
  }
  return out;
}
