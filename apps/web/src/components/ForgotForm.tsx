"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPasswordAction, type FormState } from "@/auth/actions";
import { FieldError } from "./formBits";

export function ForgotForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(forgotPasswordAction, {});
  return (
    <>
      <Link href="/sign-in" className="btn btn-ghost btn-sm" style={{ alignSelf: "flex-start", marginLeft: -12 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 12H5M11 6l-6 6 6 6" />
        </svg>
        Back to sign in
      </Link>
      <div>
        <h1 style={{ margin: "0 0 6px", fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>Reset your password</h1>
        <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: "23px" }}>
          Enter the email you signed up with. We’ll send a link to choose a new password.
        </p>
      </div>
      <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: 16 }} noValidate>
        <label className="field">
          <span className="lbl">Email</span>
          <input
            className={`input${state.fieldErrors?.email ? " err" : ""}`}
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state.values?.email}
            aria-invalid={!!state.fieldErrors?.email}
            aria-describedby={state.fieldErrors?.email ? "email-err" : undefined}
          />
          {state.fieldErrors?.email && <FieldError id="email-err">{state.fieldErrors.email}</FieldError>}
        </label>
        <button type="submit" disabled={pending} className="btn btn-primary btn-lg">
          {pending ? "One moment…" : "Send reset link"}
        </button>
      </form>
      {state.notice && (
        <div role="status" className="card pop" style={{ padding: "18px 20px", display: "flex", gap: 14, background: "var(--success-soft)", borderColor: "var(--success)" }}>
          <span className="tile f-mint" style={{ width: 44, height: 44 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="3" />
              <path d="M3 8l9 6 9-6" />
            </svg>
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 15, lineHeight: "22px" }}>
            <strong>Check your inbox</strong>
            <span>{state.notice}</span>
          </div>
        </div>
      )}
    </>
  );
}
