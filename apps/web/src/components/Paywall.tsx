import Link from "next/link";
import { auth } from "@/auth";
import { trialEligible } from "@/lib/billing";
import { TRIAL_DAYS } from "@/lib/plans";
import { TrialButton } from "./TrialButton";

const tick = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--grape)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}><path d="M5 12l5 5L20 7" /></svg>
);

/** Shown in place of the hands-on steps of a Pro track. The explainer stays free. */
export async function Paywall({ title, trackTitle, signedIn, freeHref }: { title: string; trackTitle: string; signedIn: boolean; freeHref: string }) {
  const session = signedIn ? await auth() : null;
  const trial = await trialEligible(session?.user?.id);
  return (
    <div style={{ display: "grid", placeItems: "center", padding: "40px 20px" }} data-testid="paywall">
      <section className="card" style={{ maxWidth: 640, width: "100%", padding: 28, display: "flex", flexDirection: "column", gap: 16 }}>
        <span className="tile f-grape" style={{ width: 56, height: 56 }} aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></svg>
        </span>
        <h2 style={{ margin: 0, fontSize: 28 }}>{title} is part of Pro</h2>
        <p className="muted" style={{ margin: 0, lineHeight: "24px" }}>You can read the explainer free. The by-hand grid, code exercise and quiz need Pro.</p>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", fontSize: 15 }}>
          {[`${trackTitle} track`, "All fourteen tracks", "AI tutor on every exercise"].map((t) => (
            <li key={t} style={{ display: "flex", gap: 8, alignItems: "center" }}>{tick}{t}</li>
          ))}
        </ul>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link href="/checkout?plan=yearly" className="btn btn-primary btn-lg">{signedIn ? "Get Pro, $96 a year" : "Sign in to get Pro"}</Link>
          {trial ? <TrialButton /> : <Link href="/pricing" className="btn btn-secondary btn-lg">See plans</Link>}
        </div>
        <Link href={freeHref} className="muted" style={{ fontSize: 14 }}>Keep going with the free tracks</Link>
        {trial && <span className="muted" style={{ fontSize: 13 }}>No card needed. {TRIAL_DAYS} days, once per account.</span>}
      </section>
    </div>
  );
}
