import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { PromoError, startCheckout } from "@/lib/billing";
import { PaystackError } from "@/lib/paystack";

const bodySchema = z.object({ plan: z.enum(["monthly", "yearly", "lifetime"]), promo: z.string().max(40).optional() });

/** Starts a Pro payment and returns the Paystack page to send the learner to. */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) return NextResponse.json({ error: "sign_in" }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  try {
    const url = await startCheckout({ id: session.user.id, email: session.user.email }, parsed.data.plan, parsed.data.promo);
    return NextResponse.json({ url });
  } catch (e) {
    if (e instanceof PromoError) return NextResponse.json({ error: "promo_" + e.reason }, { status: 400 });
    if (e instanceof PaystackError) {
      console.error("paystack checkout failed:", e.message);
      return NextResponse.json({ error: "payments_unavailable" }, { status: 503 });
    }
    throw e;
  }
}
