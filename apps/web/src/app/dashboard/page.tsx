import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function DashboardPage() {
  const session = await auth();
  if (!session) redirect("/sign-in");
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-4xl font-extrabold tracking-tight">Hi, {session.user.name}.</h1>
      <p className="mt-3 text-muted">Your dashboard is on the way. For now, pick up the first concept.</p>
      <Link
        href="/learn/vectors-and-geometry/dot-product"
        className="mt-6 inline-block rounded-xl border-2 border-outline bg-brand px-5 py-3 font-bold text-on no-underline shadow-hard"
      >
        Start with the dot product
      </Link>
    </main>
  );
}
