"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Shown when a page throws. The digest lets us find the matching line in the server log. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 40 }}>
      <div className="card rise" role="alert" style={{ width: "100%", maxWidth: 560, padding: 36, display: "flex", flexDirection: "column", gap: 16, alignItems: "center", textAlign: "center" }}>
        <span className="tile f-pink" style={{ width: 72, height: 72, borderRadius: 22, fontSize: 32 }} aria-hidden="true">!</span>
        <h1 style={{ margin: 0, fontSize: 28 }}>Something went wrong</h1>
        <p className="muted" style={{ margin: 0, fontSize: 16, lineHeight: "24px" }}>This page hit a problem on our side. Your progress is saved. Try again, or head back to the roadmap.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <button type="button" className="btn btn-primary" onClick={reset}>Try again</button>
          <Link href="/learn" className="btn btn-secondary">Open roadmap</Link>
        </div>
        {error.digest && (
          <details className="well" style={{ alignSelf: "stretch", textAlign: "left" }}>
            <summary style={{ padding: "12px 16px", cursor: "pointer", fontWeight: 700, fontSize: 14 }}>Details for a bug report</summary>
            <pre className="mono" style={{ margin: 0, padding: "0 16px 14px", fontSize: 12 }}>reference: {error.digest}</pre>
          </details>
        )}
      </div>
    </main>
  );
}
