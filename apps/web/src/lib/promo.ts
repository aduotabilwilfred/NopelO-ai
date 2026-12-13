import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { payments, promoCodes } from "@/db/schema";
import { MAX_PROMO_PERCENT, discountedCents, normalizeCode } from "./plans";

export type PromoCheck =
  | { ok: true; code: string; percentOff: number; amountCents: number }
  | { ok: false; reason: "invalid" | "unknown" | "expired" | "used_up" | "already_used" };

/** Is this code usable by this learner for a price of `baseCents` right now? Does not use it up (settling a payment does). */
export async function checkPromo(raw: unknown, userId: string, baseCents: number): Promise<PromoCheck> {
  const code = normalizeCode(raw);
  if (!code) return { ok: false, reason: "invalid" };
  const db = getDb();
  const [row] = await db.select().from(promoCodes).where(eq(promoCodes.code, code));
  if (!row || !row.active) return { ok: false, reason: "unknown" };
  if (row.expiresAt && row.expiresAt.getTime() <= Date.now()) return { ok: false, reason: "expired" };
  if (row.maxUses !== null && row.uses >= row.maxUses) return { ok: false, reason: "used_up" };
  const [mine] = await db.select({ n: sql<number>`count(*)::int` }).from(payments).where(and(eq(payments.userId, userId), eq(payments.promoCode, code), eq(payments.status, "paid")));
  if ((mine?.n ?? 0) > 0) return { ok: false, reason: "already_used" };
  return { ok: true, code, percentOff: row.percentOff, amountCents: discountedCents(baseCents, row.percentOff) };
}

export const PROMO_MESSAGES: Record<string, string> = {
  invalid: "That doesn’t look like a code.",
  unknown: "We don’t know that code.",
  expired: "That code has expired.",
  used_up: "That code has been used up.",
  already_used: "You have already used that code.",
};

export async function createPromo(input: { code: string; percentOff: number; maxUses: number | null; expiresAt: Date | null; note: string | null }): Promise<"ok" | "invalid" | "exists"> {
  const code = normalizeCode(input.code);
  if (!code || !Number.isInteger(input.percentOff) || input.percentOff < 1 || input.percentOff > MAX_PROMO_PERCENT) return "invalid";
  if (input.maxUses !== null && (!Number.isInteger(input.maxUses) || input.maxUses < 1)) return "invalid";
  const done = await getDb().insert(promoCodes).values({ code, percentOff: input.percentOff, maxUses: input.maxUses, expiresAt: input.expiresAt, note: input.note }).onConflictDoNothing().returning({ code: promoCodes.code });
  return done.length ? "ok" : "exists";
}

export const listPromos = () => getDb().select().from(promoCodes).orderBy(desc(promoCodes.createdAt));
export const setPromoActive = (code: string, active: boolean) => getDb().update(promoCodes).set({ active }).where(eq(promoCodes.code, code));
