import { NextResponse } from "next/server";
import { z } from "zod";
import { slugSchema } from "@nopelo/content-schema";
import { auth } from "@/auth";
import { clearTutorChat, getTutorChat } from "@/lib/tutorChats";

const query = z.object({ track: slugSchema, concept: slugSchema });

/** The saved tutor chat for one concept. */
export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "sign_in" }, { status: 401 });
  const url = new URL(request.url);
  const parsed = query.safeParse({ track: url.searchParams.get("track"), concept: url.searchParams.get("concept") });
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  return NextResponse.json({ messages: await getTutorChat(session.user.id, parsed.data.track, parsed.data.concept) });
}

/** Clears the saved chat for one concept. */
export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "sign_in" }, { status: 401 });
  const parsed = query.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  await clearTutorChat(session.user.id, parsed.data.track, parsed.data.concept);
  return NextResponse.json({ ok: true });
}
