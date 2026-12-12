import Link from "next/link";

/** The NopelO mark and animated wordmark, as drawn on the design canvas. */
export function Logo({ size = 30, href = "/" }: { size?: number; href?: string }) {
  return (
    <Link href={href} className="brand" aria-label="NopelO home" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", flex: "none" }}>
      <svg className="logo-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect x="1.5" y="1.5" width="29" height="29" rx="9" fill="#ff8466" stroke="#1a1a2e" strokeWidth="2.5" />
        <path d="M10 21L16 11L22 21M10 21H22" fill="none" stroke="#1a1a2e" strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="16" cy="11" r="2.6" fill="#1a1a2e" />
        <circle cx="10" cy="21" r="2.6" fill="#1a1a2e" />
        <circle cx="22" cy="21" r="2.6" fill="#1a1a2e" />
      </svg>
      <span style={{ fontWeight: 800, fontSize: 21, letterSpacing: "-0.02em", color: "var(--brand)" }} aria-hidden="true">
        {"NopelO".split("").map((ch, i) => (
          <span key={i} className="wl" style={{ ["--i" as string]: i }}>
            {ch}
          </span>
        ))}
      </span>
    </Link>
  );
}
