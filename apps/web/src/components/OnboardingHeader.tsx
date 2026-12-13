"use client";

import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { skipSetupAction } from "@/app/(onboarding)/onboarding/actions";

const STEPS: Record<string, number> = { "/onboarding": 1, "/onboarding/placement": 2, "/onboarding/result": 3 };

export function OnboardingHeader() {
  const step = STEPS[usePathname()] ?? 1;
  return (
    <header className="app-header" style={{ flexWrap: "wrap" }}>
      <Logo />
      <span style={{ flex: 1 }} />
      <span className="muted" style={{ fontWeight: 700 }} aria-label={`Step ${step} of 3`}>Step {step} of 3</span>
      <form action={skipSetupAction}>
        <button type="submit" className="btn btn-ghost btn-sm">Skip setup</button>
      </form>
    </header>
  );
}
