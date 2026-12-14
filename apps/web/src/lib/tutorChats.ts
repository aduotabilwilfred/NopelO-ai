import "server-only";
import { and, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { tutorMessages } from "@/db/schema";

export const KEEP_PER_CONCEPT = 60;
export const SHOW_ON_OPEN = 30;
export type SavedMessage = { role: "user" | "assistant"; content: string };

/** The latest messages on a concept, oldest first. */
export async function getTutorChat(userId: string, track: string, concept: string): Promise<SavedMessage[]> {
  const rows = await getDb()
    .select({ role: tutorMessages.role, content: tutorMessages.content })
    .from(tutorMessages)
    .where(and(eq(tutorMessages.userId, userId), eq(tutorMessages.track, track), eq(tutorMessages.concept, concept)))
    .orderBy(desc(tutorMessages.createdAt), desc(tutorMessages.id))
    .limit(SHOW_ON_OPEN);
  return rows.reverse().map((r) => ({ role: r.role === "assistant" ? "assistant" : "user", content: r.content }));
}

/** Saves one exchange (the learner's question and the tutor's reply), then drops anything older than the newest 60. */
export async function saveExchange(userId: string, track: string, concept: string, question: string, reply: string): Promise<void> {
  const db = getDb();
  const now = Date.now();
  await db.insert(tutorMessages).values([
    { userId, track, concept, role: "user", content: question, createdAt: new Date(now) },
    { userId, track, concept, role: "assistant", content: reply, createdAt: new Date(now + 1) },
  ]);
  const old = await db
    .select({ id: tutorMessages.id })
    .from(tutorMessages)
    .where(and(eq(tutorMessages.userId, userId), eq(tutorMessages.track, track), eq(tutorMessages.concept, concept)))
    .orderBy(desc(tutorMessages.createdAt), desc(tutorMessages.id))
    .offset(KEEP_PER_CONCEPT);
  if (old.length) await db.delete(tutorMessages).where(inArray(tutorMessages.id, old.map((o) => o.id)));
}

export async function clearTutorChat(userId: string, track: string, concept: string): Promise<void> {
  await getDb().delete(tutorMessages).where(and(eq(tutorMessages.userId, userId), eq(tutorMessages.track, track), eq(tutorMessages.concept, concept)));
}
