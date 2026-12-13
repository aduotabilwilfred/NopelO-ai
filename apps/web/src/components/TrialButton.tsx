"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TRIAL_DAYS } from "@/lib/plans";

/** One tap, no card: starts the one-time Pro trial and refreshes the page. */
export function TrialButton({ className = "btn btn-secondary btn-lg" }: { className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function go() {
    setBusy(true);
    setError("");
    const res = await fetch("/api/trial", { method: "POST" }).catch(() => null);
    if (res?.ok) router.refresh();
    else {
      setError("We could not start the trial.");
      setBusy(false);
    }
  }
  return (
    <>
      <button type="button" className={className} onClick={() => void go()} disabled={busy} data-testid="start-trial">
        {busy ? "Starting…" : `Try Pro free for ${TRIAL_DAYS} days`}
      </button>
      {error && <span role="alert" className="errtext" style={{ fontSize: 13 }}>{error}</span>}
    </>
  );
}
