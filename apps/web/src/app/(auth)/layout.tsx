import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

const sparkle = "M12 1C13 8 16 11 23 12C16 13 13 16 12 23C11 16 8 13 1 12C8 11 11 8 12 1Z";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: "flex", minHeight: "calc(100vh - 1px)" }}>
      <aside
        className="hidden lg:flex"
        style={{
          flex: "0 0 560px",
          background: "var(--sunk)",
          borderRight: "1px solid var(--line)",
          padding: "40px 56px",
          flexDirection: "column",
          gap: 32,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Logo />
        <svg className="twinkle" width="34" height="34" viewBox="0 0 24 24" aria-hidden="true" style={{ position: "absolute", right: 70, top: 120 }}>
          <path d={sparkle} fill="#ffd84d" stroke="#1a1a2e" strokeWidth="1.5" />
        </svg>
        <svg className="twinkle" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style={{ position: "absolute", right: 150, top: 210, animationDelay: "1.2s" }}>
          <path d={sparkle} fill="#8ee0b8" stroke="#1a1a2e" strokeWidth="1.5" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 40 }}>
          <h2 style={{ margin: 0, fontSize: 40, lineHeight: "46px", fontWeight: 800, letterSpacing: "-0.02em" }}>
            See it. Do it by hand.
            <br />
            Code it. Prove it.
          </h2>
          <p className="muted" style={{ margin: 0, fontSize: 17, lineHeight: "26px", maxWidth: 420 }}>
            ML concepts, from vectors to transformers, each learned in short steps with Python and NumPy.
          </p>
        </div>
        <div className="card tilt" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14, maxWidth: 420, boxShadow: "var(--hard)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="fill f-mint">Vectors · Dot product</span>
            <span className="muted" style={{ fontSize: 13 }}>By hand</span>
          </div>
          <div className="math" style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22 }}>
            <i>a</i> · <i>b</i> = <span className="mono" style={{ fontSize: 16 }}>(2, 1) · (3, −1)</span> =
            <span className="cell-in filled ok pop" style={{ display: "inline-grid", placeItems: "center", width: 52, height: 46 }}>5</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--success)", fontWeight: 700, fontSize: 14 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12l5 5L20 7" />
            </svg>
            2 × 3 + 1 × (−1) = 5
          </div>
        </div>
        <Link href="/learn/vectors-and-geometry/dot-product" className="btn btn-secondary" style={{ alignSelf: "flex-start" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 4l13 8-13 8z" />
          </svg>
          Try the first exercise, no account needed
        </Link>
        <span style={{ flex: 1 }} />
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>Free tracks: Vectors and geometry, Linear algebra, Calculus for ML.</p>
      </aside>
      <main style={{ flex: "1 1 auto", display: "flex", flexDirection: "column", padding: "28px 40px", minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="lg:hidden">
            <Logo size={26} />
          </span>
          <span style={{ marginLeft: "auto" }}>
            <ThemeToggle />
          </span>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="rise" style={{ width: "100%", maxWidth: 440, display: "flex", flexDirection: "column", gap: 20 }}>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
