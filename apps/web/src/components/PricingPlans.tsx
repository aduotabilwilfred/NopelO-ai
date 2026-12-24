"use client";

import Link from "next/link";
import { useState } from "react";

type Billing = "monthly" | "annual" | "lifetime";
const PRICE: Record<Billing, { price: string; per: string; note: string }> = {
  monthly: { price: "$12", per: "a month", note: "Billed monthly. Cancel any time." },
  annual: { price: "$96", per: "a year", note: "That’s $8 a month, billed once a year." },
  lifetime: { price: "$249", per: "once", note: "One payment. Every track now and every track we add." },
};

const tick = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none", marginTop: 2 }}>
    <path d="M5 12l5 5L20 7" />
  </svg>
);
const List = ({ items }: { items: string[] }) => (
  <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
    {items.map((t) => (
      <li key={t} style={{ display: "flex", gap: 10, fontSize: 15, lineHeight: "22px" }}>
        {tick}
        <span>{t}</span>
      </li>
    ))}
  </ul>
);

/** Free and Pro side by side, with the billing switch that changes the Pro price. */
export function PricingPlans({ signedIn }: { signedIn: boolean }) {
  const [b, setB] = useState<Billing>("annual");
  const p = PRICE[b];
  return (
    <>
      <div className="seg" role="group" aria-label="Billing">
        <button type="button" aria-pressed={b === "monthly"} onClick={() => setB("monthly")}>Monthly</button>
        <button type="button" aria-pressed={b === "annual"} onClick={() => setB("annual")}>
          Annual <span className="fill f-sun" style={{ marginLeft: 4, padding: "1px 7px" }}>−33%</span>
        </button>
        <button type="button" aria-pressed={b === "lifetime"} onClick={() => setB("lifetime")}>Lifetime</button>
      </div>
      <div className="pricing-grid">
        <div className="card" style={{ padding: 32, display: "flex", flexDirection: "column", gap: 20 }}>
          <div>
            <span className="fill f-mint">Free</span>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 14 }}>
              <span style={{ fontSize: 52, fontWeight: 800, lineHeight: 1 }}>$0</span>
              <span className="muted">forever</span>
            </div>
            <p className="muted" style={{ margin: "10px 0 0", fontSize: 15 }}>The foundations, fully. No card.</p>
          </div>
          <List items={["Tracks 1 to 3 in full: Vectors, Linear algebra, Calculus", "Every visual explainer, in all fifteen tracks", "By-hand grids, quizzes and code exercises in the free tracks", "Daily problem and streaks"]} />
          <span style={{ flex: 1 }} />
          <Link href={signedIn ? "/dashboard" : "/sign-up"} className="btn btn-secondary btn-lg">{signedIn ? "Go to dashboard" : "Start free"}</Link>
        </div>
        <div className="card" style={{ padding: 32, display: "flex", flexDirection: "column", gap: 20, boxShadow: "0 6px 0 0 var(--grape)" }}>
          <div>
            <span className="fill f-grape">Pro</span>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 14 }}>
              <span key={b} className="pop" style={{ fontSize: 52, fontWeight: 800, lineHeight: 1 }}>{p.price}</span>
              <span className="muted">{p.per}</span>
            </div>
            <p style={{ margin: "10px 0 0", fontSize: 15, color: "var(--muted)" }}>{p.note}</p>
          </div>
          <List items={["Everything in Free", "All fifteen tracks, including Transformers and LLMs", "Paper to code: twelve methods from well-known papers", "The capstone: build your own GPT, step by step", "Interview practice across every track", "AI tutor on every exercise", "Editorials and community solutions (coming soon)", "A shareable certificate for every Pro track you finish"]} />
          <span style={{ flex: 1 }} />
          <Link href={`/checkout?plan=${b === "annual" ? "yearly" : b}`} className="btn btn-primary btn-lg">Get Pro</Link>
          <span className="muted" style={{ fontSize: 13, textAlign: "center", marginTop: -8 }}>Secure checkout by Paystack. Charged in US dollars.</span>
        </div>
      </div>
    </>
  );
}
