import type { ReactNode } from "react";

export const arrowRight = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const arrowLeft = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);
export const check = (size: number, stroke = "currentColor", width = 3) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
    <path d="M5 12l5 5L20 7" />
  </svg>
);

/** The bottom bar of every onboarding screen: Back on the left, the main action on the right. */
export function OnboardingFooter({ left, right }: { left?: ReactNode; right: ReactNode }) {
  return (
    <footer style={{ display: "flex", justifyContent: "space-between", padding: "20px 40px", borderTop: "1px solid var(--line)", background: "var(--panel)", gap: 12 }}>
      <span>{left}</span>
      {right}
    </footer>
  );
}

/** Splits `code` spans out of a question prompt and sets them in the mono face, as the artboard does. */
export function Prompt({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, i) => (i % 2 === 1 ? <code key={i} className="mono">{part}</code> : <span key={i}>{part}</span>))}
    </>
  );
}
