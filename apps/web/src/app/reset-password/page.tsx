import Link from "next/link";
import type { Metadata } from "next";
import { ResetForm } from "@/components/ResetForm";

// The link carries a secret token, so never send it on as a Referer to the font host or anyone else.
export const metadata: Metadata = { referrer: "no-referrer", robots: { index: false } };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (!token) {
    return (
      <main className="mx-auto max-w-md px-6 py-14">
        <h1 className="text-3xl font-extrabold">This link is not complete</h1>
        <p className="mt-3 text-muted">
          Open the link from your email again, or <Link href="/forgot-password">ask for a new one</Link>.
        </p>
      </main>
    );
  }
  return <ResetForm token={token} />;
}
