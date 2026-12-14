import "server-only";
import { and, eq, gt, lte, ne, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { payments, renewalNotices, users } from "@/db/schema";
import { sendEmail } from "./email";
import { RENEWAL_REMINDER_DAYS, TRIAL_PLAN } from "./plans";

function siteUrl(): string {
  return (process.env.AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

/**
 * Emails learners whose Pro ends within a few days, once per end date. Lifetime owners and learners
 * who already paid for more time are skipped. Safe to run as often as you like.
 */
export async function sendRenewalReminders(now = new Date()): Promise<{ sent: number; failed: number }> {
  const db = getDb();
  const soon = new Date(now.getTime() + RENEWAL_REMINDER_DAYS * 86_400_000);
  // Each learner's latest end date across paid rows, with a flag if they own lifetime.
  const rows = await db
    .select({ userId: payments.userId, until: sql<Date>`max(${payments.accessUntil})`, lifetime: sql<boolean>`bool_or(${payments.plan} = 'lifetime')` })
    .from(payments)
    .where(and(eq(payments.status, "paid"), ne(payments.plan, TRIAL_PLAN)))
    .groupBy(payments.userId)
    .having(and(gt(sql`max(${payments.accessUntil})`, now), lte(sql`max(${payments.accessUntil})`, soon)));
  let sent = 0;
  let failed = 0;
  for (const r of rows) {
    if (r.lifetime) continue;
    const until = new Date(r.until);
    const claimed = await db.insert(renewalNotices).values({ userId: r.userId, accessUntil: until }).onConflictDoNothing().returning({ userId: renewalNotices.userId });
    if (claimed.length === 0) continue;
    const [u] = await db.select({ email: users.email, name: users.name }).from(users).where(eq(users.id, r.userId));
    if (!u) continue;
    try {
      await sendEmail({
        to: u.email,
        subject: "Your NopelO Pro ends soon",
        text: [`Hi ${u.name},`, "", `Your Pro access ends on ${until.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}. It won't renew by itself, and you won't be charged unless you choose to pay.`, "", `To keep the Pro tracks open, add more time any time (it adds on top of what is left): ${siteUrl()}/settings#plan`, "", "Your progress is kept either way."].join("\n"),
      });
      sent++;
    } catch (e) {
      failed++;
      await db.delete(renewalNotices).where(and(eq(renewalNotices.userId, r.userId), eq(renewalNotices.accessUntil, until))); // try again next run
      console.error("renewal email failed:", e instanceof Error ? e.message : e);
    }
  }
  return { sent, failed };
}
