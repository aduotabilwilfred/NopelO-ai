import { and, eq, gt, lt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { loginAttempts } from "@/db/schema";

/** Sign-in lockout: too many recent failures for one email, or from one network address. */
export const WINDOW_MS = 15 * 60 * 1000;
export const MAX_PER_EMAIL = 8;
export const MAX_PER_IP = 40;

export const emailKey = (email: string) => `email:${email}`;
export const ipKey = (ip: string) => `ip:${ip}`;

/** The first address in x-forwarded-for, which Render sets. Returns null when there is none. */
export function clientIp(headers: Headers | undefined): string | null {
  const raw = headers?.get("x-forwarded-for");
  const first = raw?.split(",")[0]?.trim();
  return first ? first.slice(0, 64) : null;
}

export function isLockedOut(emailFailures: number, ipFailures: number): boolean {
  return emailFailures >= MAX_PER_EMAIL || ipFailures >= MAX_PER_IP;
}

async function recentFailures(key: string, now: number): Promise<number> {
  const [row] = await getDb()
    .select({ n: sql<number>`count(*)::int` })
    .from(loginAttempts)
    .where(and(eq(loginAttempts.key, key), gt(loginAttempts.createdAt, new Date(now - WINDOW_MS))));
  return row.n;
}

export async function checkLockout(email: string, ip: string | null, now = Date.now()): Promise<boolean> {
  const [byEmail, byIp] = await Promise.all([recentFailures(emailKey(email), now), ip ? recentFailures(ipKey(ip), now) : 0]);
  return isLockedOut(byEmail, byIp);
}

export async function recordFailure(email: string, ip: string | null): Promise<void> {
  const db = getDb();
  await db.insert(loginAttempts).values([{ key: emailKey(email) }, ...(ip ? [{ key: ipKey(ip) }] : [])]);
  // Tidy up: anything older than a day can no longer matter.
  await db.delete(loginAttempts).where(lt(loginAttempts.createdAt, new Date(Date.now() - 24 * 60 * 60 * 1000)));
}

export async function clearFailures(email: string): Promise<void> {
  await getDb().delete(loginAttempts).where(eq(loginAttempts.key, emailKey(email)));
}
