import type { ReactNode } from "react";

export const arrowRight = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const warn = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
    <path d="M12 3l10 18H2z" />
    <path d="M12 10v4M12 17.5v.5" />
  </svg>
);

export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <span id={id} className="errtext" role="alert">
      {warn}
      {children}
    </span>
  );
}

/** The banner shown above a form: success (green) or error (red). */
export function Banner({ kind, children }: { kind: "ok" | "err"; children: ReactNode }) {
  const ok = kind === "ok";
  return (
    <p
      role={ok ? "status" : "alert"}
      className="card pop"
      style={{
        margin: 0,
        padding: "12px 16px",
        fontSize: 15,
        lineHeight: "22px",
        background: ok ? "var(--success-soft)" : "var(--danger-soft)",
        borderColor: ok ? "var(--success)" : "var(--danger)",
        borderRadius: 16,
      }}
    >
      {children}
    </p>
  );
}
