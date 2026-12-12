"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resetPasswordAction, type FormState } from "@/auth/actions";
import { Banner, FieldError } from "./formBits";

export function ResetForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(resetPasswordAction, {});
  const fe = state.fieldErrors ?? {};
  return (
    <>
      <div>
        <h1 style={{ margin: "0 0 6px", fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>Choose a new password</h1>
        <p className="muted" style={{ margin: 0, fontSize: 15 }}>This link works once. You’ll be asked to sign in again afterwards.</p>
      </div>
      <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: 16 }} noValidate>
        <input type="hidden" name="token" value={token} />
        {state.error && (
          <Banner kind="err">
            {state.error} <Link href="/forgot-password">Get a new link</Link>
          </Banner>
        )}
        <label className="field">
          <span className="lbl">New password</span>
          <input
            className={`input${fe.password ? " err" : ""}`}
            name="password"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={!!fe.password}
            aria-describedby={fe.password ? "pw-err" : "pw-help"}
          />
          {fe.password ? (
            <FieldError id="pw-err">{fe.password}</FieldError>
          ) : (
            <span id="pw-help" className="help">At least 8 characters.</span>
          )}
        </label>
        <label className="field">
          <span className="lbl">Type it again</span>
          <input
            className={`input${fe.confirm ? " err" : ""}`}
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={!!fe.confirm}
            aria-describedby={fe.confirm ? "confirm-err" : undefined}
          />
          {fe.confirm && <FieldError id="confirm-err">{fe.confirm}</FieldError>}
        </label>
        <button type="submit" disabled={pending} className="btn btn-primary btn-lg">
          {pending ? "One moment…" : "Change password"}
        </button>
      </form>
    </>
  );
}
