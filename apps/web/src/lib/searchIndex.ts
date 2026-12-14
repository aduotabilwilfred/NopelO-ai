/** Pure matching for the header search box. */
export type SearchItem = { title: string; track: string; href: string };

/** Title matches rank above track-name matches; earlier matches above later ones. Empty query gives nothing. */
export function searchItems(items: SearchItem[], query: string, limit = 7): SearchItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const scored: { item: SearchItem; score: number }[] = [];
  for (const item of items) {
    const t = item.title.toLowerCase().indexOf(q);
    const s = t >= 0 ? t : item.track.toLowerCase().includes(q) ? 100 : -1;
    if (s >= 0) scored.push({ item, score: s });
  }
  return scored.sort((a, b) => a.score - b.score || a.item.title.localeCompare(b.item.title)).slice(0, limit).map((x) => x.item);
}

/** The workspace search box sends a question to the tutor drawer through this window event. */
export const ASK_TUTOR_EVENT = "nopelo:ask-tutor";

/** What Enter does in the workspace box with nothing highlighted: a question goes to the tutor; an empty box does nothing. */
export function enterAction(query: string, highlighted: SearchItem | null, askTutor: boolean): { kind: "go"; href: string } | { kind: "ask"; text: string } | { kind: "none" } {
  const q = query.trim();
  if (highlighted) return { kind: "go", href: highlighted.href };
  if (!q) return { kind: "none" };
  return askTutor ? { kind: "ask", text: q.slice(0, 1000) } : { kind: "go", href: `/problems?q=${encodeURIComponent(q)}` };
}
