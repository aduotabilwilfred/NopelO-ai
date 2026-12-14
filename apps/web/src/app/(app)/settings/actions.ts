"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth, signOut } from "@/auth";
import { verifyPassword } from "@/auth/password";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { isCountry, isGoal } from "@/lib/placementMath";
import { z } from "zod";

export type SettingsState = { ok?: string; error?: string; fieldErrors?: { name?: string } };

const profileSchema = z.object({ name: z.string().trim().min(1, "Tell us what to call you.").max(60, "Keep your name under 60 characters.") });

export async function saveProfileAction(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const session = await auth();
  if (!session) return { error: "Please sign in again." };
  const parsed = profileSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return { fieldErrors: { name: parsed.error.issues[0]?.message } };
  const country = String(formData.get("country") ?? "");
  const goal = String(formData.get("goal") ?? "");
  await getDb()
    .update(users)
    .set({ name: parsed.data.name, country: isCountry(country) ? country : null, goal: isGoal(goal) ? goal : null })
    .where(eq(users.id, session.user.id));
  revalidatePath("/settings");
  return { ok: "Profile saved." };
}

/** Deletes the account and everything attached to it (submissions and attempts go with it). The password confirms it is really the owner. */
export async function deleteAccountAction(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const session = await auth();
  if (!session) return { error: "Please sign in again." };
  const password = String(formData.get("password") ?? "");
  const [u] = await getDb().select({ hash: users.passwordHash }).from(users).where(eq(users.id, session.user.id)).limit(1);
  if (!u || !(await verifyPassword(password, u.hash))) return { error: "That password does not match. Nothing was deleted." };
  await getDb().delete(users).where(eq(users.id, session.user.id));
  await signOut({ redirectTo: "/" });
  return {};
}

export async function requestRefundAction(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session) return;
  const { requestRefund } = await import("@/lib/refunds");
  await requestRefund(session.user.id, String(formData.get("payment") ?? ""), String(formData.get("reason") ?? ""));
  revalidatePath("/settings");
}
