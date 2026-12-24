import Link from "next/link";
import { HeroDemo } from "@/components/HeroDemo";
import { LandingBackdrop } from "@/components/LandingBackdrop";
import { conceptCount, loadCatalog } from "@/lib/content";
import { pluralise } from "@/lib/progressMath";

const wrap = { maxWidth: 1280, margin: "0 auto" } as const;
const h2 = { margin: 0, fontSize: 44, lineHeight: "50px", fontWeight: 800, letterSpacing: "-0.03em" } as const;

const check = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
    <path d="M5 12l5 5L20 7" />
  </svg>
);

const STEPS = [
  { n: "01", title: "See it", body: "An interactive explainer: drag the vectors, slide the values, watch the numbers change.", fill: "f-sky" },
  { n: "02", title: "Do it by hand", body: "Fill in a small grid yourself. Each blank lights up the row and column that make it.", fill: "f-mint" },
  { n: "03", title: "Code it", body: "Python and NumPy in your browser, checked by hidden tests that point at what went wrong.", fill: "f-sun" },
  { n: "04", title: "Prove it", body: "A short quiz with instant explanations. Your mastery score tells you when to move on.", fill: "f-pink" },
];

export default async function Home() {
  const catalog = await loadCatalog();
  return (
    <main style={{ position: "relative", isolation: "isolate" }}>
      <LandingBackdrop />
      <section id="top" style={{ padding: "72px 48px 96px" }}>
        <div style={{ ...wrap, display: "flex", flexWrap: "wrap", gap: 56, alignItems: "center" }}>
          <div style={{ flex: "1 1 460px", minWidth: 0, display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ display: "inline-flex", alignSelf: "flex-start", alignItems: "center", gap: 8, border: "2.5px solid var(--outline)", borderRadius: 999, padding: "6px 14px 6px 8px", background: "var(--panel)", fontSize: 13, fontWeight: 700 }}>
              <span className="fill f-mint">Free</span>
              <span className="mono muted" style={{ fontWeight: 500 }}>Python · NumPy</span>
            </div>
            <h1 style={{ margin: 0, fontSize: "clamp(40px, 7vw, 68px)", lineHeight: 1.06, fontWeight: 800, letterSpacing: "-0.035em" }}>
              Learn ML from scratch <span style={{ color: "var(--brand)" }}>by building.</span>
            </h1>
            <p style={{ margin: 0, fontSize: 20, lineHeight: "30px", color: "var(--success)", maxWidth: 540 }}>
              Implement every idea yourself, from a dot product to an attention layer. Short, tested problems put the math, the code and a live visual side by side.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 8 }}>
              <Link href="/learn" className="btn btn-primary btn-lg">Start the roadmap</Link>
              <Link href="/learn/vectors-and-geometry/dot-product" className="btn btn-secondary btn-lg">Try a problem</Link>
            </div>
            <ul style={{ listStyle: "none", margin: "4px 0 0", padding: 0, display: "flex", flexWrap: "wrap", gap: "10px 24px", fontSize: 14 }} className="muted">
              {["Runs in your browser", "Deterministic unit tests", "Hidden tests catch the edge cases"].map((t) => (
                <li key={t} style={{ display: "flex", alignItems: "center", gap: 8 }}>{check}{t}</li>
              ))}
            </ul>
          </div>
          <div style={{ flex: "1 1 540px", minWidth: 0 }}>
            <HeroDemo />
          </div>
        </div>
      </section>

      <section id="roadmap" style={{ padding: "96px 48px", background: "var(--sunk)", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
        <div style={{ ...wrap, display: "flex", flexDirection: "column", gap: 40 }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <h2 style={h2}>Fifteen tracks, from vectors to reinforcement learning, NLP, vision, data skills, ML system design, debugging drills and famous papers, then a GPT you build yourself</h2>
              <p className="muted" style={{ margin: 0, fontSize: 18, lineHeight: "28px", maxWidth: 640 }}>
                Each track builds on the one before. New concepts are added as they are written and tested.
              </p>
            </div>
            <Link href="/learn" className="btn btn-secondary">See the full roadmap</Link>
          </div>
          <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 20 }}>
            {catalog.map((track, i) => {
              const n = conceptCount(track);
              return (
                <li key={track.id}>
                  <article className="card tilt" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12, height: "100%" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span className="tile f-sun" style={{ width: 40, height: 40, fontSize: 14 }}>{String(i + 1).padStart(2, "0")}</span>
                      <span className={`fill ${i < 3 ? "f-mint" : "f-grape"}`}>{i < 3 ? "Free" : "Pro"}</span>
                    </div>
                    <h3 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{track.title}</h3>
                    <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: "22px", flex: 1 }}>{track.summary}</p>
                    <div style={{ display: "flex", gap: 8 }}>
                      <span className="chip">{n > 0 ? pluralise(n, "concept live", "concepts live") : "Coming soon"}</span>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section id="how" style={{ padding: "96px 48px" }}>
        <div style={{ ...wrap, display: "flex", flexDirection: "column", gap: 40 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <h2 style={h2}>Every concept, four steps</h2>
            <p className="muted" style={{ margin: 0, fontSize: 18, lineHeight: "28px", maxWidth: 640 }}>
              No walls of theory. You see the idea move, work it out with a pencil, write it in NumPy, then prove you’ve got it.
            </p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
            {STEPS.map((s) => (
              <article key={s.n} className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 10 }}>
                <span className={`fill ${s.fill}`} style={{ alignSelf: "flex-start" }}>{s.n}</span>
                <h3 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{s.title}</h3>
                <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: "23px" }}>{s.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" style={{ padding: "96px 48px", background: "var(--sunk)", borderTop: "1px solid var(--line)" }}>
        <div style={{ ...wrap, display: "flex", flexDirection: "column", gap: 40 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <h2 style={h2}>Start free. Go Pro when you’re ready.</h2>
            <p className="muted" style={{ margin: 0, fontSize: 18 }}>Prices in US dollars.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20, maxWidth: 840 }}>
            <div className="card" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 18 }}>
              <div>
                <span className="fill f-mint">Free</span>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 10 }}>
                  <span style={{ fontSize: 44, fontWeight: 800 }}>$0</span>
                  <span className="muted">forever</span>
                </div>
              </div>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
                {["Tracks 1–3 in full: Vectors, Linear algebra, Calculus", "Every visual explainer, in all fifteen tracks", "Progress, XP and submission history"].map((t) => (
                  <li key={t} style={{ display: "flex", gap: 10 }}>{check}<span>{t}</span></li>
                ))}
              </ul>
              <Link href="/sign-up" className="btn btn-primary lift">Start free</Link>
            </div>
            <div className="card" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 18, borderColor: "var(--brand)" }}>
              <div>
                <span className="fill f-grape">Pro</span>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 10 }}>
                  <span style={{ fontSize: 44, fontWeight: 800 }}>$12</span>
                  <span className="muted">/month</span>
                </div>
                <p className="muted" style={{ margin: "4px 0 0", fontSize: 14 }}>or $96 a year, or $249 once.</p>
              </div>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
                {["All fifteen tracks, including Transformers and LLMs", "The capstone: build your own GPT, step by step", "Editorials and solutions", "AI tutor on every exercise"].map((t) => (
                  <li key={t} style={{ display: "flex", gap: 10 }}>{check}<span>{t}</span></li>
                ))}
              </ul>
              <button type="button" className="btn btn-secondary" disabled>Pro is coming soon</button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
