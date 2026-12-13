import { NextResponse } from "next/server";
import { settlePayment } from "@/lib/billing";
import { PaystackError, validSignature } from "@/lib/paystack";

/** Paystack calls this when a charge succeeds. The signature proves it came from Paystack; settling re-checks the charge with Paystack anyway. */
export async function POST(request: Request) {
  const raw = await request.text();
  let ok = false;
  try {
    ok = validSignature(raw, request.headers.get("x-paystack-signature"));
  } catch (e) {
    if (e instanceof PaystackError) return NextResponse.json({ error: "not_configured" }, { status: 503 });
    throw e;
  }
  if (!ok) return NextResponse.json({ error: "bad_signature" }, { status: 401 });
  const event = JSON.parse(raw) as { event?: string; data?: { reference?: string } };
  if (event.event === "charge.success" && typeof event.data?.reference === "string") {
    try {
      await settlePayment(event.data.reference);
    } catch (e) {
      console.error("settle failed:", e instanceof Error ? e.message : e);
      return NextResponse.json({ error: "retry" }, { status: 500 }); // Paystack retries on non-200
    }
  }
  return NextResponse.json({ ok: true });
}
