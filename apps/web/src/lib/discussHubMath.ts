export type HubTab = "new" | "top" | "unanswered" | "mine";
export const HUB_TABS: HubTab[] = ["new", "top", "unanswered", "mine"];
export const HUB_PAGE_SIZE = 20;

export type HubRow = { id: string; track: string; concept: string; title: string; author: string; mine: boolean; createdAt: Date; votes: number; replies: number };

export const parseTab = (v: unknown): HubTab => (HUB_TABS as unknown[]).includes(v) ? (v as HubTab) : "new";

/** Filters and orders the hub list for one tab (and optionally one track), then cuts out one page. */
export function hubPage(rows: HubRow[], tab: HubTab, track: string | null, page: number): { rows: HubRow[]; total: number; pages: number } {
  let r = rows.filter((x) => (track ? x.track === track : true));
  if (tab === "unanswered") r = r.filter((x) => x.replies === 0);
  if (tab === "mine") r = r.filter((x) => x.mine);
  r = [...r].sort((a, b) => (tab === "top" ? b.votes - a.votes || b.replies - a.replies : 0) || b.createdAt.getTime() - a.createdAt.getTime());
  const pages = Math.max(1, Math.ceil(r.length / HUB_PAGE_SIZE));
  const p = Math.min(Math.max(1, Math.floor(page) || 1), pages);
  return { rows: r.slice((p - 1) * HUB_PAGE_SIZE, p * HUB_PAGE_SIZE), total: r.length, pages };
}
