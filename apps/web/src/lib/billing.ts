import "server-only";
import { randomUUID } from "node:crypto";
import { and, desc, eq, ne, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { payments, promoCodes, users } from "@/db/schema";
import { sendEmail } from "./email";
import { PLANS, TRIAL_DAYS, TRIAL_PLAN, accessFrom, amountInCents, extendUntil, isPlanId, type Access, type PlanId } from "./plans";
import { checkPromo, type PromoCheck } from "./promo";
import { studentStatus } from "./student";
import { studentDiscountCents, studentPlanEligible, trialEligibleFrom } from "./studentMath";

/** Stored as the promo code on payments that got the student price. It is not a real code, so no code use is counted. */
export const STUDENT_CODE = "STUDENT-VERIFIED";
import { initializeTransaction, verifyTransaction } from "./paystack";

export async function getAccess(userId: string | null | undefined): Promise<Access> {
  if (!userId) return { pro: false, lifetime: false, until: null };
  const rows = await getDb().select({ plan: payments.plan, accessUntil: payments.accessUntil }).from(payments).where(and(eq(payments.userId, userId), eq(payments.status, "paid")));
  return accessFrom(rows.filter(isAccessRow), new Date());
}

type AccessRow = { plan: PlanId | "trial"; accessUntil: Date | null };
const isAccessRow = (r: { plan: string; accessUntil: Date | null }): r is AccessRow => isPlanId(r.plan) || r.plan === TRIAL_PLAN;

/** A trial is for someone who has never paid and never had one. */
export async function trialEligible(userId: string | null | undefined): Promise<boolean> {
  if (!userId) return false;
  const rows = await getDb().select({ plan: payments.plan, status: payments.status }).from(payments).where(eq(payments.userId, userId));
  return trialEligibleFrom(rows);
}

/** Starts the 7-day trial with no card. Returns false if the learner is not eligible. */
export async function startTrial(userId: string): Promise<boolean> {
  if (!(await trialEligible(userId))) return false;
  const now = new Date();
  const done = await getDb()
    .insert(payments)
    .values({ userId, reference: `trial_${randomUUID().replace(/-/g, "")}`, plan: TRIAL_PLAN, amountCents: 0, status: "paid", paidAt: now, accessUntil: new Date(now.getTime() + TRIAL_DAYS * 86_400_000) })
    .onConflictDoNothing()
    .returning({ id: payments.id });
  return done.length > 0;
}

function siteUrl(): string {
  return (process.env.AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

/** Records a pending payment and asks Paystack for its hosted checkout page. Card and mobile money details are typed there, never here. */
export class PromoError extends Error {
  constructor(public reason: string) {
    super(reason);
  }
}

export async function startCheckout(user: { id: string; email: string }, plan: PlanId, promo?: string | null): Promise<string> {
  const reference = `nop_${randomUUID().replace(/-/g, "")}`;
  let amountCents = amountInCents(plan);
  let promoCode: string | null = null;
  if (promo) {
    const c: PromoCheck = await checkPromo(promo, user.id, amountCents);
    if (!c.ok) throw new PromoError(c.reason);
    amountCents = c.amountCents;
    promoCode = c.code;
  } else if (studentPlanEligible(plan) && (await studentStatus(user.id)).active) {
    amountCents = studentDiscountCents(amountCents);
    promoCode = STUDENT_CODE;
  }
  await getDb().insert(payments).values({ userId: user.id, reference, plan, amountCents, currency: "USD", promoCode });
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
  if (tx.status !== "success") {
    if (tx.status !== "failed" && tx.status !== "abandoned") return "pending";
    await db.update(payments).set({ status: "failed" }).where(and(eq(payments.id, row.id), eq(payments.status, "pending")));
    return "failed";
  }
  if (tx.amount !== row.amountCents || tx.currency !== row.currency) {
    await db.update(payments).set({ status: "failed" }).where(and(eq(payments.id, row.id), eq(payments.status, "pending")));
    return "failed";
  }

  return db.transaction(async (db2) => {
    const prior = await db2.select({ plan: payments.plan, accessUntil: payments.accessUntil }).from(payments).where(and(eq(payments.userId, row.userId), eq(payments.status, "paid")));
    const current = accessFrom(prior.filter(isAccessRow), new Date());
    const now = new Date();
    const done = await db2
      .update(payments)
      .set({ status: "paid", paidAt: now, accessUntil: extendUntil(row.plan as PlanId, current.until, now) })
      .where(and(eq(payments.id, row.id), eq(payments.status, "pending")))
      .returning({ id: payments.id });
    if (done.length > 0 && row.promoCode) await db2.update(promoCodes).set({ uses: sql`${promoCodes.uses} + 1` }).where(eq(promoCodes.code, row.promoCode));
    return done.length > 0 ? "paid" : "already";
  }).then(async (result) => {
    if (result === "paid") await sendReceipt(row.userId, row.plan as PlanId, row.reference, row.amountCents);
    return result;
  });
}

/** A short receipt. Best effort: a failed email never undoes a payment. */
async function sendReceipt(userId: string, plan: PlanId, reference: string, amountCents: number): Promise<void> {
  try {
    const [u] = await getDb().select({ email: users.email, name: users.name }).from(users).where(eq(users.id, userId));
    if (!u) return;
    const p = PLANS[plan];
    await sendEmail({
      to: u.email,
      subject: "Your NopelO Pro receipt",
      text: [`Hi ${u.name},`, "", `Thank you. NopelO Pro (${p.label}) is on. We charged $${(amountCents / 100).toFixed(2)} USD.`, `Reference: ${reference}`, "", "Each payment buys a fixed period and does not renew by itself. All payments are final and non-refundable.", "", "Questions? Reply to this email."].join("\n"),
    });
  } catch (e) {
    console.error("receipt email failed:", e instanceof Error ? e.message : e);
  }
}

export type PaymentRow = { reference: string; plan: PlanId; amountCents: number; currency: string; paidAt: Date; accessUntil: Date | null; promoCode: string | null };

/** The learner's settled payments, newest first, for the billing page. */
export async function paymentHistory(userId: string): Promise<PaymentRow[]> {
  const rows = await getDb().select().from(payments).where(and(eq(payments.userId, userId), eq(payments.status, "paid"))).orderBy(desc(payments.paidAt));
  return rows.filter((r) => isPlanId(r.plan) && r.paidAt).map((r) => ({ reference: r.reference, plan: r.plan as PlanId, amountCents: r.amountCents, currency: r.currency, paidAt: r.paidAt!, accessUntil: r.accessUntil, promoCode: r.promoCode }));
}

/** True when the learner's most recent checkout failed or was abandoned and nothing has been paid since. Drives a "try again" note. */
export async function lastPaymentFailed(userId: string): Promise<boolean> {
  const [latest] = await getDb().select({ status: payments.status, plan: payments.plan, createdAt: payments.createdAt }).from(payments).where(and(eq(payments.userId, userId), ne(payments.plan, TRIAL_PLAN))).orderBy(desc(payments.createdAt)).limit(1);
  return Boolean(latest && latest.status === "failed" && Date.now() - latest.createdAt.getTime() < 7 * 86_400_000);
}
