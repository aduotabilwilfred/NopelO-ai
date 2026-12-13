import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { amountInCents } from "@/lib/plans";
import { PROMO_MESSAGES, checkPromo } from "@/lib/promo";

const bodySchema = z.object({ code: z.string().max(40), plan: z.enum(["monthly", "yearly", "lifetime"]) });

/** Tells the checkout page what a code would take off. Nothing is used up until the payment settles. */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "sign_in" }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const c = await checkPromo(parsed.data.code, session.user.id, amountInCents(parsed.data.plan));
  if (!c.ok) return NextResponse.json({ ok: false, message: PROMO_MESSAGES[c.reason] }, { status: 200 });
  return NextResponse.json({ ok: true, code: c.code, percentOff: c.percentOff, amountCents: c.amountCents });
}
