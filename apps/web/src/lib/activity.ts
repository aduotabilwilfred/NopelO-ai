import "server-only";
import { and, eq, gte, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { exerciseAttempts, submissions } from "@/db/schema";
import { bestStreak, currentStreak, dayKey, lastSevenDays } from "./streakMath";

export type Activity = {
  days: Set<string>;
  streak: number;
  best: number;
  week: { key: string; label: string; count: number }[];
  /** Submissions in the last seven days. */
  weekSubmitted: number;
  weekAccepted: number;
  /** Concepts with an accepted submission in the last seven days. */
  weekConcepts: number;
};

/** Any graded submit, by-hand check or quiz counts as practice for that day. */
export async function getActivity(userId: string, now = new Date()): Promise<Activity> {
  const db = getDb();
  const weekAgo = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6));
  const [subDays, exDays, week] = await Promise.all([
    db
      .select({ d: sql<string>`to_char(${submissions.createdAt} at time zone 'UTC', 'YYYY-MM-DD')`, n: sql<number>`count(*)::int` })
      .from(submissions)
      .where(eq(submissions.userId, userId))
      .groupBy(sql`1`),
    db
      .select({ d: sql<string>`to_char(${exerciseAttempts.createdAt} at time zone 'UTC', 'YYYY-MM-DD')`, n: sql<number>`count(*)::int` })
      .from(exerciseAttempts)
      .where(eq(exerciseAttempts.userId, userId))
      .groupBy(sql`1`),
    db
      .select({
        submitted: sql<number>`count(*)::int`,
        accepted: sql<number>`(count(*) filter (where ${submissions.status} = 'accepted'))::int`,
        concepts: sql<number>`count(distinct (${submissions.track} || '/' || ${submissions.concept})) filter (where ${submissions.status} = 'accepted')::int`,
      })
      .from(submissions)
      .where(and(eq(submissions.userId, userId), gte(submissions.createdAt, weekAgo))),
  ]);
  const counts = new Map<string, number>();
  for (const r of [...subDays, ...exDays]) counts.set(r.d, (counts.get(r.d) ?? 0) + r.n);
  const days = new Set(counts.keys());
  return {
    days,
    streak: currentStreak(days, now),
    best: bestStreak(days),
    week: lastSevenDays(counts, now),
    weekSubmitted: week[0]?.submitted ?? 0,
    weekAccepted: week[0]?.accepted ?? 0,
    weekConcepts: week[0]?.concepts ?? 0,
  };
}

export { dayKey };
