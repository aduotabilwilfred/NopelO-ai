import type { Metadata } from "next";
import { auth } from "@/auth";
import { PricingPlans } from "@/components/PricingPlans";

export const metadata: Metadata = { title: "Pricing | NopelO" };

const FAQ: [string, string][] = [
  ["Which tracks are free?", "Vectors and geometry, Linear algebra, and Calculus for ML are free in full: explainers, by-hand grids, code and quizzes. Every explainer in the Pro tracks is free to read too."],
  ["How do I pay from Ghana, Nigeria, Senegal or Côte d’Ivoire?", "Card, bank transfer, or mobile money (MTN MoMo, Orange Money, Wave, Telecel Cash, Airtel Money). Prices are in US dollars; your provider shows the local amount before you confirm."],
  ["Is there a student discount?", "Yes, 40% off Pro monthly or annual with a school email or a student ID. Verify once and it lasts a year."],
  ["What happens after the 7-day trial?", "We remind you by email two days before it ends. Cancel in Settings before then and you pay nothing. Your progress stays either way."],
  ["Can I switch from monthly to annual?", "Yes, any time. We credit the unused part of your month."],
  ["Does the AI tutor give answers?", "No. It gives hints, asks questions and points at the line that’s off. Solutions and editorials are a separate Pro feature, and you choose when to open them."],
];

export default async function PricingPage() {
  const session = await auth();
  return (
    <main style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36, padding: "64px 24px 80px" }}>
      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
        <h1 style={{ margin: 0, fontSize: "clamp(34px, 5vw, 52px)", lineHeight: 1.12, fontWeight: 800, letterSpacing: "-0.03em" }}>
          Learn the foundations free.<br />Go deeper with Pro.
        </h1>
        <p className="muted" style={{ margin: 0, fontSize: 18, maxWidth: 620, lineHeight: "27px" }}>
          Prices in US dollars. Pay by card anywhere, or by bank transfer and mobile money across West Africa.
        </p>
      </div>
      <PricingPlans signedIn={!!session} />
      <div className="card" style={{ maxWidth: 960, width: "100%", padding: "18px 24px", display: "flex", alignItems: "center", gap: 16, background: "var(--sunk)", flexWrap: "wrap" }}>
        <span className="tile f-sky" style={{ width: 44, height: 44 }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5" /></svg>
        </span>
        <span style={{ flex: "1 1 300px", fontSize: 15, lineHeight: "22px" }}>
          <strong>Students get 40% off Pro.</strong> Verify with a school email or student ID: $7.20 a month, or $57.60 a year.
        </span>
        <button type="button" className="btn btn-secondary btn-sm" disabled>Verify student status</button>
      </div>
      <section style={{ maxWidth: 760, width: "100%", display: "flex", flexDirection: "column", gap: 12 }} aria-labelledby="faq-h">
        <h2 id="faq-h" style={{ margin: "0 0 8px", fontSize: 28, textAlign: "center" }}>Questions</h2>
        {FAQ.map(([q, a], i) => (
          <details key={q} className="box" style={{ padding: "0 20px" }} open={i < 2}>
            <summary style={{ cursor: "pointer", padding: "18px 0", fontWeight: 700, fontSize: 16 }}>{q}</summary>
            <p className="muted" style={{ margin: "0 0 18px", fontSize: 15, lineHeight: "23px" }}>{a}</p>
          </details>
        ))}
      </section>
    </main>
  );
}
