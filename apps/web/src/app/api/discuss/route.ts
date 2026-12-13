import { NextResponse } from "next/server";
import { z } from "zod";
import { slugSchema } from "@nopelo/content-schema";
import { auth } from "@/auth";
import { loadCatalog } from "@/lib/content";
import { postReply, postThread, removePost, reportPost, toggleVote, type PostError } from "@/lib/discuss";

const id = z.string().uuid();
const bodySchema = z.union([
  z.object({ action: z.literal("thread"), track: slugSchema, concept: slugSchema, title: z.string().max(400), body: z.string().max(10_000) }),
  z.object({ action: z.literal("reply"), threadId: id, body: z.string().max(10_000) }),
  z.object({ action: z.literal("vote"), threadId: id }),
  z.object({ action: z.literal("report"), targetId: id }),
  z.object({ action: z.literal("delete"), targetId: id }),
]);
const STATUS: Record<PostError, number> = { invalid: 400, solution: 422, slow_down: 429, not_found: 404 };

export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "sign_in" }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const b = parsed.data;
  const userId = session.user.id;
  let result;
  if (b.action === "thread") {
    const catalog = await loadCatalog();
    if (!catalog.some((t) => t.id === b.track && t.modules.some((m) => m.concepts.some((c) => c.id === b.concept)))) return NextResponse.json({ error: "not_found" }, { status: 404 });
    result = await postThread(userId, b.track, b.concept, b.title, b.body);
  } else if (b.action === "reply") result = await postReply(userId, b.threadId, b.body);
  else if (b.action === "vote") result = await toggleVote(userId, b.threadId);
  else if (b.action === "report") result = await reportPost(userId, b.targetId);
  else result = await removePost(userId, b.targetId);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: STATUS[result.error] });
  return NextResponse.json({ ok: true });
}
