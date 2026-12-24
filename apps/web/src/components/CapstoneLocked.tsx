import Link from "next/link";

/** Shown instead of the editor when an earlier capstone step has no pass yet. */
export function CapstoneLocked({ title, track, concept, needs }: { title: string; track: string; concept: string; needs: { id: string; title: string } }) {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--bg)", padding: 20 }}>
      <section className="card" data-testid="capstone-locked" style={{ maxWidth: 520, padding: 28, display: "flex", flexDirection: "column", gap: 14 }}>
        <h1 style={{ margin: 0, fontSize: 24, lineHeight: "30px" }}>{title}</h1>
        <p style={{ margin: 0, lineHeight: "24px" }}>
          This step continues from your own code, so it opens once you pass <strong>{needs.title}</strong>.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link href={`/learn/${track}/${needs.id}`} className="btn btn-primary btn-sm">Go to that step</Link>
          <Link href={`/learn/${track}/${concept}/explain`} className="btn btn-secondary btn-sm">Read this explainer</Link>
          <Link href={`/learn/${track}`} className="btn btn-ghost btn-sm">All steps</Link>
        </div>
      </section>
    </main>
  );
}
