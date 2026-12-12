import Link from "next/link";
import type { Metadata } from "next";
import { ResetForm } from "@/components/ResetForm";

// The link carries a secret token, so never send it on as a Referer to the font host or anyone else.
export const metadata: Metadata = { referrer: "no-referrer", robots: { index: false } };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (!token) {
    return (
      <>
        <h1 style={{ margin: 0, fontSize: 32, lineHeight: "38px", fontWeight: 800 }}>This link is not complete</h1>
        <p className="muted" style={{ margin: 0 }}>
          Open the link from your email again, or <Link href="/forgot-password">ask for a new one</Link>.
        </p>
      </>
    );
  }
  return <ResetForm token={token} />;
}
