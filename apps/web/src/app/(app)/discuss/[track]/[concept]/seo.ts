import { loadCatalog } from "@/lib/content";

export async function DiscussSeo({ track, concept }: { track: string; concept: string }) {
  const c = (await loadCatalog()).find((t) => t.id === track)?.modules.flatMap((m) => m.concepts).find((x) => x.id === concept);
  return { title: c ? `Discuss ${c.title} | NopelO` : "Not found | NopelO" };
}
