import { NextResponse } from "next/server";
import { z } from "zod";
import { slugSchema } from "@nopelo/content-schema";
import { auth } from "@/auth";
import { isLocked } from "@/lib/gate";
import { blockedBy } from "@/lib/capstone";
import { hasPassed, loadEditorial, recordPeek } from "@/lib/editorial";

const bodySchema = z.object({ track: slugSchema, concept: slugSchema });

/** "Give up and read it": records the peek, then returns the editorial. A learner who already passed gets it with no peek recorded. */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "sign_in_required" }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const { track, concept } = parsed.data;
  if (await isLocked(track, session.user.id)) return NextResponse.json({ error: "pro_required" }, { status: 402 });
  // A capstone solution holds every earlier step too, so it stays closed until those are passed.
  if (await blockedBy(session.user.id, track, concept)) return NextResponse.json({ error: "earlier_step_first" }, { status: 409 });
  const editorial = await loadEditorial(track, concept);
  if (!editorial) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const passed = await hasPassed(session.user.id, track, concept);
  if (!passed) await recordPeek(session.user.id, track, concept);
  return NextResponse.json({ editorial, assisted: !passed });
}
