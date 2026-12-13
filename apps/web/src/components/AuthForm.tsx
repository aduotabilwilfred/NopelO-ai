"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { passwordStrength } from "@/lib/passwordStrength";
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
  const [show, setShow] = useState(false);
  const [pw, setPw] = useState("");
  const strength = passwordStrength(pw);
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
          <div style={{ position: "relative" }}>
            <input
              id="password"
              className={`input${fe.password ? " err" : ""}`}
              name="password"
              type={show ? "text" : "password"}
              autoComplete={isUp ? "new-password" : "current-password"}
              required
              minLength={isUp ? 8 : undefined}
              aria-invalid={!!fe.password}
              aria-describedby={fe.password ? "password-err" : isUp ? "password-help" : undefined}
              onChange={(e) => setPw(e.target.value)}
              style={{ width: "100%", paddingRight: 48 }}
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? "Hide password" : "Show password"}
              aria-pressed={show}
              style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", width: 36, height: 36, border: 0, background: "transparent", color: "var(--muted)", cursor: "pointer", display: "grid", placeItems: "center", borderRadius: 10 }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {show ? <path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 8.5 4 9.5 6-.4.8-1.2 2-2.4 3.1M6.5 7.6C4.4 9 3 11 2.5 12c1 2 4.5 6 9.5 6 1.5 0 2.8-.4 4-.9M9.9 10a3 3 0 0 0 4.1 4.1" /> : <><path d="M2.5 12c1-2 4.5-6 9.5-6s8.5 4 9.5 6c-1 2-4.5 6-9.5 6s-8.5-4-9.5-6z" /><circle cx="12" cy="12" r="3" /></>}
              </svg>
            </button>
          </div>
          {isUp && pw && (
            <div aria-hidden="true" style={{ display: "flex", gap: 4 }}>
              {[1, 2, 3, 4].map((n) => (
                <span key={n} style={{ height: 6, flex: 1, borderRadius: 99, background: n <= strength.score ? (strength.score >= 3 ? "var(--success)" : strength.score === 2 ? "var(--accent)" : "var(--danger)") : "var(--line)" }} />
              ))}
            </div>
          )}
          {fe.password ? (
            <FieldError id="password-err">{fe.password}</FieldError>
          ) : (
            isUp && (
              <span id="password-help" className="help">
                {pw && strength.label ? `${strength.label} At least 8 characters.` : "At least 8 characters."}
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
