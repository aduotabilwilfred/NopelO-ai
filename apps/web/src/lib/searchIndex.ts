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
