/** The certificate itself. Plain wording: completed on NopelO, not an accredited qualification. */
export function CertificateSheet({ name, trackTitle, concepts, issuedAt }: { name: string; trackTitle: string; concepts: number; issuedAt: Date }) {
  const date = issuedAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <article className="card cert-sheet" aria-label={`Certificate: ${name}, ${trackTitle}`} style={{ padding: "48px 40px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, maxWidth: 760, width: "100%" }}>
      <span style={{ fontWeight: 800, fontSize: 22, letterSpacing: "-0.02em" }}>NopelO</span>
      <span className="muted" style={{ fontSize: 13, letterSpacing: ".14em" }}>CERTIFICATE OF COMPLETION</span>
      <p style={{ margin: "10px 0 0", fontSize: 15 }}>This certifies that</p>
      <h1 style={{ margin: 0, fontSize: "clamp(30px, 5vw, 44px)", lineHeight: 1.15 }}>{name}</h1>
      <p style={{ margin: 0, fontSize: 15, maxWidth: 520, lineHeight: "24px" }}>
        completed every concept in the track
      </p>
      <h2 style={{ margin: 0, fontSize: 28 }}>{trackTitle}</h2>
      <p className="muted" style={{ margin: 0, fontSize: 14, maxWidth: 520, lineHeight: "22px" }}>
        {concepts} concepts, each with its explainer, by-hand practice, graded code exercise and quiz, finished on NopelO.
      </p>
      <p style={{ margin: "14px 0 0", fontSize: 14 }}>{date}</p>
    </article>
  );
}
