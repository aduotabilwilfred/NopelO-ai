import "server-only";
import { randomUUID } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { payments, users } from "@/db/schema";
import { sendEmail } from "./email";
import { PLANS, accessFrom, amountInCents, extendUntil, isPlanId, type Access, type PlanId } from "./plans";
import { initializeTransaction, verifyTransaction } from "./paystack";

export async function getAccess(userId: string | null | undefined): Promise<Access> {
  if (!userId) return { pro: false, lifetime: false, until: null };
  const rows = await getDb().select({ plan: payments.plan, accessUntil: payments.accessUntil }).from(payments).where(and(eq(payments.userId, userId), eq(payments.status, "paid")));
  return accessFrom(rows.filter((r): r is { plan: PlanId; accessUntil: Date | null } => isPlanId(r.plan)), new Date());
}

function siteUrl(): string {
  return (process.env.AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

/** Records a pending payment and asks Paystack for its hosted checkout page. Card and mobile money details are typed there, never here. */
export async function startCheckout(user: { id: string; email: string }, plan: PlanId): Promise<string> {
  const reference = `nop_${randomUUID().replace(/-/g, "")}`;
  const amountCents = amountInCents(plan);
  await getDb().insert(payments).values({ userId: user.id, reference, plan, amountCents, currency: "USD" });
  const tx = await initializeTransaction({ email: user.email, amountCents, currency: "USD", reference, callbackUrl: `${siteUrl()}/checkout/success?reference=${reference}`, plan });
  return tx.authorization_url;
}

export type Settled = "paid" | "already" | "pending" | "failed" | "unknown";

/**
 * Turns a pending payment into access. Safe to call many times (the webhook and the success page both do):
 * only the first call that sees a verified, matching charge flips the row. Paystack's own record is the source of truth.
 */
export async function settlePayment(reference: string): Promise<Settled> {
  const db = getDb();
  const [row] = await db.select().from(payments).where(eq(payments.reference, reference));
  if (!row || !isPlanId(row.plan)) return "unknown";
  if (row.status === "paid") return "already";
  const tx = await verifyTransaction(reference);
  if (tx.status !== "success") return tx.status === "failed" || tx.status === "abandoned" ? "failed" : "pending";
  if (tx.amount !== row.amountCents || tx.currency !== row.currency) return "failed";

  return db.transaction(async (db2) => {
    const prior = await db2.select({ plan: payments.plan, accessUntil: payments.accessUntil }).from(payments).where(and(eq(payments.userId, row.userId), eq(payments.status, "paid")));
    const current = accessFrom(prior.filter((r): r is { plan: PlanId; accessUntil: Date | null } => isPlanId(r.plan)), new Date());
    const now = new Date();
    const done = await db2
      .update(payments)
      .set({ status: "paid", paidAt: now, accessUntil: extendUntil(row.plan as PlanId, current.until, now) })
      .where(and(eq(payments.id, row.id), eq(payments.status, "pending")))
      .returning({ id: payments.id });
    return done.length > 0 ? "paid" : "already";
  }).then(async (result) => {
    if (result === "paid") await sendReceipt(row.userId, row.plan as PlanId, row.reference);
    return result;
  });
}

/** A short receipt. Best effort: a failed email never undoes a payment. */
async function sendReceipt(userId: string, plan: PlanId, reference: string): Promise<void> {
  try {
    const [u] = await getDb().select({ email: users.email, name: users.name }).from(users).where(eq(users.id, userId));
    if (!u) return;
    const p = PLANS[plan];
    await sendEmail({
      to: u.email,
      subject: "Your NopelO Pro receipt",
      text: [`Hi ${u.name},`, "", `Thank you. NopelO Pro (${p.label}) is on. We charged $${p.usd}.00 USD.`, `Reference: ${reference}`, "", "Each payment buys a fixed period and does not renew by itself.", "", "Questions? Reply to this email."].join("\n"),
    });
  } catch (e) {
    console.error("receipt email failed:", e instanceof Error ? e.message : e);
  }
}

export type PaymentRow = { reference: string; plan: PlanId; amountCents: number; currency: string; paidAt: Date; accessUntil: Date | null };

/** The learner's settled payments, newest first, for the billing page. */
export async function paymentHistory(userId: string): Promise<PaymentRow[]> {
  const rows = await getDb().select().from(payments).where(and(eq(payments.userId, userId), eq(payments.status, "paid"))).orderBy(desc(payments.paidAt));
  return rows.filter((r) => isPlanId(r.plan) && r.paidAt).map((r) => ({ reference: r.reference, plan: r.plan as PlanId, amountCents: r.amountCents, currency: r.currency, paidAt: r.paidAt!, accessUntil: r.accessUntil }));
}
