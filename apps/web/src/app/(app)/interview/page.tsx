import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { InterviewStart } from "@/components/InterviewStart";
import { interviewHome } from "@/lib/interview";
import { LEVEL_LABEL, type Level } from "@/lib/problemsMath";

export const metadata: Metadata = { title: "Interview practice | NopelO" };

export default async function InterviewPage() {
  const session = await auth();
  if (!session) redirect("/sign-in");
  const home = await interviewHome(session.user.id);
  return (
    <main style={{ maxWidth: 860, margin: "0 auto", padding: "32px 28px 64px", display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>Interview practice</h1>
        <p className="muted" style={{ margin: "6px 0 0", fontSize: 16, lineHeight: "24px" }}>
          Three coding problems and five quick questions, picked for you, new ones first. No hints and no tutor, and each answer is final. There is no timer. You see how you did at the end.
        </p>
      </div>

      {home.openId ? (
        <section className="card" style={{ padding: 22, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
          <div style={{ flex: "1 1 300px" }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>You have an interview open</h2>
            <p className="muted" style={{ margin: "4px 0 0" }}>Your place is saved. Finish it before you start another.</p>
          </div>
          <Link href={`/interview/${home.openId}`} className="btn btn-primary">Continue</Link>
        </section>
      ) : (
        <InterviewStart tracks={home.tracks} started={home.started} />
      )}

      {home.weak.length > 0 && (
        <section className="box" data-testid="weak-tracks" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Work on these</h2>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>Under 70% right across your interviews.</p>
          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
            {home.weak.map((w) => (
              <li key={w.track} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <Link href={`/learn/${w.track}`}>{w.title}</Link>
                <span className="muted">{w.right} of {w.asked} right</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {home.past.length > 0 && (
        <section aria-labelledby="past-h">
          <h2 id="past-h" style={{ margin: 0, fontSize: 18 }}>Past interviews</h2>
          <ul style={{ margin: "12px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
            {home.past.map((p) => (
              <li key={p.id}>
                <Link href={`/interview/${p.id}`} className="card lift" style={{ padding: "14px 18px", display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, textDecoration: "none", color: "var(--ink)" }}>
                  <span><strong>{p.focus}</strong> <span className="muted">· {LEVEL_LABEL[p.level as Level] ?? p.level}</span></span>
                  <span><strong>{p.right} of {p.total}</strong> <span className="muted">· {p.when.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
