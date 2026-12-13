import { NextResponse } from "next/server";
import { and, eq, gt, sql } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { getDb } from "@/db";
import { issueReports } from "@/db/schema";

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(80);
const bodySchema = z.object({
  track: slug,
  concept: slug,
  step: z.enum(["explain", "derivation", "by hand", "shapes", "code", "quiz"]),
  message: z.string().trim().min(5).max(1000),
  category: z.enum(["test_wrong", "unclear", "typo", "leaks_answer", "other"]).default("other"),
  code: z.string().max(20000).optional(),
});
const MAX_PER_HOUR = 10;

/** Learners tell us a step is wrong or confusing. Signed in only; ten an hour. */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "sign_in" }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const db = getDb();
  const [{ recent }] = await db
    .select({ recent: sql<number>`count(*)::int` })
    .from(issueReports)
    .where(and(eq(issueReports.userId, session.user.id), gt(issueReports.createdAt, new Date(Date.now() - 3_600_000))));
  if (recent >= MAX_PER_HOUR) return NextResponse.json({ error: "too_many" }, { status: 429 });
  await db.insert(issueReports).values({ userId: session.user.id, ...parsed.data });
  return NextResponse.json({ ok: true });
}
