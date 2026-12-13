import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { discussionReplies, discussionReports, discussionThreads, users } from "@/db/schema";

/** Moderators are listed by email in ADMIN_EMAILS (comma separated). Nobody is a moderator by default. */
export function isModerator(email: string | null | undefined): boolean {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  return list.includes(email.toLowerCase());
}

export type ReportedPost = { id: string; kind: "thread" | "reply"; reports: number; author: string; body: string; title: string | null; track: string; concept: string; createdAt: Date };

/** Everything at least one learner reported, most reported first. */
export async function reportedPosts(): Promise<ReportedPost[]> {
  const db = getDb();
  const counts = await db.select({ id: discussionReports.targetId, n: sql<number>`count(*)::int` }).from(discussionReports).groupBy(discussionReports.targetId);
  if (counts.length === 0) return [];
  const ids = counts.map((c) => c.id);
  const n = new Map(counts.map((c) => [c.id, c.n]));
  const threads = await db
    .select({ id: discussionThreads.id, title: discussionThreads.title, body: discussionThreads.body, track: discussionThreads.track, concept: discussionThreads.concept, createdAt: discussionThreads.createdAt, name: users.name })
    .from(discussionThreads).innerJoin(users, eq(users.id, discussionThreads.userId)).where(inArray(discussionThreads.id, ids));
  const replies = await db
    .select({ id: discussionReplies.id, body: discussionReplies.body, createdAt: discussionReplies.createdAt, name: users.name, track: discussionThreads.track, concept: discussionThreads.concept })
    .from(discussionReplies).innerJoin(users, eq(users.id, discussionReplies.userId)).innerJoin(discussionThreads, eq(discussionThreads.id, discussionReplies.threadId)).where(inArray(discussionReplies.id, ids));
  const out: ReportedPost[] = [
    ...threads.map((t) => ({ id: t.id, kind: "thread" as const, reports: n.get(t.id) ?? 0, author: t.name, body: t.body, title: t.title, track: t.track, concept: t.concept, createdAt: t.createdAt })),
    ...replies.map((r) => ({ id: r.id, kind: "reply" as const, reports: n.get(r.id) ?? 0, author: r.name, body: r.body, title: null, track: r.track, concept: r.concept, createdAt: r.createdAt })),
  ];
  return out.sort((a, b) => b.reports - a.reports || b.createdAt.getTime() - a.createdAt.getTime());
}

/** Keep the post: clear its reports so it shows again. */
export async function dismissReports(targetId: string): Promise<void> {
  await getDb().delete(discussionReports).where(eq(discussionReports.targetId, targetId));
}

/** Take the post down for good (a thread takes its replies with it); its reports go too. */
export async function removeAsModerator(targetId: string): Promise<void> {
  const db = getDb();
  const t = await db.delete(discussionThreads).where(eq(discussionThreads.id, targetId)).returning({ id: discussionThreads.id });
  if (t.length === 0) await db.delete(discussionReplies).where(and(eq(discussionReplies.id, targetId)));
  await db.delete(discussionReports).where(eq(discussionReports.targetId, targetId));
}

