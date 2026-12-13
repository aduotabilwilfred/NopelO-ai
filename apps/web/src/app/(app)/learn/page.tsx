import type { Metadata } from "next";
import { auth } from "@/auth";
import { RoadmapMap, type RoadmapTrack, type UpNext } from "@/components/RoadmapMap";
import { loadCatalog, STEP_PATH } from "@/lib/content";
import { conceptKey, getMastery } from "@/lib/progress";

export const metadata: Metadata = { title: "Roadmap | NopelO" };

export default async function LearnPage() {
  const [catalog, session] = await Promise.all([loadCatalog(), auth()]);
  const mastery = session ? await getMastery(session.user.id, catalog) : null;

  const tracks: RoadmapTrack[] = catalog
    .filter((t) => t.modules.some((m) => m.concepts.length > 0))
    .map((t) => ({
      id: t.id,
      title: t.title,
      order: t.order,
      mastery: mastery?.tracks.get(t.id) ?? 0,
      modules: t.modules.map((m) => ({ id: m.id, title: m.title })),
      concepts: t.modules.flatMap((m) =>
        m.concepts.map((c) => {
          const key = conceptKey(t.id, c.id);
          const done = mastery?.steps.get(key) ?? {};
          return {
            id: c.id,
            title: c.title,
            module: m.id,
            moduleTitle: m.title,
            prerequisites: c.prerequisites,
            steps: [...new Set(c.steps)],
            stepsDone: [...new Set(c.steps)].filter((s) => done[s]),
            mastery: mastery?.concepts.get(key) ?? 0,
            href: `/learn/${t.id}/${c.id}${STEP_PATH[c.firstStep]}`,
          };
        }),
      ),
    }));

  // The first three concepts that are not mastered yet, taking one track at a time from the top.
  const upNext: UpNext[] = [];
  for (const t of tracks) {
    for (const c of t.concepts) {
      if (c.mastery < 80 && upNext.length < 3) upNext.push({ title: c.title, track: t.title, trackOrder: t.order, href: c.href });
    }
  }

  return <RoadmapMap tracks={tracks} upNext={upNext} signedIn={!!session} />;
}
