"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { FormState } from "@/auth/actions";

type Props = {
  mode: "sign-in" | "sign-up";
  notice?: string;
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
};

const field =
  "w-full rounded-xl border-2 border-outline bg-sunk px-4 py-3 text-ink placeholder:text-muted";

export function AuthForm({ mode, action, notice }: Props) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  const isUp = mode === "sign-up";
  const fe = state.fieldErrors ?? {};

  return (
    <main className="mx-auto max-w-md px-6 py-14">
      <h1 className="text-4xl font-extrabold tracking-tight">
        {isUp ? "Create your account" : "Welcome back"}
      </h1>
      <p className="mt-2 text-muted">
        {isUp ? "Free to start. No card needed." : "Pick up where you left off."}
      </p>

      <form action={formAction} className="mt-8 space-y-5" noValidate>
        {notice && (
          <p role="status" className="rounded-xl border-2 border-success bg-success-soft px-4 py-3">
            {notice}
          </p>
        )}
        {state.error && (
          <p role="alert" className="rounded-xl border-2 border-danger bg-danger-soft px-4 py-3 text-danger">
            {state.error}
          </p>
        )}

        {isUp && (
          <label className="block">
            <span className="mb-1 block font-bold">What should we call you?</span>
            <input name="name" defaultValue={state.values?.name} autoComplete="name" required className={field} aria-invalid={!!fe.name} />
            {fe.name && <span className="mt-1 block text-sm text-danger">{fe.name}</span>}
          </label>
        )}

        <label className="block">
          <span className="mb-1 block font-bold">Email</span>
          <input
            name="email"
            type="email"
            defaultValue={state.values?.email}
            autoComplete="email"
            required
            className={field}
            aria-invalid={!!fe.email}
          />
          {fe.email && <span className="mt-1 block text-sm text-danger">{fe.email}</span>}
        </label>

        <label className="block">
          <span className="mb-1 block font-bold">Password</span>
          <input
            name="password"
            type="password"
            autoComplete={isUp ? "new-password" : "current-password"}
            required
            minLength={isUp ? 8 : undefined}
            className={field}
            aria-invalid={!!fe.password}
          />
          {isUp && !fe.password && <span className="mt-1 block text-sm text-muted">At least 8 characters.</span>}
          {fe.password && <span className="mt-1 block text-sm text-danger">{fe.password}</span>}
          {!isUp && (
            <Link href="/forgot-password" className="mt-2 inline-block text-sm">
              Forgot your password?
            </Link>
          )}
        </label>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl border-2 border-outline bg-brand px-5 py-3 font-bold text-on shadow-hard disabled:opacity-60"
        >
          {pending ? "One moment…" : isUp ? "Create account" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-muted">
        {isUp ? "Already have an account? " : "New to NopelO? "}
        <Link href={isUp ? "/sign-in" : "/sign-up"}>{isUp ? "Sign in" : "Create an account"}</Link>
      </p>
    </main>
  );
}
