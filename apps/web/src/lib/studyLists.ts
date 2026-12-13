import "server-only";
import { and, asc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { studyListItems, studyLists } from "@/db/schema";
import { loadCatalog, loadStudyLists } from "./content";
import { colorFor, itemKey, MAX_ITEMS, MAX_LISTS, type ListColor } from "./studyListsMath";

export type StudyListView = {
  /** Curated lists use their slug; personal lists use a uuid. */
  id: string;
  kind: "curated" | "mine";
  title: string;
  summary: string;
  color: ListColor;
  items: { track: string; concept: string }[];
};

/** Curated lists first (they are the same for everyone), then the learner's own, newest last. Items that no longer exist are dropped. */
export async function getStudyLists(userId: string | null): Promise<StudyListView[]> {
  const [catalog, curated] = await Promise.all([loadCatalog(), loadStudyLists()]);
  const exists = new Set(catalog.flatMap((t) => t.modules.flatMap((m) => m.concepts.map((c) => itemKey(t.id, c.id)))));
  const live = (items: { track: string; concept: string }[]) => items.filter((i) => exists.has(itemKey(i.track, i.concept)));
  const out: StudyListView[] = curated.map((l) => ({ id: l.id, kind: "curated", title: l.title, summary: l.summary, color: l.color, items: live(l.items) }));
  if (!userId) return out;
  const db = getDb();
  const [lists, items] = await Promise.all([
    db.select().from(studyLists).where(eq(studyLists.userId, userId)).orderBy(asc(studyLists.createdAt)),
    db
      .select({ listId: studyListItems.listId, track: studyListItems.track, concept: studyListItems.concept })
      .from(studyListItems)
      .innerJoin(studyLists, eq(studyLists.id, studyListItems.listId))
      .where(eq(studyLists.userId, userId))
      .orderBy(asc(studyListItems.addedAt)),
  ]);
  const mine: StudyListView[] = lists.map((l, i) => ({
    id: l.id,
    kind: "mine",
    title: l.name,
    summary: "Your own list.",
    color: colorFor(i + 3),
    items: live(items.filter((x) => x.listId === l.id)),
  }));
  return [...mine, ...out];
}

export async function getStudyList(userId: string | null, id: string): Promise<StudyListView | null> {
  return (await getStudyLists(userId)).find((l) => l.id === id) ?? null;
}

export type ListResult = { ok: true; id?: string } | { ok: false; error: "limit" | "not_found" | "invalid" };

export async function createList(userId: string, name: string): Promise<ListResult> {
  const db = getDb();
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(studyLists).where(eq(studyLists.userId, userId));
  if (n >= MAX_LISTS) return { ok: false, error: "limit" };
  const [row] = await db.insert(studyLists).values({ userId, name }).returning({ id: studyLists.id });
  return { ok: true, id: row.id };
}

/** Only the owner can change a list: every statement checks the list belongs to this learner. */
async function owns(userId: string, listId: string): Promise<boolean> {
  const rows = await getDb().select({ id: studyLists.id }).from(studyLists).where(and(eq(studyLists.id, listId), eq(studyLists.userId, userId)));
  return rows.length > 0;
}

export async function deleteList(userId: string, listId: string): Promise<ListResult> {
  if (!(await owns(userId, listId))) return { ok: false, error: "not_found" };
  await getDb().delete(studyLists).where(and(eq(studyLists.id, listId), eq(studyLists.userId, userId)));
  return { ok: true };
}

export async function addItem(userId: string, listId: string, track: string, concept: string): Promise<ListResult> {
  if (!(await owns(userId, listId))) return { ok: false, error: "not_found" };
  const catalog = await loadCatalog();
  if (!catalog.some((t) => t.id === track && t.modules.some((m) => m.concepts.some((c) => c.id === concept)))) return { ok: false, error: "invalid" };
  const db = getDb();
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(studyListItems).where(eq(studyListItems.listId, listId));
  if (n >= MAX_ITEMS) return { ok: false, error: "limit" };
  await db.insert(studyListItems).values({ listId, track, concept }).onConflictDoNothing();
  return { ok: true };
}

export async function removeItem(userId: string, listId: string, track: string, concept: string): Promise<ListResult> {
  if (!(await owns(userId, listId))) return { ok: false, error: "not_found" };
  await getDb().delete(studyListItems).where(and(eq(studyListItems.listId, listId), eq(studyListItems.track, track), eq(studyListItems.concept, concept)));
  return { ok: true };
}
