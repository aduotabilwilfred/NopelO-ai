import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { AppearanceForm, DeleteAccountForm, ProfileForm, SettingRow } from "@/components/SettingsForms";
import { getProfile } from "@/lib/profile";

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
          <div className="well" style={{ padding: "18px 20px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <span className="tile f-grape" style={{ width: 48, height: 48 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
                <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
              </svg>
            </span>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
              <strong style={{ fontSize: 17 }}>Free</strong>
              <span className="muted" style={{ fontSize: 14 }}>Everything is open while we build. You won’t be charged for anything.</span>
            </div>
            {soon}
          </div>
          <SettingRow title="Payment method" detail="Added when you choose a plan">
            <button type="button" className="btn btn-secondary btn-sm" disabled>Update</button>
          </SettingRow>
          <SettingRow title="Student discount" detail="Verify to get 40% off Pro">
            <button type="button" className="btn btn-secondary btn-sm" disabled>Verify</button>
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
