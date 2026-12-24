import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getDb } from "@/db";
import { exerciseAttempts, interviewAnswers, interviews, reviewState, submissions, tutorMessages } from "@/db/schema";
import { getProfile } from "@/lib/profile";

/** Everything we hold about the signed-in learner, as one JSON download. Never includes the password hash. */
export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const db = getDb();
  const [profile, subs, attempts, chats, reviews, sessions, answers] = await Promise.all([
    getProfile(session.user.id),
    db.select().from(submissions).where(eq(submissions.userId, session.user.id)).orderBy(desc(submissions.createdAt)),
    db.select().from(exerciseAttempts).where(eq(exerciseAttempts.userId, session.user.id)).orderBy(desc(exerciseAttempts.createdAt)),
    db.select().from(tutorMessages).where(eq(tutorMessages.userId, session.user.id)).orderBy(tutorMessages.createdAt),
    db.select().from(reviewState).where(eq(reviewState.userId, session.user.id)),
    db.select().from(interviews).where(eq(interviews.userId, session.user.id)).orderBy(desc(interviews.startedAt)),
    db.select({ a: interviewAnswers }).from(interviewAnswers).innerJoin(interviews, eq(interviews.id, interviewAnswers.interviewId)).where(eq(interviews.userId, session.user.id)).orderBy(interviewAnswers.position),
  ]);
  const body = JSON.stringify({ exportedAt: new Date().toISOString(), profile, submissions: subs.map(({ userId: _u, ...s }) => s), exerciseAttempts: attempts.map(({ userId: _u, ...a }) => a), tutorMessages: chats.map(({ userId: _u, id: _i, ...c }) => c), reviewState: reviews.map(({ userId: _u, ...r }) => r), interviews: sessions.map(({ userId: _u, ...s }) => ({ ...s, answers: answers.filter(({ a }) => a.interviewId === s.id).map(({ a: { interviewId: _i, ...a } }) => a) })) }, null, 2);
  return new NextResponse(body, { headers: { "content-type": "application/json", "content-disposition": 'attachment; filename="nopelo-data.json"', "cache-control": "no-store" } });
}
