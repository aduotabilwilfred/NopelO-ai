"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { hashPassword } from "./password";
import { redirect } from "next/navigation";
import { completePasswordReset, requestPasswordReset } from "./reset";
import { forgotPasswordSchema, resetPasswordSchema, signInSchema, signUpSchema } from "./validation";

export type FormState = {
  error?: string;
  notice?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "password" | "confirm", string>>;
  // Echoed back so React 19 does not blank the form after a failed submit. Never includes the password.
  values?: { name?: string; email?: string };
};

function echo(formData: FormData): FormState["values"] {
  return { name: String(formData.get("name") ?? ""), email: String(formData.get("email") ?? "") };
}

function fieldErrors(issues: { path: PropertyKey[]; message: string }[]): FormState["fieldErrors"] {
  const out: NonNullable<FormState["fieldErrors"]> = {};
  for (const i of issues) {
    const key = String(i.path[0]) as "name" | "email" | "password" | "confirm";
    if (!(key in out)) out[key] = i.message;
  }
  return out;
}

export async function signUpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues), values: echo(formData) };
  const { name, email, password } = parsed.data;

  try {
    await getDb().insert(users).values({ name, email, passwordHash: await hashPassword(password) });
  } catch (e) {
    // 23505 = unique_violation (email already registered)
    // Drizzle wraps driver errors, so the Postgres code can sit on `cause`.
    const err = e as { code?: string; cause?: { code?: string } };
    if ((err.cause?.code ?? err.code) === "23505") {
      return { fieldErrors: { email: "That email already has an account. Try signing in." }, values: echo(formData) };
    }
    console.error("sign-up failed", e);
    return { error: "Something went wrong on our side. Please try again.", values: echo(formData) };
  }

  // Throws NEXT_REDIRECT on success; that must propagate.
  await signIn("credentials", { email, password, redirectTo: "/dashboard" });
  return {};
}

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues), values: echo(formData) };
  try {
    await signIn("credentials", { ...parsed.data, redirectTo: "/dashboard" });
  } catch (e) {
    if (e instanceof AuthError) {
      if ((e as { code?: string }).code === "too_many_attempts") {
        return { error: "Too many wrong passwords. Wait 15 minutes, or reset your password with the link below.", values: echo(formData) };
      }
      return { error: "That email and password do not match. Check them and try again.", values: echo(formData) };
    }
    throw e; // includes the redirect
  }
  return {};
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}

const FORGOT_NOTICE = "If an account exists for that email, we have sent a link to reset the password. It works for one hour.";

export async function forgotPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues), values: echo(formData) };
  // Not awaited: the reply takes the same time whether or not the account exists.
  void requestPasswordReset(parsed.data.email).catch((e) => console.error("password reset request failed", e));
  return { notice: FORGOT_NOTICE };
}

export async function resetPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error.issues) };
  const ok = await completePasswordReset(parsed.data.token, await hashPassword(parsed.data.password));
  if (!ok) return { error: "This link has expired or was already used. Ask for a new one." };
  redirect("/sign-in?reset=1");
}
