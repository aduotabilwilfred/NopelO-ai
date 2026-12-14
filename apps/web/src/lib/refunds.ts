import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { payments, refundRequests, users } from "@/db/schema";
import { sendEmail } from "./email";
import { isPlanId, PLANS, REFUND_WINDOW_DAYS, withinRefundWindow } from "./plans";
import { createRefund, PaystackError } from "./paystack";

export type RequestResult = "requested" | "not_found" | "not_refundable" | "window_closed" | "already_requested";

/** A learner asks for a refund of one of their own paid payments. A moderator decides. */
export async function requestRefund(userId: string, paymentId: string, reason: string): Promise<RequestResult> {
  const db = getDb();
  const [p] = await db.select().from(payments).where(and(eq(payments.id, paymentId), eq(payments.userId, userId)));
  if (!p) return "not_found";
  if (p.status !== "paid" || !isPlanId(p.plan) || p.amountCents <= 0 || !p.paidAt) return "not_refundable";
  if (!withinRefundWindow(p.paidAt, new Date())) return "window_closed";
  const made = await db.insert(refundRequests).values({ paymentId, userId, reason: reason.trim().slice(0, 500) || "No reason given" }).onConflictDoNothing().returning({ id: refundRequests.id });
  return made.length ? "requested" : "already_requested";
}

export type RefundItem = { id: string; status: string; reason: string; note: string | null; createdAt: Date; name: string; email: string; plan: string; amountCents: number; reference: string; paidAt: Date | null };

/** Open requests first (oldest first), then the handled ones. */
export async function listRefunds(): Promise<RefundItem[]> {
  const rows = await getDb()
    .select({ id: refundRequests.id, status: refundRequests.status, reason: refundRequests.reason, note: refundRequests.note, createdAt: refundRequests.createdAt, name: users.name, email: users.email, plan: payments.plan, amountCents: payments.amountCents, reference: payments.reference, paidAt: payments.paidAt })
    .from(refundRequests).innerJoin(payments, eq(payments.id, refundRequests.paymentId)).innerJoin(users, eq(users.id, refundRequests.userId))
    .orderBy(asc(refundRequests.createdAt));
  const open = (s: string) => s === "requested" || s === "failed";
  return [...rows.filter((r) => open(r.status)), ...rows.filter((r) => !open(r.status)).reverse()];
}

export type HandleResult = "refunded" | "declined" | "paystack_failed" | "not_found" | "already_handled";

/**
 * Approves a request: Paystack returns the money, the payment is marked refunded and the access it bought ends.
 * If Paystack refuses, nothing changes except the request is marked failed so a moderator can retry.
 */
export async function approveRefund(requestId: string, moderatorEmail: string): Promise<HandleResult> {
  const db = getDb();
  const [r] = await db.select({ id: refundRequests.id, status: refundRequests.status, paymentId: refundRequests.paymentId, userId: refundRequests.userId, reference: payments.reference, plan: payments.plan, amountCents: payments.amountCents }).from(refundRequests).innerJoin(payments, eq(payments.id, refundRequests.paymentId)).where(eq(refundRequests.id, requestId));
  if (!r) return "not_found";
  if (r.status !== "requested" && r.status !== "failed") return "already_handled";
  try {
    await createRefund(r.reference);
  } catch (e) {
    if (!(e instanceof PaystackError)) throw e;
    await db.update(refundRequests).set({ status: "failed", note: e.message.slice(0, 200), handledBy: moderatorEmail, handledAt: new Date() }).where(eq(refundRequests.id, requestId));
    return "paystack_failed";
  }
  const now = new Date();
  await db.transaction(async (tx) => {
    await tx.update(payments).set({ status: "refunded", accessUntil: now }).where(eq(payments.id, r.paymentId));
    await tx.update(refundRequests).set({ status: "refunded", note: null, handledBy: moderatorEmail, handledAt: now }).where(eq(refundRequests.id, requestId));
  });
  await notify(r.userId, "Your NopelO refund", (name) => [`Hi ${name},`, "", `We have refunded $${(r.amountCents / 100).toFixed(2)} USD for your ${isPlanId(r.plan) ? PLANS[r.plan].label : ""} NopelO Pro payment (${r.reference}).`, "It can take a few days to show on your card or mobile money statement. Pro access from that payment has ended; your progress is kept.", "", "Thank you for trying NopelO."].join("\n"));
  return "refunded";
}

export async function declineRefund(requestId: string, moderatorEmail: string, note: string): Promise<HandleResult> {
  const db = getDb();
  const [r] = await db.select({ status: refundRequests.status, userId: refundRequests.userId }).from(refundRequests).where(eq(refundRequests.id, requestId));
  if (!r) return "not_found";
  if (r.status !== "requested" && r.status !== "failed") return "already_handled";
  const clean = note.trim().slice(0, 300) || "This payment is not eligible for a refund.";
  await db.update(refundRequests).set({ status: "declined", note: clean, handledBy: moderatorEmail, handledAt: new Date() }).where(eq(refundRequests.id, requestId));
  await notify(r.userId, "About your NopelO refund request", (name) => [`Hi ${name},`, "", "We could not approve your refund request.", clean, "", "If you think this is a mistake, reply to this email."].join("\n"));
  return "declined";
}

async function notify(userId: string, subject: string, body: (name: string) => string): Promise<void> {
  try {
    const [u] = await getDb().select({ email: users.email, name: users.name }).from(users).where(eq(users.id, userId));
    if (u) await sendEmail({ to: u.email, subject, text: body(u.name) });
  } catch (e) {
    console.error("refund email failed:", e instanceof Error ? e.message : e);
  }
}

export { REFUND_WINDOW_DAYS };
