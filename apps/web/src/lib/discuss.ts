import "server-only";
import { and, asc, desc, eq, gt, inArray, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { discussionReplies, discussionReports, discussionThreads, discussionVotes, submissions, users } from "@/db/schema";
import type { HubRow } from "./discussHubMath";
import { cleanBody, cleanTitle, displayName, isHidden, looksLikeSolution, POSTS_PER_HOUR, sortThreads } from "./discussMath";

export type ReplyView = { id: string; author: string; mine: boolean; body: string; createdAt: Date; underReview: boolean };
export type ThreadView = {
  id: string;
  author: string;
  mine: boolean;
  title: string;
  body: string;
  createdAt: Date;
  votes: number;
  voted: boolean;
  underReview: boolean;
  replies: ReplyView[];
};

/** Everyone sees a thread unless enough learners reported it; its author still sees it, marked as under review. */
export async function getThreads(userId: string | null, track: string, concept: string, sort: "new" | "top"): Promise<ThreadView[]> {
  const db = getDb();
  const threads = await db
    .select({ id: discussionThreads.id, userId: discussionThreads.userId, title: discussionThreads.title, body: discussionThreads.body, createdAt: discussionThreads.createdAt, name: users.name })
    .from(discussionThreads)
    .innerJoin(users, eq(users.id, discussionThreads.userId))
    .where(and(eq(discussionThreads.track, track), eq(discussionThreads.concept, concept)))
    .orderBy(desc(discussionThreads.createdAt))
    .limit(100);
  if (threads.length === 0) return [];
  const ids = threads.map((t) => t.id);
  const replies = await db
    .select({ id: discussionReplies.id, threadId: discussionReplies.threadId, userId: discussionReplies.userId, body: discussionReplies.body, createdAt: discussionReplies.createdAt, name: users.name })
    .from(discussionReplies)
    .innerJoin(users, eq(users.id, discussionReplies.userId))
    .where(inArray(discussionReplies.threadId, ids))
    .orderBy(asc(discussionReplies.createdAt));
  const targets = [...ids, ...replies.map((r) => r.id)];
  const [votes, reports] = await Promise.all([
    db.select({ threadId: discussionVotes.threadId, userId: discussionVotes.userId }).from(discussionVotes).where(inArray(discussionVotes.threadId, ids)),
    db.select({ targetId: discussionReports.targetId, n: sql<number>`count(*)::int` }).from(discussionReports).where(inArray(discussionReports.targetId, targets)).groupBy(discussionReports.targetId),
  ]);
  const reported = new Map(reports.map((r) => [r.targetId, r.n]));
  const views: ThreadView[] = [];
  for (const t of threads) {
    const hidden = isHidden(reported.get(t.id) ?? 0);
    const mine = userId === t.userId;
    if (hidden && !mine) continue;
    const mineReplies: ReplyView[] = [];
    for (const r of replies.filter((x) => x.threadId === t.id)) {
      const rHidden = isHidden(reported.get(r.id) ?? 0);
      const rMine = userId === r.userId;
      if (rHidden && !rMine) continue;
      mineReplies.push({ id: r.id, author: displayName(r.name), mine: rMine, body: r.body, createdAt: r.createdAt, underReview: rHidden });
    }
    const v = votes.filter((x) => x.threadId === t.id);
    views.push({ id: t.id, author: displayName(t.name), mine, title: t.title, body: t.body, createdAt: t.createdAt, votes: v.length, voted: userId ? v.some((x) => x.userId === userId) : false, underReview: hidden, replies: mineReplies });
  }
  return sortThreads(views, sort);
}

export async function countThreads(track: string, concept: string): Promise<number> {
  const [row] = await getDb().select({ n: sql<number>`count(*)::int` }).from(discussionThreads).where(and(eq(discussionThreads.track, track), eq(discussionThreads.concept, concept)));
  return row.n;
}

export async function hasSolved(userId: string, track: string, concept: string): Promise<boolean> {
  const rows = await getDb()
    .select({ id: submissions.id })
    .from(submissions)
    .where(and(eq(submissions.userId, userId), eq(submissions.track, track), eq(submissions.concept, concept), eq(submissions.status, "accepted")))
    .limit(1);
  return rows.length > 0;
}

export type PostError = "invalid" | "solution" | "slow_down" | "not_found";
export type PostResult = { ok: true; id?: string } | { ok: false; error: PostError };

async function underLimit(userId: string): Promise<boolean> {
  const since = new Date(Date.now() - 3_600_000);
  const db = getDb();
  const [[t], [r]] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(discussionThreads).where(and(eq(discussionThreads.userId, userId), gt(discussionThreads.createdAt, since))),
    db.select({ n: sql<number>`count(*)::int` }).from(discussionReplies).where(and(eq(discussionReplies.userId, userId), gt(discussionReplies.createdAt, since))),
  ]);
  return t.n + r.n < POSTS_PER_HOUR;
}

/** Full solutions are held back until the learner has solved the problem themselves. */
async function allowed(userId: string, track: string, concept: string, body: string): Promise<PostError | null> {
  if (!(await underLimit(userId))) return "slow_down";
  if (looksLikeSolution(body) && !(await hasSolved(userId, track, concept))) return "solution";
  return null;
}

export async function postThread(userId: string, track: string, concept: string, rawTitle: string, rawBody: string): Promise<PostResult> {
  const title = cleanTitle(rawTitle);
  const body = cleanBody(rawBody);
  if (!title || !body) return { ok: false, error: "invalid" };
  const err = await allowed(userId, track, concept, `${title}\n${body}`);
  if (err) return { ok: false, error: err };
  const [row] = await getDb().insert(discussionThreads).values({ userId, track, concept, title, body }).returning({ id: discussionThreads.id });
  return { ok: true, id: row.id };
}

export async function postReply(userId: string, threadId: string, rawBody: string): Promise<PostResult> {
  const body = cleanBody(rawBody);
  if (!body) return { ok: false, error: "invalid" };
  const [thread] = await getDb().select().from(discussionThreads).where(eq(discussionThreads.id, threadId));
  if (!thread) return { ok: false, error: "not_found" };
  const err = await allowed(userId, thread.track, thread.concept, body);
  if (err) return { ok: false, error: err };
  const [row] = await getDb().insert(discussionReplies).values({ threadId, userId, body }).returning({ id: discussionReplies.id });
  return { ok: true, id: row.id };
}

/** Adds the upvote, or takes it back if it is already there. Your own thread cannot be upvoted by you. */
export async function toggleVote(userId: string, threadId: string): Promise<PostResult> {
  const db = getDb();
  const [thread] = await db.select().from(discussionThreads).where(eq(discussionThreads.id, threadId));
  if (!thread || thread.userId === userId) return { ok: false, error: thread ? "invalid" : "not_found" };
  const removed = await db.delete(discussionVotes).where(and(eq(discussionVotes.threadId, threadId), eq(discussionVotes.userId, userId))).returning({ id: discussionVotes.threadId });
  if (removed.length === 0) await db.insert(discussionVotes).values({ threadId, userId }).onConflictDoNothing();
  return { ok: true };
}

export async function reportPost(userId: string, targetId: string): Promise<PostResult> {
  const db = getDb();
  const [t] = await db.select({ userId: discussionThreads.userId }).from(discussionThreads).where(eq(discussionThreads.id, targetId));
  const [r] = t ? [] : await db.select({ userId: discussionReplies.userId }).from(discussionReplies).where(eq(discussionReplies.id, targetId));
  const owner = t ?? r;
  if (!owner) return { ok: false, error: "not_found" };
  if (owner.userId === userId) return { ok: false, error: "invalid" };
  await db.insert(discussionReports).values({ targetId, userId }).onConflictDoNothing();
  return { ok: true };
}

/** Only the author can delete, and a thread takes its replies and votes with it. */
export async function removePost(userId: string, targetId: string): Promise<PostResult> {
  const db = getDb();
  const t = await db.delete(discussionThreads).where(and(eq(discussionThreads.id, targetId), eq(discussionThreads.userId, userId))).returning({ id: discussionThreads.id });
  if (t.length > 0) return { ok: true };
  const r = await db.delete(discussionReplies).where(and(eq(discussionReplies.id, targetId), eq(discussionReplies.userId, userId))).returning({ id: discussionReplies.id });
  return r.length > 0 ? { ok: true } : { ok: false, error: "not_found" };
}

/** Every visible thread across all concepts (newest 500), with reply and vote counts, for the Discuss hub. Threads reported enough times are hidden except from their author. */
export async function hubRows(userId: string | null): Promise<HubRow[]> {
  const db = getDb();
  const threads = await db
    .select({ id: discussionThreads.id, userId: discussionThreads.userId, track: discussionThreads.track, concept: discussionThreads.concept, title: discussionThreads.title, createdAt: discussionThreads.createdAt, name: users.name })
    .from(discussionThreads)
    .innerJoin(users, eq(users.id, discussionThreads.userId))
    .orderBy(desc(discussionThreads.createdAt))
    .limit(500);
  if (threads.length === 0) return [];
  const ids = threads.map((t) => t.id);
  const [replies, votes, reports] = await Promise.all([
    db.select({ id: discussionReplies.threadId, n: sql<number>`count(*)::int` }).from(discussionReplies).where(inArray(discussionReplies.threadId, ids)).groupBy(discussionReplies.threadId),
    db.select({ id: discussionVotes.threadId, n: sql<number>`count(*)::int` }).from(discussionVotes).where(inArray(discussionVotes.threadId, ids)).groupBy(discussionVotes.threadId),
    db.select({ id: discussionReports.targetId, n: sql<number>`count(*)::int` }).from(discussionReports).where(inArray(discussionReports.targetId, ids)).groupBy(discussionReports.targetId),
  ]);
  const r = new Map(replies.map((x) => [x.id, x.n]));
  const v = new Map(votes.map((x) => [x.id, x.n]));
  const rep = new Map(reports.map((x) => [x.id, x.n]));
  return threads
    .filter((t) => !isHidden(rep.get(t.id) ?? 0) || t.userId === userId)
    .map((t) => ({ id: t.id, track: t.track, concept: t.concept, title: t.title, author: displayName(t.name), mine: t.userId === userId, createdAt: t.createdAt, votes: v.get(t.id) ?? 0, replies: r.get(t.id) ?? 0 }));
}
