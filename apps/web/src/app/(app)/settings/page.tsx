import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { AppearanceForm, DeleteAccountForm, ProfileForm, SettingRow } from "@/components/SettingsForms";
import { getProfile } from "@/lib/profile";
import { TrialButton } from "@/components/TrialButton";
import { getAccess, lastPaymentFailed, paymentHistory, trialEligible } from "@/lib/billing";
import { PLANS, REFUND_WINDOW_DAYS, daysLeft, refundWindowEnds, withinRefundWindow } from "@/lib/plans";
import { requestRefundAction } from "./actions";

export const metadata: Metadata = { title: "Settings | NopelO" };

const svg = (d: React.ReactNode) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>{d}</svg>
);
const SECTIONS = [
  { id: "profile", label: "Profile", icon: svg(<><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>) },
  { id: "plan", label: "Plan and billing", icon: svg(<><rect x="2.5" y="5" width="19" height="14" rx="2.5" /><path d="M2.5 10h19M6 15h4" /></>) },
  { id: "appearance", label: "Appearance", icon: svg(<><circle cx="12" cy="12" r="9" /><circle cx="8" cy="10" r="1.3" /><circle cx="12" cy="7.5" r="1.3" /><circle cx="16" cy="10" r="1.3" /><path d="M12 21a3 3 0 0 1 0-6h2a3 3 0 0 0 3-3" /></>) },
  { id: "notifications", label: "Notifications", icon: svg(<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" />) },
  { id: "data", label: "Your data", icon: svg(<path d="M12 4v12M6 10l6 6 6-6M4 20h16" />) },
];

const card = { padding: 28, display: "flex", flexDirection: "column", gap: 18 } as const;
const soon = <span className="fill f-sun">Coming soon</span>;

export default async function SettingsPage() {
  const session = await auth();
  if (!session) redirect("/sign-in");
  const profile = await getProfile(session.user.id);
  if (!profile) redirect("/sign-in");
  const [access, history, canTrial, failedLast] = await Promise.all([getAccess(session.user.id), paymentHistory(session.user.id), trialEligible(session.user.id), lastPaymentFailed(session.user.id)]);
  const now = new Date();
  const left = daysLeft(access.until, new Date());
  const fmt = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const initials = profile.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

  return (
    <main className="settings-grid" style={{ display: "grid", gridTemplateColumns: "240px minmax(0, 760px)", gap: 40, padding: "32px 28px 60px", justifyContent: "center" }}>
      <nav aria-label="Settings" style={{ display: "flex", flexDirection: "column", gap: 4, position: "sticky", top: 24, alignSelf: "start" }}>
        <h1 style={{ margin: "0 0 14px 14px", fontSize: 26 }}>Settings</h1>
        {SECTIONS.map((s, i) => (
          <a key={s.id} href={`#${s.id}`} aria-current={i === 0 ? "true" : undefined} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 14, textDecoration: "none", fontWeight: 600, fontSize: 15, ...(i === 0 ? { background: "var(--inv)", color: "var(--on-inv)" } : { color: "var(--ink)" }) }}>
            {s.icon}
            {s.label}
          </a>
        ))}
      </nav>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <section id="profile" className="card" style={card} aria-labelledby="profile-h">
          <h2 id="profile-h" style={{ margin: 0, fontSize: 20 }}>Profile</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <span className="avatar" aria-hidden="true" style={{ width: 72, height: 72, fontSize: 24 }}>{initials}</span>
            <button type="button" className="btn btn-secondary btn-sm" disabled title="Photos are coming soon">Change photo</button>
          </div>
          <ProfileForm name={profile.name} email={profile.email} country={profile.country} goal={profile.goal} />
        </section>

        <section id="plan" className="card" style={card} aria-labelledby="plan-h">
          <h2 id="plan-h" style={{ margin: 0, fontSize: 20 }}>Plan and billing</h2>
          <div className="well" style={{ padding: "18px 20px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }} data-testid="plan-status">
            <span className="tile f-grape" style={{ width: 48, height: 48 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
                <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
              </svg>
            </span>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
              <strong style={{ fontSize: 17 }}>{access.lifetime ? "Pro, lifetime" : access.pro ? "Pro" : "Free"}</strong>
              <span className="muted" style={{ fontSize: 14 }}>
                {access.lifetime
                  ? "Yours for good. No renewals, nothing more to pay."
                  : access.pro
                    ? `Active until ${fmt(access.until!)} (${left} ${left === 1 ? "day" : "days"} left). It won’t renew by itself.`
                    : access.until
                      ? `Pro ended on ${fmt(access.until)}. Your progress is kept; the Pro tracks are locked until you pay again.`
                      : "The first three tracks are free. Pro opens the other nine."}
              </span>
              {access.pro && !access.lifetime && left !== null && left <= 7 && (
                <span className="fill f-sun" style={{ alignSelf: "flex-start", marginTop: 6 }}>Ending soon</span>
              )}
            </div>
            {canTrial && <TrialButton className="btn btn-secondary btn-sm" />}
            {!access.lifetime && (
              <Link href={`/checkout?plan=${access.pro ? "monthly" : "yearly"}`} className="btn btn-primary btn-sm">
                {access.pro ? "Add more time" : access.until ? "Renew Pro" : "Get Pro"}
              </Link>
            )}
          </div>
          {failedLast && !access.lifetime && (
            <p className="well errtext" role="status" data-testid="payment-failed" style={{ margin: 0, padding: "12px 16px", fontSize: 14 }}>Your last payment did not go through, so you were not charged. You can try again with the same or another card or wallet.</p>
          )}
          {access.pro && !access.lifetime && (
            <p className="muted" style={{ margin: 0, fontSize: 14 }}>Paying early adds time on top of what is left. Or <Link href="/checkout?plan=lifetime">go lifetime for $249</Link>.</p>
          )}
          <div>
            <h3 style={{ margin: "0 0 8px", fontSize: 16 }}>Receipts</h3>
            {history.length === 0 ? (
              <p className="muted" style={{ margin: 0, fontSize: 14 }} data-testid="no-receipts">No payments yet.</p>
            ) : (
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }} data-testid="receipts">
                {history.map((h) => (
                  <li key={h.reference} className="well" style={{ padding: "12px 16px", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", fontSize: 14 }}>
                    <strong>{PLANS[h.plan].label}</strong>
                    <span>${(h.amountCents / 100).toFixed(2)} {h.currency}</span>
                    <span className="muted">{fmt(h.paidAt)}</span>
                    {h.promoCode && <span className="chip">{h.promoCode}</span>}
                    <span className="mono muted" style={{ marginLeft: "auto", fontSize: 12 }}>{h.reference}</span>
                    {h.status === "refunded" && <span className="fill f-sun" data-testid="refunded-chip" style={{ flexBasis: "100%", width: "fit-content" }}>Refunded</span>}
                    {h.status === "paid" && h.refund?.status === "requested" && <span className="muted" data-testid="refund-pending" style={{ flexBasis: "100%" }}>Refund requested. We will email you when it is decided.</span>}
                    {h.status === "paid" && h.refund?.status === "failed" && <span className="muted" data-testid="refund-pending" style={{ flexBasis: "100%" }}>Refund requested. It is taking longer than usual; we are on it.</span>}
                    {h.status === "paid" && h.refund?.status === "declined" && <span className="muted" data-testid="refund-declined" style={{ flexBasis: "100%" }}>Refund not approved{h.refund.note ? `: ${h.refund.note}` : "."}</span>}
                    {h.status === "paid" && !h.refund && withinRefundWindow(h.paidAt, now) && (
                      <details style={{ flexBasis: "100%" }} data-testid="refund-form">
                        <summary style={{ cursor: "pointer", fontWeight: 600 }}>Ask for a refund (until {fmt(refundWindowEnds(h.paidAt))})</summary>
                        <form action={requestRefundAction} style={{ display: "grid", gap: 8, marginTop: 8 }}>
                          <input type="hidden" name="payment" value={h.id} />
                          <label className="field"><span className="lbl">What went wrong? (optional)</span><textarea className="input" name="reason" rows={2} maxLength={500} /></label>
                          <p className="muted" style={{ margin: 0, fontSize: 13 }}>Within {REFUND_WINDOW_DAYS} days you get the full amount back. Pro from this payment ends when it is refunded.</p>
                          <button type="submit" className="btn btn-secondary btn-sm" style={{ justifySelf: "start" }}>Request refund</button>
                        </form>
                      </details>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <SettingRow title="Payment method" detail="Entered on Paystack’s page each time you pay. We never see or keep card details.">
            <span className="muted" style={{ fontSize: 13 }}>Nothing stored</span>
          </SettingRow>
          <SettingRow title="Promo or student code" detail="Have a code? Enter it at checkout.">
            <Link href="/checkout?plan=yearly" className="btn btn-secondary btn-sm">Go to checkout</Link>
          </SettingRow>
        </section>

        <section id="appearance" className="card" style={card} aria-labelledby="appearance-h">
          <h2 id="appearance-h" style={{ margin: 0, fontSize: 20 }}>Appearance</h2>
          <AppearanceForm />
        </section>

        <section id="notifications" className="card" style={card} aria-labelledby="notifications-h">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <h2 id="notifications-h" style={{ margin: 0, fontSize: 20 }}>Notifications</h2>
            {soon}
          </div>
          <SettingRow title="Daily reminder" detail="One email or push a day if you haven’t practised. Off unless you turn it on.">
            <button type="button" className="toggle" role="switch" aria-checked={false} aria-label="Daily reminder" disabled />
          </SettingRow>
          <SettingRow title="Daily problem email" detail="The day’s problem, each morning">
            <button type="button" className="toggle" role="switch" aria-checked={false} aria-label="Daily problem email" disabled />
          </SettingRow>
          <SettingRow title="Product news" detail="New tracks and features, about once a month">
            <button type="button" className="toggle" role="switch" aria-checked={false} aria-label="Product news" disabled />
          </SettingRow>
        </section>

        <section id="data" className="card" style={card} aria-labelledby="data-h">
          <h2 id="data-h" style={{ margin: 0, fontSize: 20 }}>Your data</h2>
          <SettingRow title="Export your data" detail="Your profile, submissions and exercise attempts as a JSON file" first>
            <a className="btn btn-secondary btn-sm" href="/api/account/export" download>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}><path d="M12 4v12M6 10l6 6 6-6M4 20h16" /></svg>
              Download my data
            </a>
          </SettingRow>
          <DeleteAccountForm />
        </section>
        <p className="muted" style={{ margin: 0, fontSize: 14 }}><Link href="/dashboard">Back to the dashboard</Link></p>
      </div>
    </main>
  );
}
