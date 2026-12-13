import { NextResponse } from "next/server";
import { z } from "zod";
import { slugSchema } from "@nopelo/content-schema";
import { auth } from "@/auth";
import { addItem, createList, deleteList, getStudyLists, removeItem } from "@/lib/studyLists";
import { cleanListName } from "@/lib/studyListsMath";

/** A learner's own study lists. Curated lists are read-only and are not handled here. */
const uuid = z.string().uuid();
const bodySchema = z.union([
  z.object({ action: z.literal("create"), name: z.string().max(200), track: slugSchema.optional(), concept: slugSchema.optional() }),
  z.object({ action: z.literal("delete"), listId: uuid }),
  z.object({ action: z.literal("add"), listId: uuid, track: slugSchema, concept: slugSchema }),
  z.object({ action: z.literal("remove"), listId: uuid, track: slugSchema, concept: slugSchema }),
]);

const STATUS = { limit: 409, not_found: 404, invalid: 400 } as const;

/** Which of the learner's lists already hold this concept, for the save menu. */
export async function GET(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "sign_in" }, { status: 401 });
  const url = new URL(request.url);
  const track = url.searchParams.get("track") ?? "";
  const concept = url.searchParams.get("concept") ?? "";
  if (!slugSchema.safeParse(track).success || !slugSchema.safeParse(concept).success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const lists = (await getStudyLists(session.user.id)).filter((l) => l.kind === "mine");
  return NextResponse.json({ lists: lists.map((l) => ({ id: l.id, title: l.title, count: l.items.length, has: l.items.some((i) => i.track === track && i.concept === concept) })) });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "sign_in" }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const b = parsed.data;
  const userId = session.user.id;
  let result;
  if (b.action === "create") {
    const name = cleanListName(b.name);
    if (!name) return NextResponse.json({ error: "invalid" }, { status: 400 });
    result = await createList(userId, name);
    if (result.ok && b.track && b.concept && result.id) result = { ...(await addItem(userId, result.id, b.track, b.concept)), id: result.id } as typeof result;
  } else if (b.action === "delete") result = await deleteList(userId, b.listId);
  else if (b.action === "add") result = await addItem(userId, b.listId, b.track, b.concept);
  else result = await removeItem(userId, b.listId, b.track, b.concept);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: STATUS[result.error] });
  return NextResponse.json({ ok: true, id: "id" in result ? result.id : undefined });
}
