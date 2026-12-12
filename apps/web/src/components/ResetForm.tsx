"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resetPasswordAction, type FormState } from "@/auth/actions";

const field = "w-full rounded-xl border-2 border-outline bg-sunk px-4 py-3 text-ink";

export function ResetForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(resetPasswordAction, {});
  const fe = state.fieldErrors ?? {};
  return (
    <main className="mx-auto max-w-md px-6 py-14">
      <h1 className="text-4xl font-extrabold tracking-tight">Choose a new password</h1>
      <form action={formAction} className="mt-8 space-y-5" noValidate>
        <input type="hidden" name="token" value={token} />
        {state.error && (
          <p role="alert" className="rounded-xl border-2 border-danger bg-danger-soft px-4 py-3 text-danger">
            {state.error} <Link href="/forgot-password">Get a new link</Link>
          </p>
        )}
        <label className="block">
          <span className="mb-1 block font-bold">New password</span>
          <input name="password" type="password" autoComplete="new-password" required className={field} />
          {fe.password ? (
            <span className="mt-1 block text-sm text-danger">{fe.password}</span>
          ) : (
            <span className="mt-1 block text-sm text-muted">At least 8 characters.</span>
          )}
        </label>
        <label className="block">
          <span className="mb-1 block font-bold">Type it again</span>
          <input name="confirm" type="password" autoComplete="new-password" required className={field} />
          {fe.confirm && <span className="mt-1 block text-sm text-danger">{fe.confirm}</span>}
        </label>
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl border-2 border-outline bg-brand px-5 py-3 font-bold text-on shadow-hard disabled:opacity-60"
        >
          {pending ? "One moment…" : "Change password"}
        </button>
      </form>
    </main>
  );
}
