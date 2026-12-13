import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata = { title: "Page not found | NopelO" };

/** The 404 screen from the design canvas: the page "has an empty axis". */
export default function NotFound() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header className="app-header" style={{ background: "var(--bg)", padding: "12px 48px" }}>
        <Logo />
        <nav aria-label="Main" className="nav" style={{ display: "flex", gap: 2 }}>
          <Link href="/learn">Tracks</Link>
          <Link href="/problems">Problems</Link>
          <Link href="/#pricing">Pricing</Link>
        </nav>
        <span style={{ flex: 1 }} />
        <ThemeToggle />
        <Link href="/sign-in" className="btn btn-ghost btn-sm">Sign in</Link>
        <Link href="/sign-up" className="btn btn-primary btn-sm">Start learning</Link>
      </header>
      <main style={{ flex: 1, display: "grid", placeItems: "center", padding: 40 }}>
        <div className="card rise" style={{ width: "100%", maxWidth: 600, padding: 36, display: "flex", flexDirection: "column", gap: 16, alignItems: "center", textAlign: "center" }}>
          <div className="mono muted" style={{ fontSize: 18 }}>np.zeros((4, 0, 4)).shape</div>
          <div aria-hidden="true" style={{ fontSize: 96, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1 }}>
            <span style={{ color: "var(--brand)" }}>4</span>
            <span style={{ color: "var(--accent)" }}>0</span>
            <span style={{ color: "var(--grape)" }}>4</span>
          </div>
          <h1 style={{ margin: 0, fontSize: 28 }}>This page has an empty axis</h1>
          <p className="muted" style={{ margin: 0, fontSize: 16, lineHeight: "24px" }}>The link may be old, or the concept may have moved. Your progress is safe.</p>
          <form action="/problems" role="search" className="well" style={{ width: "100%", maxWidth: 360, display: "flex", alignItems: "center", gap: 10, padding: "4px 14px" }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
            <label className="sr-only" htmlFor="nf-q">Search problems</label>
            <input id="nf-q" name="q" type="search" placeholder="Search concepts and problems" style={{ flex: 1, minHeight: 44, border: 0, background: "transparent", color: "var(--ink)", font: "inherit", outline: "none" }} />
          </form>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            <Link href="/dashboard" className="btn btn-primary">Go to dashboard</Link>
            <Link href="/learn" className="btn btn-secondary">Open roadmap</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
