/** Pure helpers for the Problems page: filtering, paging and the daily pick. No file or database access. */

export type Level = "easy" | "medium" | "hard";
export type Status = "solved" | "attempted" | "todo";

export type Problem = {
  track: string;
  trackTitle: string;
  concept: string;
  title: string;
  difficulty: Level;
  /** The function the learner writes, such as `softmax(z)`. */
  signature: string;
  /** Share of all submissions that were accepted, 0 to 100, or null when nobody has submitted yet. */
  acceptance: number | null;
  /** Null for visitors who are not signed in. */
  status: Status | null;
  /** Capstone steps only make sense in order, so they are never suggested on their own. */
  capstone?: boolean;
};

export const LEVEL_LABEL: Record<Level, string> = { easy: "Beginner", medium: "Intermediate", hard: "Advanced" };
export const PAGE_SIZE = 25;

export type Filters = { track: string; level: Level | ""; status: Status | ""; q: string; page: number };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Reads the URL's query string. Anything unknown is ignored, so a mistyped link still shows the list. */
export function parseFilters(params: Record<string, string | string[] | undefined>, tracks: string[]): Filters {
  const track = first(params.track);
  const level = first(params.level);
  const status = first(params.status);
  const page = Number.parseInt(first(params.page), 10);
  return {
    track: tracks.includes(track) ? track : "",
    level: level === "easy" || level === "medium" || level === "hard" ? level : "",
    status: status === "solved" || status === "attempted" || status === "todo" ? status : "",
    q: first(params.q).trim().slice(0, 60),
    page: Number.isFinite(page) && page >= 1 ? page : 1,
  };
}

export function filterProblems(all: Problem[], f: Filters): Problem[] {
  const q = f.q.toLowerCase();
  return all.filter(
    (p) =>
      (!f.track || p.track === f.track) &&
      (!f.level || p.difficulty === f.level) &&
      (!f.status || p.status === f.status) &&
      (!q || p.title.toLowerCase().includes(q) || p.signature.toLowerCase().includes(q)),
  );
}

export function paginate<T>(items: T[], page: number, size = PAGE_SIZE): { rows: T[]; page: number; pages: number } {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const at = Math.min(Math.max(1, page), pages);
  return { rows: items.slice((at - 1) * size, at * size), page: at, pages };
}

/** Same problem all day for everyone: the day number picks from the list. */
export function dailyPick<T>(all: T[], date: Date): T | null {
  const items = all.filter((p) => !(p as { capstone?: boolean }).capstone);
  if (items.length === 0) return null;
  const day = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86_400_000);
  return items[((day % items.length) + items.length) % items.length];
}

/** `def softmax(z):` becomes `softmax(z)`. Starter code with no def gives an empty string. */
export function signatureOf(starter: string): string {
  const m = /^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)/m.exec(starter);
  if (!m) return "";
  return `${m[1]}(${m[2].replace(/\s+/g, " ").trim()})`;
}

/** Query string for a filter set, leaving out anything unset. */
export function queryOf(f: Partial<Filters>): string {
  const sp = new URLSearchParams();
  if (f.track) sp.set("track", f.track);
  if (f.level) sp.set("level", f.level);
  if (f.status) sp.set("status", f.status);
  if (f.q) sp.set("q", f.q);
  if (f.page && f.page > 1) sp.set("page", String(f.page));
  const s = sp.toString();
  return s ? `?${s}` : "";
}
