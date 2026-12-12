"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { FormState } from "@/auth/actions";
import { arrowRight, Banner, FieldError } from "./formBits";

type Props = {
  mode: "sign-in" | "sign-up";
  notice?: string;
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
};

export function AuthForm({ mode, action, notice }: Props) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  const isUp = mode === "sign-up";
  const fe = state.fieldErrors ?? {};

  return (
    <>
      <div>
        <h1 style={{ margin: "0 0 6px", fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>
          {isUp ? "Create your account" : "Welcome back"}
        </h1>
        <p className="muted" style={{ margin: 0, fontSize: 15 }}>
          {isUp ? "Free forever for the first three tracks. No card needed." : "Pick up where you left off."}
        </p>
      </div>

      <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: 16 }} noValidate>
        {notice && <Banner kind="ok">{notice}</Banner>}
        {state.error && <Banner kind="err">{state.error}</Banner>}

        {isUp && (
          <label className="field">
            <span className="lbl">Name</span>
            <input
              className={`input${fe.name ? " err" : ""}`}
              name="name"
              defaultValue={state.values?.name}
              autoComplete="name"
              required
              aria-invalid={!!fe.name}
              aria-describedby={fe.name ? "name-err" : undefined}
            />
            {fe.name && <FieldError id="name-err">{fe.name}</FieldError>}
          </label>
        )}

        <label className="field">
          <span className="lbl">Email</span>
          <input
            className={`input${fe.email ? " err" : ""}`}
            name="email"
            type="email"
            defaultValue={state.values?.email}
            autoComplete="email"
            required
            aria-invalid={!!fe.email}
            aria-describedby={fe.email ? "email-err" : undefined}
          />
          {fe.email && <FieldError id="email-err">{fe.email}</FieldError>}
        </label>

        <div className="field">
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <label className="lbl" htmlFor="password">
              Password
            </label>
            {!isUp && (
              <Link href="/forgot-password" style={{ fontSize: 14 }}>
                Forgot password?
              </Link>
            )}
          </div>
          <input
            id="password"
            className={`input${fe.password ? " err" : ""}`}
            name="password"
            type="password"
            autoComplete={isUp ? "new-password" : "current-password"}
            required
            minLength={isUp ? 8 : undefined}
            aria-invalid={!!fe.password}
            aria-describedby={fe.password ? "password-err" : isUp ? "password-help" : undefined}
          />
          {fe.password ? (
            <FieldError id="password-err">{fe.password}</FieldError>
          ) : (
            isUp && (
              <span id="password-help" className="help">
                At least 8 characters.
              </span>
            )
          )}
        </div>

        <button type="submit" disabled={pending} className="btn btn-primary btn-lg">
          {pending ? "One moment…" : isUp ? "Create account" : "Sign in"}
          {!pending && arrowRight}
        </button>
      </form>

      {isUp && (
        <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: "20px" }}>
          By continuing you agree to the Terms and Privacy policy.
        </p>
      )}
      <p style={{ margin: 0, fontSize: 15 }}>
        {isUp ? "Already have an account? " : "New to NopelO? "}
        <Link href={isUp ? "/sign-in" : "/sign-up"}>{isUp ? "Sign in" : "Create an account"}</Link>
      </p>
    </>
  );
}
