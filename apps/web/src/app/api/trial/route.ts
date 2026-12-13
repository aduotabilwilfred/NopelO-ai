import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { startTrial } from "@/lib/billing";

/** Starts the one-time 7-day Pro trial. No card is asked for. */
export async function POST() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "sign_in" }, { status: 401 });
  const started = await startTrial(session.user.id);
  if (!started) return NextResponse.json({ error: "not_eligible" }, { status: 409 });
  return NextResponse.json({ ok: true });
}
