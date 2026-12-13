/** A pass within this many hours of opening the editorial early is stored as assisted and does not count toward XP, mastery or streak. */
export const ASSISTED_HOURS = 24;

export function inAssistedWindow(openedAt: Date, now: Date): boolean {
  return now.getTime() - openedAt.getTime() < ASSISTED_HOURS * 3_600_000;
}

/** "accepted" counts toward progress; "accepted_assisted" passed the tests but followed an early editorial peek. */
export const isPassed = (status: string): boolean => status === "accepted" || status === "accepted_assisted";
