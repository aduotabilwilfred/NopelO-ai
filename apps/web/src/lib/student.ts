import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { studentVerifications, users } from "@/db/schema";
import { generateResetToken, hashResetToken } from "@/auth/resetToken";
import { sendEmail } from "./email";
import { STUDENT_VALID_DAYS, isStudentEmail, studentActive } from "./studentMath";

const LINK_TTL_MS = 24 * 3600_000;
const COOLDOWN_MS = 60_000;

const extraDomains = () => (process.env.STUDENT_EMAIL_DOMAINS ?? "").split(",").map((d) => d.trim().toLowerCase()).filter(Boolean);
const siteUrl = () => (process.env.AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");

export type StartResult = "sent" | "not_school_email" | "too_soon" | "email_taken";

/** Emails a confirmation link to a school address. The discount starts only when the link is opened. */
export async function startStudentVerification(userId: string, rawEmail: string): Promise<StartResult> {
  const schoolEmail = rawEmail.trim().toLowerCase();
  if (!isStudentEmail(schoolEmail, extraDomains())) return "not_school_email";
  const db = getDb();
  const [existing] = await db.select().from(studentVerifications).where(eq(studentVerifications.userId, userId));
  if (existing && Date.now() - existing.createdAt.getTime() < COOLDOWN_MS) return "too_soon";
  const [taken] = await db.select({ userId: studentVerifications.userId }).from(studentVerifications).where(eq(studentVerifications.schoolEmail, schoolEmail));
  if (taken && taken.userId !== userId) return "email_taken";
  const token = generateResetToken();
  const values = { schoolEmail, tokenHash: hashResetToken(token), linkExpiresAt: new Date(Date.now() + LINK_TTL_MS), createdAt: new Date() };
  if (existing) {
    // The same address keeps its discount while the learner renews it. A new address has to be confirmed before it counts.
    const sameAddress = existing.schoolEmail === schoolEmail;
    await db.update(studentVerifications).set(sameAddress ? values : { ...values, verifiedAt: null, validUntil: null }).where(eq(studentVerifications.userId, userId));
  } else {
    await db.insert(studentVerifications).values({ userId, ...values });
  }
  const [u] = await db.select({ name: users.name }).from(users).where(eq(users.id, userId));
  await sendEmail({
    to: schoolEmail,
    subject: "Confirm your student email for NopelO",
    text: [`Hi ${u?.name ?? "there"},`, "", "Confirm this school address to get the student discount on NopelO Pro:", `${siteUrl()}/student/verify?token=${token}`, "", "The link works for 24 hours. If you did not ask for this, ignore this email."].join("\n"),
  });
  return "sent";
}

export type ConfirmResult = { ok: true; validUntil: Date } | { ok: false; reason: "invalid" | "expired" };

/** Possessing the link proves the learner can read mail at the school address. */
export async function confirmStudent(token: string): Promise<ConfirmResult> {
  if (!token || token.length > 200) return { ok: false, reason: "invalid" };
  const db = getDb();
  const [row] = await db.select().from(studentVerifications).where(eq(studentVerifications.tokenHash, hashResetToken(token)));
  if (!row) return { ok: false, reason: "invalid" };
  if (row.linkExpiresAt.getTime() <= Date.now()) {
    // Opening the same link twice is fine: the discount is already on.
    if (row.verifiedAt && row.validUntil && studentActive(row.validUntil, new Date())) return { ok: true, validUntil: row.validUntil };
    return { ok: false, reason: "expired" };
  }
  const now = new Date();
  const validUntil = new Date(now.getTime() + STUDENT_VALID_DAYS * 86_400_000);
  await db.update(studentVerifications).set({ verifiedAt: now, validUntil, linkExpiresAt: now }).where(eq(studentVerifications.userId, row.userId));
  return { ok: true, validUntil };
}

export async function studentStatus(userId: string | null | undefined): Promise<{ active: boolean; validUntil: Date | null; pendingEmail: string | null }> {
  if (!userId) return { active: false, validUntil: null, pendingEmail: null };
  const [row] = await getDb().select().from(studentVerifications).where(eq(studentVerifications.userId, userId));
  if (!row) return { active: false, validUntil: null, pendingEmail: null };
  return { active: studentActive(row.validUntil, new Date()), validUntil: row.validUntil, pendingEmail: row.verifiedAt ? null : row.schoolEmail };
}
