"use client";

import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { skipSetupAction } from "@/app/(onboarding)/onboarding/actions";

const STEPS: Record<string, number> = { "/onboarding": 1, "/onboarding/placement": 2, "/onboarding/result": 3 };

/** Logo, a three-part progress bar, the theme button and "Skip setup": the header of the B8 artboards. */
export function OnboardingHeader() {
  const step = STEPS[usePathname()] ?? 1;
  return (
    <header style={{ display: "flex", alignItems: "center", gap: 24, padding: "16px 40px", borderBottom: "1px solid var(--line)", flexWrap: "wrap" }}>
      <Logo />
      <div style={{ flex: 1, maxWidth: 420, margin: "0 auto", display: "flex", flexDirection: "column", gap: 6 }}>
        <span className="muted" style={{ fontSize: 13, textAlign: "center" }}>Step {step} of 3</span>
        <div style={{ display: "flex", gap: 6 }} role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step} aria-label="Setup progress">
          {[1, 2, 3].map((n) => (
            <span key={n} style={{ height: 8, flex: 1, borderRadius: 99, background: n <= step ? "var(--brand)" : "var(--line)" }} />
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <ThemeToggle />
        <form action={skipSetupAction}>
          <button type="submit" className="btn btn-ghost btn-sm">Skip setup</button>
        </form>
      </div>
    </header>
  );
}
