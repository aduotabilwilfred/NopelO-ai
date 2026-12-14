import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { recordHintUse } from "@/lib/hints";
import { HINT_KEY } from "@/lib/progressMath";

const body = z.object({ track: z.string().min(1).max(80), concept: z.string().min(1).max(80), key: z.string().regex(HINT_KEY) });

/** A learner opened a code hint (level 2 or 3). Costs 2 XP once, unless the concept is already solved. */
export async function POST(request: Request) {
  const session = await auth();
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  // Signed-out learners have no XP to spend, so opening a hint is free and nothing is recorded.
  if (!session?.user?.id) return NextResponse.json({ charged: 0 });
  const use = await recordHintUse(session.user.id, parsed.data.track, parsed.data.concept, parsed.data.key);
  return NextResponse.json({ charged: use.charged });
}
