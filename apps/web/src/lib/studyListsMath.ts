/** Pure helpers for study lists. */

export const MAX_LISTS = 20;
export const MAX_ITEMS = 200;
export const COLORS = ["grape", "sky", "mint", "sun", "pink", "peach"] as const;
export type ListColor = (typeof COLORS)[number];

/** Trims, collapses spaces and checks length. Returns null when the name is empty or too long. */
export function cleanListName(raw: string): string | null {
  const name = raw.replace(/\s+/g, " ").trim();
  return name.length >= 1 && name.length <= 40 ? name : null;
}

/** Personal lists take colours in turn, so each looks different in the sidebar. */
export function colorFor(index: number): ListColor {
  return COLORS[((index % COLORS.length) + COLORS.length) % COLORS.length];
}

export const itemKey = (track: string, concept: string) => `${track}/${concept}`;
