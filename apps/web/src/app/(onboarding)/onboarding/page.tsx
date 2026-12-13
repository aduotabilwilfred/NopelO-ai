import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { GOALS } from "@/lib/placementMath";
import { getProfile } from "@/lib/profile";
import { saveGoalAction } from "./actions";

export const metadata: Metadata = { title: "Welcome | NopelO" };

export default async function GoalPage() {
  const session = await auth();
  if (!session) redirect("/sign-in");
  const profile = await getProfile(session.user.id);
  const first = (profile?.name ?? "").split(/\s+/)[0] || "there";
  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: "40px 24px 64px", display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>Welcome, {first}. What are you here for?</h1>
        <p className="muted" style={{ margin: "8px 0 0", fontSize: 16 }}>We use this to pick your starting track and your daily problems. You can change it any time.</p>
      </div>
      <form action={saveGoalAction} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {GOALS.map((g, i) => (
          <label key={g.id} className="card lift" style={{ padding: 18, display: "flex", gap: 14, alignItems: "flex-start", cursor: "pointer" }}>
            <input type="radio" name="goal" value={g.id} defaultChecked={profile?.goal ? profile.goal === g.id : i === 0} style={{ marginTop: 6, width: 18, height: 18 }} />
            <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <strong style={{ fontSize: 18 }}>{g.title}</strong>
              <span className="muted" style={{ fontSize: 15 }}>{g.detail}</span>
            </span>
          </label>
        ))}
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>Next: a short placement check, 8 questions. Skip any you don’t know. There’s no clock.</p>
        <div><button type="submit" className="btn btn-primary btn-lg">Continue</button></div>
      </form>
    </main>
  );
}
