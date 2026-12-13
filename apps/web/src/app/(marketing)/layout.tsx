import Link from "next/link";
import type { ReactNode } from "react";
import { auth } from "@/auth";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

const navLink = { color: "var(--muted)", textDecoration: "none", fontWeight: 500, fontSize: 15, padding: "10px 0" } as const;

export default async function MarketingLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  return (
    <>
      <header style={{ borderBottom: "1px solid var(--line)", background: "var(--bg)" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "14px 48px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 32px" }}>
          <Logo size={32} />
          <nav aria-label="Main" style={{ display: "flex", flexWrap: "wrap", gap: "4px 24px", flex: "1 1 auto" }}>
            <a href="#roadmap" style={navLink}>Roadmap</a>
            <Link href="/problems" style={navLink}>Problems</Link>
            <a href="#how" style={navLink}>How it works</a>
            <Link href="/pricing" style={navLink}>Pricing</Link>
          </nav>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <ThemeToggle />
            {session ? (
              <Link href="/dashboard" className="btn btn-primary btn-sm">Dashboard</Link>
            ) : (
              <>
                <Link href="/sign-in" className="btn btn-ghost btn-sm">Sign in</Link>
                <Link href="/learn" className="btn btn-primary btn-sm">Start building</Link>
              </>
            )}
          </div>
        </div>
      </header>
      {children}
      <footer style={{ borderTop: "1px solid var(--line)", padding: "28px 48px" }}>
        <div className="muted" style={{ maxWidth: 1280, margin: "0 auto", fontSize: 14 }}>
          <strong style={{ color: "var(--ink)" }}>NopelO</strong> · nopelo.ai · © 2026
        </div>
      </footer>
    </>
  );
}
