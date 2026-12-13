import type { ReactNode } from "react";
import { OnboardingHeader } from "@/components/OnboardingHeader";

export default function OnboardingLayout({ children }: { children: ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <OnboardingHeader />
      {children}
    </div>
  );
}
