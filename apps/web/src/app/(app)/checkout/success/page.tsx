import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getAccess, settlePayment } from "@/lib/billing";
import { PaystackError } from "@/lib/paystack";

export const metadata = { title: "Payment | NopelO", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Paystack sends the learner back here. We ask Paystack what happened instead of trusting the URL. */
export default async function CheckoutSuccess({ searchParams }: { searchParams: Promise<{ reference?: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");
  const { reference } = await searchParams;
  let state: "paid" | "pending" | "failed" | "unknown" = "unknown";
  if (reference && /^nop_[0-9a-f]{32}$/.test(reference)) {
    try {
      const r = await settlePayment(reference);
      state = r === "already" ? "paid" : r;
    } catch (e) {
      if (!(e instanceof PaystackError)) throw e;
      state = "pending";
    }
  }
  const access = await getAccess(session.user.id);
  if (access.pro && state !== "failed") state = "paid";
  const name = (session.user.name ?? "").split(" ")[0] || "there";
  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: "64px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
      {state === "paid" ? (
        <>
          <h1 style={{ margin: 0, fontSize: 34 }}>You&apos;re on Pro, {name}</h1>
          <p className="muted" style={{ margin: 0 }}>
            {access.lifetime ? "Pro is yours for life." : access.until ? `Pro runs until ${access.until.toISOString().slice(0, 10)}.` : "Pro is on."} All fourteen tracks and the tutor are open.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/learn" className="btn btn-primary">Continue learning</Link>
            <Link href="/dashboard" className="btn btn-secondary">Dashboard</Link>
          </div>
        </>
      ) : state === "pending" ? (
        <>
          <h1 style={{ margin: 0, fontSize: 30 }}>Waiting for your payment</h1>
          <p className="muted" style={{ margin: 0 }}>Paystack has not confirmed it yet. Bank transfers can take a few hours. Pro turns on by itself as soon as it arrives; you can close this page.</p>
          <Link href="/dashboard" className="btn btn-secondary" style={{ alignSelf: "flex-start" }}>Dashboard</Link>
        </>
      ) : (
        <>
          <h1 style={{ margin: 0, fontSize: 30 }}>The payment did not go through</h1>
          <p className="muted" style={{ margin: 0 }}>You were not charged. You can try again, with the same or another payment method.</p>
          <Link href="/checkout" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>Try again</Link>
        </>
      )}
    </main>
  );
}
