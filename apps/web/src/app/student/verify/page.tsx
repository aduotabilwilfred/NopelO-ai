import Link from "next/link";
import { confirmStudent } from "@/lib/student";
import { STUDENT_PERCENT } from "@/lib/studentMath";

export const metadata = { title: "Student discount | NopelO", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function StudentVerifyPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const result = await confirmStudent(token ?? "");
  const date = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: "60px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
      {result.ok ? (
        <>
          <h1 style={{ margin: 0 }} data-testid="student-ok">You are verified as a student</h1>
          <p className="muted" style={{ margin: 0 }}>The student price ({STUDENT_PERCENT}% off monthly and annual Pro) is on until {date(result.validUntil)}. It applies by itself at checkout.</p>
          <Link href="/checkout?plan=yearly" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>Go to checkout</Link>
        </>
      ) : (
        <>
          <h1 style={{ margin: 0 }} data-testid="student-bad">{result.reason === "expired" ? "That link has expired" : "That link does not work"}</h1>
          <p className="muted" style={{ margin: 0 }}>Ask for a new one from Settings, under Plan and billing.</p>
          <Link href="/settings#plan" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>Open Settings</Link>
        </>
      )}
    </main>
  );
}
