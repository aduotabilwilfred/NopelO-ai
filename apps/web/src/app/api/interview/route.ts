import { NextResponse } from "next/server";
import { z } from "zod";
import { slugSchema } from "@nopelo/content-schema";
import { auth } from "@/auth";
import { startInterview } from "@/lib/interview";

const body = z.object({ focus: slugSchema, level: z.enum(["easy", "medium", "hard"]) });

/** Starts an interview, or returns the one still open. */
export async function POST(request: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "sign_in_required" }, { status: 401 });
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const id = await startInterview(session.user.id, parsed.data.focus, parsed.data.level);
  if (!id) return NextResponse.json({ error: "focus_not_open" }, { status: 409 });
  return NextResponse.json({ id });
}
