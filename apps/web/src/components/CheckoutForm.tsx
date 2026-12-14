"use client";

import Link from "next/link";
import { useState } from "react";
import { PLANS, type PlanId } from "@/lib/plans";
import { studentDiscountCents, studentPlanEligible } from "@/lib/studentMath";

const ORDER: PlanId[] = ["monthly", "yearly", "lifetime"];

/** Pick a plan and go to Paystack's hosted page. Card and mobile money details are entered there, never on NopelO. */
export function CheckoutForm({ initial, email, studentPercent = null }: { initial: PlanId; email: string; studentPercent?: number | null }) {
  const [plan, setPlan] = useState<PlanId>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [promo, setPromo] = useState<{ code: string; plan: PlanId; percentOff: number; amountCents: number } | null>(null);
  const [promoMsg, setPromoMsg] = useState("");
  const applied = promo && promo.plan === plan ? promo : null;
  const studentOn = studentPercent !== null && !applied && studentPlanEligible(plan);
  const due = applied ? applied.amountCents : studentOn ? studentDiscountCents(p0(plan)) : p0(plan);
  const p = PLANS[plan];
  function p0(id: PlanId) { return PLANS[id].usd * 100; }
  const money = (c: number) => `$${(c / 100).toFixed(2)}`;

  async function applyCode() {
    setPromoMsg("");
    const res = await fetch("/api/promo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, plan }) });
    const out = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; percentOff?: number; amountCents?: number; code?: string };
    if (res.ok && out.ok) setPromo({ code: out.code!, plan, percentOff: out.percentOff!, amountCents: out.amountCents! });
    else { setPromo(null); setPromoMsg(out.message ?? "We could not check that code."); }
  }

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ plan, promo: applied?.code }) });
      const out = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (res.ok && out.url) {
        window.location.assign(out.url);
        return;
      }
      setError(out.error?.startsWith("promo_") ? "That code can’t be used any more. Remove it or try another." : out.error === "payments_unavailable" ? "Payments are not available right now. Please try again later." : "We could not start the payment. Please try again.");
    } catch {
      setError("We could not reach the server. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <main style={{ maxWidth: 880, margin: "0 auto", padding: "40px 20px 80px", display: "grid", gap: 28, gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", alignItems: "start" }}>
      <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <h1 style={{ margin: 0, fontSize: 34 }}>Get NopelO Pro</h1>
        <p className="muted" style={{ margin: 0, lineHeight: "24px" }}>
          You will pay on Paystack&apos;s secure page, with a card, bank transfer or mobile money, depending on what your country supports. We never see your card number or PIN. Prices are in US dollars; your provider shows the amount in your currency before you approve.
        </p>
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>Receipt goes to {email}.</p>
        <div className="well" style={{ padding: 14, fontSize: 14, lineHeight: "21px" }}>
          Each payment buys a fixed period of Pro. It does not renew by itself, so nothing is charged again unless you pay again. Paying early adds time on top of what is left. All payments are final and non-refundable.
        </div>
      </section>
      <section className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
        <h2 style={{ margin: 0, fontSize: 20 }}>Summary</h2>
        <div className="seg" role="group" aria-label="Plan">
          {ORDER.map((id) => (
            <button key={id} type="button" aria-pressed={plan === id} onClick={() => setPlan(id)}>
              {PLANS[id].label}
              {id === "yearly" && <span className="fill f-sun" style={{ marginLeft: 4, padding: "1px 7px" }}>−33%</span>}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15 }}>
          <span>NopelO Pro · {p.label}</span>
          <strong>${p.usd}</strong>
        </div>
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>{p.days === null ? "One payment, every track now and later." : `Pro for ${p.days === 31 ? "one month" : "one year"}.`}</p>
        <div style={{ display: "flex", gap: 8 }}>
          <input className="input" aria-label="Promo code" placeholder="Promo code" value={code} onChange={(e) => setCode(e.target.value)} style={{ flex: 1 }} />
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => void applyCode()} disabled={!code.trim()}>Apply</button>
        </div>
        {promoMsg && <p role="alert" className="errtext" style={{ margin: 0, fontSize: 13 }}>{promoMsg}</p>}
        {applied && (
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }} data-testid="promo-applied">
            <span>Code {applied.code} · {applied.percentOff}% off</span>
            <strong>−{money(p0(plan) - applied.amountCents)}</strong>
          </div>
        )}
        {studentOn && (
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }} data-testid="student-applied">
            <span>Student price · {studentPercent}% off</span>
            <strong>−{money(p0(plan) - due)}</strong>
          </div>
        )}
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, borderTop: "1px solid var(--line)", paddingTop: 14 }}>
          <strong>Due today</strong>
          <strong data-testid="due">{money(due)}</strong>
        </div>
        {error && <p role="alert" className="errtext" style={{ margin: 0 }}>{error}</p>}
        <button type="button" className="btn btn-primary btn-lg" onClick={() => void pay()} disabled={busy}>{busy ? "Opening Paystack…" : `Pay ${money(due)}`}</button>
        <Link href="/pricing" className="muted" style={{ textAlign: "center", fontSize: 14 }}>Back to pricing</Link>
      </section>
    </main>
  );
}
