/** Pure rules for the Discuss pages. */

export const TITLE_MAX = 120;
export const BODY_MAX = 4000;
/** Posts (threads and replies together) one learner can make in an hour. */
export const POSTS_PER_HOUR = 8;
/** This many different learners reporting a post hides it until it is reviewed. */
export const HIDE_AT_REPORTS = 3;

export function cleanTitle(raw: string): string | null {
  const t = raw.replace(/\s+/g, " ").trim();
  return t.length >= 5 && t.length <= TITLE_MAX ? t : null;
}

/** Keeps line breaks, trims the ends, and caps blank lines at one. */
export function cleanBody(raw: string): string | null {
  const b = raw.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return b.length >= 1 && b.length <= BODY_MAX ? b : null;
}

/**
 * Whether a post looks like it carries a worked solution: a fenced code block, or several indented code-looking lines.
 * Short inline `code` is fine. Learners who have solved the problem may share code.
 */
export function looksLikeSolution(body: string): boolean {
  if (/```/.test(body)) return true;
  const lines = body.split("\n");
  let run = 0;
  for (const line of lines) {
    if (/^( {4}|\t)\S/.test(line)) {
      run += 1;
      if (run >= 3) return true;
    } else run = 0;
  }
  return false;
}

/** "Ama Owusu" -> "Ama O." so a full name is never shown. */
export function displayName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "A learner";
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}

export const isHidden = (reports: number): boolean => reports >= HIDE_AT_REPORTS;

/** Newest first, or most upvotes first with newest breaking ties. */
export function sortThreads<T extends { votes: number; createdAt: Date }>(rows: T[], by: "new" | "top"): T[] {
  return [...rows].sort((a, b) => (by === "top" && b.votes !== a.votes ? b.votes - a.votes : b.createdAt.getTime() - a.createdAt.getTime()));
}
