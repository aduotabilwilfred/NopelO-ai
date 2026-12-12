import "server-only";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { passwordResetTokens, users } from "@/db/schema";
import { sendEmail } from "@/lib/email";
import {
  MAX_RESET_REQUESTS_PER_HOUR,
  RESET_TOKEN_TTL_MS,
  generateResetToken,
  hashResetToken,
} from "./resetToken";

function siteUrl(): string {
  return (process.env.AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

/** Starts a reset for this email. Does nothing visible if the account does not exist or is rate limited. */
export async function requestPasswordReset(email: string): Promise<void> {
  const db = getDb();
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) return;

  const [{ recent }] = await db
    .select({ recent: sql<number>`count(*)::int` })
    .from(passwordResetTokens)
    .where(
      and(
        eq(passwordResetTokens.userId, user.id),
        gt(passwordResetTokens.createdAt, new Date(Date.now() - 60 * 60 * 1000)),
      ),
    );
  if (recent >= MAX_RESET_REQUESTS_PER_HOUR) return;

  // Only the newest link works: retire any earlier unused ones.
  await db
    .update(passwordResetTokens)
    .set({ usedAt: new Date() })
    .where(and(eq(passwordResetTokens.userId, user.id), isNull(passwordResetTokens.usedAt)));

  const token = generateResetToken();
  await db.insert(passwordResetTokens).values({
    userId: user.id,
    tokenHash: hashResetToken(token),
    expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
  });

  await sendEmail({
    to: user.email,
    subject: "Reset your NopelO password",
    text: [
      `Hi ${user.name},`,
      "",
      "Someone asked to reset the password for your NopelO account. Use this link within one hour:",
      "",
      `${siteUrl()}/reset-password?token=${token}`,
      "",
      "If this was not you, ignore this email. Your password has not changed.",
    ].join("\n"),
  });
}

/** Sets a new password if the token is valid, unused and unexpired. Returns false otherwise. */
export async function completePasswordReset(token: string, newPasswordHash: string): Promise<boolean> {
  return getDb().transaction(async (tx) => {
    const [row] = await tx
      .select({ id: passwordResetTokens.id, userId: passwordResetTokens.userId })
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.tokenHash, hashResetToken(token)),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, new Date()),
        ),
      )
      .for("update")
      .limit(1);
    if (!row) return false;

    const now = new Date();
    await tx.update(users).set({ passwordHash: newPasswordHash, passwordChangedAt: now }).where(eq(users.id, row.userId));
    await tx
      .update(passwordResetTokens)
      .set({ usedAt: now })
      .where(and(eq(passwordResetTokens.userId, row.userId), isNull(passwordResetTokens.usedAt)));
    return true;
  });
}
