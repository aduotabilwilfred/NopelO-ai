import Link from "next/link";
import { auth } from "@/auth";
import { signOutAction } from "@/auth/actions";

export async function HeaderAuth() {
  const session = await auth();
  if (!session) {
    return (
      <div className="flex items-center gap-3">
        <Link href="/sign-in" className="font-bold text-ink no-underline">Sign in</Link>
        <Link
          href="/sign-up"
          className="rounded-xl border-2 border-outline bg-brand px-4 py-2 font-bold text-on no-underline shadow-hard"
        >
          Sign up
        </Link>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3">
      <Link href="/dashboard" className="font-bold text-ink no-underline">{session.user.name}</Link>
      <form action={signOutAction}>
        <button type="submit" className="rounded-xl border-2 border-outline px-3 py-1.5 font-bold text-ink">
          Sign out
        </button>
      </form>
    </div>
  );
}
