import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getDb } from "@/db";
import { exerciseAttempts, submissions } from "@/db/schema";
import { getProfile } from "@/lib/profile";

/** Everything we hold about the signed-in learner, as one JSON download. Never includes the password hash. */
export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const db = getDb();
  const [profile, subs, attempts] = await Promise.all([
    getProfile(session.user.id),
    db.select().from(submissions).where(eq(submissions.userId, session.user.id)).orderBy(desc(submissions.createdAt)),
    db.select().from(exerciseAttempts).where(eq(exerciseAttempts.userId, session.user.id)).orderBy(desc(exerciseAttempts.createdAt)),
  ]);
  const body = JSON.stringify({ exportedAt: new Date().toISOString(), profile, submissions: subs.map(({ userId: _u, ...s }) => s), exerciseAttempts: attempts.map(({ userId: _u, ...a }) => a) }, null, 2);
  return new NextResponse(body, { headers: { "content-type": "application/json", "content-disposition": 'attachment; filename="nopelo-data.json"', "cache-control": "no-store" } });
}
