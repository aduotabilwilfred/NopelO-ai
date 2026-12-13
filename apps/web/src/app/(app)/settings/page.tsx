import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { AppearanceForm, DeleteAccountForm, ProfileForm } from "@/components/SettingsForms";
import { getProfile } from "@/lib/profile";

export const metadata: Metadata = { title: "Settings | NopelO" };

const SECTIONS = [
  { id: "profile", label: "Profile" },
  { id: "plan", label: "Plan and billing" },
  { id: "appearance", label: "Appearance" },
  { id: "data", label: "Your data" },
];

export default async function SettingsPage() {
  const session = await auth();
  if (!session) redirect("/sign-in");
  const profile = await getProfile(session.user.id);
  if (!profile) redirect("/sign-in");
  const initials = profile.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

  return (
    <main style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 28px 64px", display: "flex", flexWrap: "wrap", gap: 32, alignItems: "flex-start" }}>
      <div style={{ flex: "0 0 100%" }}>
        <h1 style={{ margin: 0, fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>Settings</h1>
      </div>
      <nav aria-label="Settings sections" style={{ flex: "1 1 180px", maxWidth: 220, display: "flex", flexDirection: "column", gap: 4, position: "sticky", top: 16 }}>
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`} style={{ padding: "8px 12px", borderRadius: 12, textDecoration: "none", color: "var(--ink)", fontWeight: 600 }}>{s.label}</a>
        ))}
      </nav>
      <div style={{ flex: "4 1 480px", display: "flex", flexDirection: "column", gap: 24, minWidth: 0 }}>
        <section id="profile" className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }} aria-labelledby="profile-h">
          <h2 id="profile-h" style={{ margin: 0, fontSize: 22 }}>Profile</h2>
          <span className="avatar" aria-hidden="true" style={{ width: 64, height: 64, fontSize: 22 }}>{initials}</span>
          <ProfileForm name={profile.name} email={profile.email} country={profile.country} goal={profile.goal} />
        </section>

        <section id="plan" className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 8 }} aria-labelledby="plan-h">
          <h2 id="plan-h" style={{ margin: 0, fontSize: 22 }}>Plan and billing</h2>
          <strong>Free</strong>
          <p className="muted" style={{ margin: 0 }}>Everything in NopelO is open while we build. Pro is coming soon; you will not be charged for anything until you choose a plan.</p>
        </section>

        <section id="appearance" className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12 }} aria-labelledby="app-h">
          <h2 id="app-h" style={{ margin: 0, fontSize: 22 }}>Appearance</h2>
          <AppearanceForm />
        </section>

        <section id="data" className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 18 }} aria-labelledby="data-h">
          <h2 id="data-h" style={{ margin: 0, fontSize: 22 }}>Your data</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <strong>Export your data</strong>
            <span className="muted" style={{ fontSize: 14 }}>Your profile, submissions and exercise attempts as a JSON file.</span>
            <div><a className="btn btn-ghost" href="/api/account/export" download>Download my data</a></div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <strong>Delete account</strong>
            <span className="muted" style={{ fontSize: 14 }}>Removes your progress and submissions for good. This can’t be undone.</span>
            <div><DeleteAccountForm /></div>
          </div>
        </section>
        <p className="muted" style={{ margin: 0, fontSize: 14 }}><Link href="/dashboard">Back to the dashboard</Link></p>
      </div>
    </main>
  );
}
