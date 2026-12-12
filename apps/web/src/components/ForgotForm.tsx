"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPasswordAction, type FormState } from "@/auth/actions";

export function ForgotForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(forgotPasswordAction, {});
  return (
    <main className="mx-auto max-w-md px-6 py-14">
      <h1 className="text-4xl font-extrabold tracking-tight">Forgot your password?</h1>
      <p className="mt-2 text-muted">Enter your email and we will send you a link to choose a new one.</p>
      <form action={formAction} className="mt-8 space-y-5" noValidate>
        {state.notice && (
          <p role="status" className="rounded-xl border-2 border-success bg-success-soft px-4 py-3">
            {state.notice}
          </p>
        )}
        <label className="block">
          <span className="mb-1 block font-bold">Email</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state.values?.email}
            className="w-full rounded-xl border-2 border-outline bg-sunk px-4 py-3 text-ink"
          />
          {state.fieldErrors?.email && <span className="mt-1 block text-sm text-danger">{state.fieldErrors.email}</span>}
        </label>
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl border-2 border-outline bg-brand px-5 py-3 font-bold text-on shadow-hard disabled:opacity-60"
        >
          {pending ? "One moment…" : "Send reset link"}
        </button>
      </form>
      <p className="mt-6 text-muted">
        <Link href="/sign-in">Back to sign in</Link>
      </p>
    </main>
  );
}
