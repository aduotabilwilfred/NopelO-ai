import Link from "next/link";
import { auth } from "@/auth";
import { signOutAction } from "@/auth/actions";
import { getProgress, totalXp } from "@/lib/progress";
import { loadCatalog } from "@/lib/content";
import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";

const star = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="#ffd84d" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z" />
  </svg>
);

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export async function AppHeader() {
  const session = await auth();
  let xp: number | null = null;
  if (session) {
    const [catalog, progress] = await Promise.all([loadCatalog(), getProgress(session.user.id)]);
    xp = totalXp(catalog, progress.solved);
  }
  return (
    <header className="app-header" style={{ flexWrap: "wrap" }}>
      <Logo />
      <NavLinks />
      <span style={{ flex: 1 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {xp !== null && (
          <span className="statpill" title="Experience points">
            {star}
            {xp.toLocaleString("en")} XP
          </span>
        )}
        <ThemeToggle />
        {session ? (
          <>
            <Link href="/dashboard" className="avatar" aria-label={`${session.user.name}, your dashboard`}>
              {initials(session.user.name ?? "")}
            </Link>
            <Link href="/settings" className="btn btn-ghost btn-sm">
              Settings
            </Link>
            <form action={signOutAction}>
              <button type="submit" className="btn btn-ghost btn-sm">
                Sign out
              </button>
            </form>
          </>
        ) : (
          <>
            <Link href="/sign-in" className="btn btn-ghost btn-sm">
              Sign in
            </Link>
            <Link href="/sign-up" className="btn btn-primary btn-sm">
              Sign up
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
