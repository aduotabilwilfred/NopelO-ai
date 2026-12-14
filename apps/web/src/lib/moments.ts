import "server-only";
import { getActivity } from "./activity";
import { loadCatalog } from "./content";
import { getMastery, getProgress, totalXp } from "./progress";
import { issueCertificate } from "./certificates";
import { buildMoment, type Moment, type Snapshot } from "./momentsMath";

/** Mastery, XP and streak right now. Take one before recording an action and one after. */
export async function takeSnapshot(userId: string): Promise<Snapshot> {
  const catalog = await loadCatalog();
  const [mastery, progress, activity] = await Promise.all([getMastery(userId, catalog), getProgress(userId), getActivity(userId)]);
  return { mastery: mastery.concepts, xp: totalXp(catalog, progress.solved, progress.mockXp, progress.hintCost), streak: activity.streak };
}

/** What changed for the learner since `before`, or null when nothing worth telling. */
export async function momentSince(userId: string, before: Snapshot, track: string, concept: string): Promise<Moment | null> {
  const [after, catalog] = await Promise.all([takeSnapshot(userId), loadCatalog()]);
  const flat = catalog.map((t) => ({ id: t.id, title: t.title, concepts: t.modules.flatMap((m) => m.concepts) }));
  const moment = buildMoment(before, after, track, concept, flat);
  if (moment?.trackComplete) moment.certificateId = await issueCertificate(userId, track);
  return moment;
}
