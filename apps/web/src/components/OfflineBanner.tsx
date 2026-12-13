"use client";

import { useEffect, useState } from "react";

/** Shown under the header while the browser reports no connection. Nothing is queued: work that needs the server waits for you. */
export function OfflineBanner() {
  const [online, setOnline] = useState(true);
  const [checking, setChecking] = useState(false);
  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  if (online) return null;
  return (
    <div role="status" data-testid="offline-banner" style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", padding: "12px 28px", background: "var(--sun-soft, #4a3f17)", borderBottom: "2px solid var(--accent)" }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M2 8.5a15 15 0 0 1 4-2.4M22 8.5A15 15 0 0 0 9 5M5 12.5a10 10 0 0 1 3-1.8M19 12.5a10 10 0 0 0-5-2.4M8.5 16.5a5 5 0 0 1 2-1M12 20h.01M3 3l18 18" /></svg>
      <span style={{ flex: 1, minWidth: 220, fontSize: 15 }}>
        <strong>You’re offline.</strong> Checking answers, Submit and the tutor need a connection. What you’ve typed stays on this page.
      </span>
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        disabled={checking}
        onClick={async () => {
          setChecking(true);
          try {
            await fetch("/api/health", { cache: "no-store" });
            setOnline(true);
          } catch {
            setOnline(false);
          } finally {
            setChecking(false);
          }
        }}
      >
        {checking ? "Checking…" : "Retry now"}
      </button>
    </div>
  );
}
