import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { CheckoutForm } from "@/components/CheckoutForm";
import { getAccess } from "@/lib/billing";
import { isPlanId } from "@/lib/plans";
import { studentStatus } from "@/lib/student";
import { STUDENT_PERCENT } from "@/lib/studentMath";

export const metadata = { title: "Checkout | NopelO", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const session = await auth();
  if (!session?.user?.email) redirect("/sign-in");
  const { plan } = await searchParams;
  const access = await getAccess(session.user.id);
  if (access.lifetime) {
    return (
      <main style={{ maxWidth: 560, margin: "0 auto", padding: "60px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
        <h1 style={{ margin: 0 }}>You have Pro for life</h1>
        <p className="muted" style={{ margin: 0 }}>Nothing more to buy.</p>
        <Link href="/dashboard" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>Back to your dashboard</Link>
      </main>
    );
  }
  const student = await studentStatus(session.user.id);
  return <CheckoutForm initial={isPlanId(plan) ? plan : "yearly"} email={session.user.email} studentPercent={student.active ? STUDENT_PERCENT : null} />;
}
