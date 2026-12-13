"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

/** On a phone the code editor is replaced by the canvas's "bigger screen" page. Wider screens get the workspace. */
export function PhoneCodeGate({ children, title, track, concept, signature, hasQuiz }: { children: ReactNode; title: string; track: string; concept: string; signature: string; hasQuiz: boolean }) {
  const [phone, setPhone] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  if (phone === false) return <>{children}</>;
  if (phone === null) return <div className="not-phone">{children}</div>;

  const url = typeof window !== "undefined" ? window.location.href : "";
  const mail = `mailto:?subject=${encodeURIComponent(`NopelO: ${title}`)}&body=${encodeURIComponent(`Pick up where you left off: ${url}`)}`;
  return (
    <main data-testid="phone-code" style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "24px 16px 40px", textAlign: "center", background: "var(--bg)" }}>
      <header style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, textAlign: "left" }}>
        <Link href={`/learn/${track}/${concept}/explain`} aria-label="Back to the concept" className="btn btn-ghost btn-icon btn-sm">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        </Link>
        <strong style={{ fontSize: 16 }}>{title}</strong>
      </header>
      <span className="tile f-sun" style={{ width: 80, height: 80, borderRadius: 24, marginTop: 24 }}>
        <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>
      </span>
      <h1 style={{ margin: 0, fontSize: 26, lineHeight: "32px" }}>Code it on a bigger screen</h1>
      <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: "23px", maxWidth: 340 }}>
        The NumPy editor needs a keyboard and room for the tests. Your place is saved: open NopelO on a laptop and you’ll land right here.
      </p>
      <div className="card" style={{ width: "100%", padding: "14px 16px", textAlign: "left", margin: 0 }}>
        <strong style={{ fontSize: 15 }}>The task</strong>
        <p className="mono" style={{ margin: "8px 0 0", fontSize: 14, overflowWrap: "anywhere" }}>{signature}</p>
      </div>
      <a href={mail} className="btn btn-primary btn-lg" style={{ width: "100%" }}>Email me the link</a>
      <button
        type="button"
        className="btn btn-secondary btn-lg"
        style={{ width: "100%" }}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
          } catch {
            setCopied(false);
          }
        }}
      >
        {copied ? "Link copied" : "Copy link"}
      </button>
      {hasQuiz && <Link href={`/learn/${track}/${concept}/quiz`}>Meanwhile, take the quiz</Link>}
    </main>
  );
}
